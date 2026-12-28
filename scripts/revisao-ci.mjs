// Verificação local. A revisão semântica por IA é independente deste job.
import { execFileSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { escopo, planejar } from './revisao.mjs'

const { REVISAO_BASE: base, REVISAO_HEAD: head, GITHUB_STEP_SUMMARY: destino } = process.env
if (!/^[a-f0-9]{40}$/.test(head) || (base && !/^[a-f0-9]{40}$/.test(base))) {
  throw Error('Revisão incompleta. Confira os identificadores dos commits.')
}
const s = escopo({ base: /^0+$/.test(base) ? undefined : base, head })
const grupos = planejar(s.paths)
const linhas = [
  '## Revisão automática',
  '',
  `Comparação \`${s.inicio.slice(0, 12)}\` → \`${s.fim.slice(0, 12)}\` · ${s.paths.length} arquivos`,
  '',
  'Área | Arquivos | Pontos de atenção',
  '--- | ---: | ---',
  ...grupos.map(g => `${g.nome} | ${g.arquivos.length} | ${g.objetivo}`),
  ''
]

// Leia blobs do commit sem executar arquivos do PR. Não publique caminhos ou trechos.
const arquivos = execFileSync('git', [
  'diff', '--no-ext-diff', '--no-textconv', '--no-renames', '--diff-filter=AMT',
  '--name-only', '-z', s.inicio, s.fim, '--'
], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }).split('\0').filter(Boolean)
let falhas = 0
let total = 0
for (const p of arquivos) {
  const backend = /^(?:api|mcp|scripts)\/.*\.js$/.test(p)
  if (!backend && !/\.(mjs|cjs)$|(^|\/)package\.json$/.test(p)) continue
  total++
  try {
    const conteudo = execFileSync('git', ['cat-file', 'blob', s.fim + ':' + p], {
      stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024, timeout: 10000
    })
    if (p.endsWith('.json')) JSON.parse(conteudo.toString('utf8'))
    else {
      const tipo = backend ? [] : ['--input-type=' + (p.endsWith('.mjs') ? 'module' : 'commonjs')]
      execFileSync(process.execPath, ['--check', ...tipo], {
        input: conteudo, stdio: ['pipe', 'ignore', 'ignore'], timeout: 10000
      })
    }
  } catch {
    falhas++
    linhas.push(`- Falha de leitura ou sintaxe no arquivo ${s.paths.indexOf(p) + 1} da lista local de alterações.`)
  }
}
linhas.push('', `Sintaxe de JS do backend, scripts, .mjs, .cjs e package.json · arquivos verificados ${total} · falhas ${falhas}`,
  '', 'A triagem por área não executa modelos nem substitui os testes da aplicação.', '')
const resumo = linhas.join('\n')
if (destino) appendFileSync(destino, resumo)
console.log(resumo)
if (falhas) process.exitCode = 1
