import { test } from 'node:test'
import assert from 'node:assert/strict'
import { planejar, preparar, revisar } from './revisao.mjs'

const caminhos = ['api/auth.test.js', 'public/ui.css', 'README.md']
const tarefas = preparar(planejar(caminhos), p => 'diff ' + p)
const vazio = () => ({ achados: [], lacunas: [] })
const achado = { arquivo: caminhos[0], linha: 1, impacto: 'Exemplo', verificacao: 'Teste' }

test('cobre todos os arquivos e não repete caminhos na mesma área', () => {
  const grupos = planejar([...caminhos, ...caminhos])
  assert.deepEqual(new Set(grupos.flatMap(g => g.arquivos)), new Set(caminhos))
  assert.ok(grupos.every(g => g.arquivos.length === new Set(g.arquivos).size))
})

test('separa contextos e seleciona o modelo por área', () => {
  const chamadas = []
  const r = revisar(tarefas, { leve: 'L', forte: 'F' }, (input, modelo) => {
    chamadas.push([input, modelo])
    return vazio()
  })
  assert.equal(r.codigo, 0)
  assert.equal(chamadas.length, tarefas.length)
  assert.deepEqual(new Set(chamadas.map(c => c[1])), new Set(['L', 'F']))
  for (const [i, [prompt, modelo]] of chamadas.entries()) {
    assert.equal(modelo, tarefas[i].nivel === 'forte' ? 'F' : 'L')
    for (const p of caminhos) assert.equal(prompt.includes('diff ' + p), tarefas[i].arquivos.includes(p))
  }
})

test('agrupa repetições sem perder as áreas de origem', () => {
  const r = revisar(tarefas, {}, input => input.includes(caminhos[0]) ? { achados: [achado], lacunas: [] } : vazio())
  assert.equal(r.codigo, 3)
  assert.equal(r.achados.length, 1)
  assert.ok(r.achados[0].areas.size >= 2)
})

test('uma falha mantém os achados válidos e deixa a execução incompleta', () => {
  const r = revisar(tarefas, {}, input => {
    if (input.includes('README.md')) throw Error('indisponível')
    return input.includes(caminhos[0]) ? { achados: [achado], lacunas: [] } : vazio()
  })
  assert.equal(r.codigo, 2)
  assert.equal(r.pendencias.length, 1)
  assert.equal(r.achados.length, 1)
})

test('marca lacunas, respostas inválidas e referências fora do escopo', () => {
  for (const r of [{}, { achados: [], lacunas: ['contexto'] }, { achados: [{ ...achado, arquivo: 'outro' }], lacunas: [] }]) {
    assert.equal(revisar(tarefas, {}, () => r).codigo, 2)
  }
})

test('bloqueia conteúdo sensível, binário ou excessivo antes da primeira chamada', () => {
  for (const [p, diff] of [['.env.local', 'x'], ['data/a.json', 'x'], ['a.js', 'token=' + 'exemplo123'],
    ['a.pem.txt', '-----BEGIN ' + 'PRIVATE KEY-----'], ['a.bin', 'Binary files differ'], ['grande.js', 'x'.repeat(48001)]]) {
    let chamadas = 0
    assert.throws(() => revisar(preparar(planejar(['README.md', p]), f => f === p ? diff : 'ok'),
      {}, () => { chamadas++; return vazio() }))
    assert.equal(chamadas, 0)
  }
})

test('encaminha progressão, histórico e sincronização', () => {
  const grupos = planejar(['frontend/src/lib/progression.test.js', 'frontend/src/views/History.jsx', 'api/server.js'])
  assert.ok(grupos.some(g => g.nome === 'Treinos' && g.arquivos.includes('frontend/src/lib/progression.test.js')))
  assert.ok(grupos.some(g => g.nome === 'Dados e privacidade' && g.arquivos.includes('frontend/src/views/History.jsx')))
  assert.ok(grupos.some(g => g.nome === 'Integrações' && g.arquivos.includes('api/server.js')))
})

test('CI analisa todo o intervalo sem executar código nem expor o diff', async t => {
  const { execFileSync, spawnSync } = await import('node:child_process')
  const { mkdtempSync, rmSync, writeFileSync, existsSync, readFileSync } = await import('node:fs')
  const { join } = await import('node:path')
  const { tmpdir } = await import('node:os')
  const { fileURLToPath } = await import('node:url')
  const cwd = mkdtempSync(join(tmpdir(), 'ensaio-revisao-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()
  const commit = () => {
    git('add', '-A')
    git('-c', 'user.name=CI', '-c', 'user.email=ci@example.invalid', 'commit', '-qm', 'fixture')
    return git('rev-parse', 'HEAD')
  }
  git('init', '-q')
  writeFileSync(join(cwd, 'README.md'), 'teste')
  const base = commit()
  writeFileSync(join(cwd, 'privado.mjs'), 'import { writeFileSync } from "node:fs"; writeFileSync("executado", "marcador-interno")')
  commit()
  writeFileSync(join(cwd, 'package.json'), '{}')
  const bom = commit()
  writeFileSync(join(cwd, 'invalido.cjs'), 'const =')
  const ruim = commit()
  const resumo = join(cwd, 'resumo')
  const rodar = head => spawnSync(process.execPath, [fileURLToPath(new URL('./revisao-ci.mjs', import.meta.url))], {
    cwd, encoding: 'utf8', env: { ...process.env, REVISAO_BASE: base, REVISAO_HEAD: head, GITHUB_STEP_SUMMARY: resumo }
  })
  const r = rodar(bom)
  assert.equal(r.status, 0, r.stderr)
  assert.match(r.stdout, /verificados 2 · falhas 0/)
  assert.doesNotMatch(r.stdout + readFileSync(resumo, 'utf8'), /privado|marcador-interno/)
  assert.equal(existsSync(join(cwd, 'executado')), false)
  const falha = rodar(ruim)
  assert.equal(falha.status, 1)
  assert.match(falha.stdout, /falhas 1/)
})
