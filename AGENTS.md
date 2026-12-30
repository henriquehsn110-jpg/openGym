# AGENTS.md — openGym / FORGE

## Antes de começar

- Leia [docs/ai-development-standard.md](docs/ai-development-standard.md) (padrão comum v1.0), [CONTRIBUTING.md](CONTRIBUTING.md) e [CLAUDE.md](CLAUDE.md); mantenha as regras específicas do projeto e dos diretórios. Consulte [FORGE-TESTE.md](FORGE-TESTE.md) quando trabalhar no fork FORGE e [docs/MOBILE.md](docs/MOBILE.md) para questões mobile.
- Confirme a variante e branch em uso: openGym self-hosted, PWA FORGE local-only/demo ou aplicativo Capacitor. Não confunda o modo de demonstração com o modo sincronizado; preserve a arquitetura, compatibilidade e licenças/notices de mídia e código.

## Critérios de aceite específicos

- **Treino e carga:** extraia regras de cálculo/progressão/leitura de sessão para helpers puros com teste unitário ao lado. Para a carga total de barra, cubra carga igual ao peso da barra, cargas simétricas inteiras/fracionárias (por exemplo, barra de 20 kg e carga total de 75 kg = 27,5 kg por lado), carga abaixo da barra (aviso, sem valores negativos) e exibição consistente entre séries. Não aplique esta regra a exercícios ou unidades de medida incompatíveis.
- **Fichas e persistência:** em dados sintéticos, valide programação de quatro dias com quatro fichas distintas quando solicitado; preserve as fichas que não foram alteradas. Após salvar, recarregar e fechar/reabrir, confirme que a seleção é mantida e que uma ficha anterior não ressurge. Teste histórico, edição, exportação/backup e migração quando afetados.
- **Importação:** use PDF/CSV ou fixture sintética conforme o formato implementado; teste múltiplas páginas, ausência de campos, duplicatas, erros de leitura, seleção/confirmação e cancelamento. Não crie dados ausentes, não substitua fichas sem confirmação e não importe restrições clínicas como prescrições.
- **PWA/mobile:** percorra o fluxo alterado como usuário (plano → treino → registro de série → conclusão ou descarte) e verifique abertura/reabertura, cache e funcionamento offline; quando afetados, valide instalação e uso no Chrome Android e Safari iOS/adicionado à tela de início. Diferencie emulação de dispositivo físico e PWA de Capacitor; registre plataformas não verificadas.
- **Privacidade:** use apenas dados e perfis fictícios em testes; não publique histórico, arquivos pessoais, biometria, pesos corporais ou rotinas reais. Não introduza telemetria, chamadas externas nem exportação de dados sem revisão e autorização. Não desative a proteção de conta, passkeys ou o isolamento de dados; mantenha backups e persistência local.

## Verificação antes de entregar

- Node 22. Com dependências em ambiente isolado, siga os testes e builds já definidos no projeto: `npm --prefix frontend test`, `npm --prefix frontend run build` e, quando afetados, `npm --prefix api test` e `npm --prefix mcp test`. Para FORGE estático, confira também o build demo descrito em FORGE-TESTE.md; para alterações de UI, rode o check de idiomas em `frontend/scripts/check-locales.mjs`. Consulte `.github/workflows/test.yml` para os demais checks.
- Use uma branch de trabalho baseada na variante correta; não altere `forge-mobile-test`, `main` ou a configuração de deploy sem autorização. Inspecione as alterações antes de abrir PR; documentação apenas não justifica disparar deploy. Não execute hooks ou ferramentas externas do ECC por conta própria.
- Informe os resultados com evidência, incluindo motivo de qualquer check não executado; nunca confunda teste unitário, build, smoke test e validação em dispositivo real.
