# Padrão de desenvolvimento com IA (v1.0)

Base conceitual: [ECC 2.2.3](https://github.com/affaan-m/ECC/tree/b5aa19e15c8fd370319ea22f8d1104d42aa0af34). Adaptação própria, não uma instalação do ECC.

1. Defina objetivo, escopo, riscos e critérios de aceite observáveis antes de alterar código.
2. Leia as regras locais, documentação e código relevantes; siga a arquitetura existente. Carregue somente as referências e skills necessárias.
3. Reproduza a falha ou escreva teste de regressão quando viável; implemente a menor alteração coerente em branch isolada.
4. Execute os checks aplicáveis (testes, lint, tipos, build) e valide o fluxo real com dados sintéticos. Não afirme aprovação sem evidência; registre o que passou, falhou ou não foi executado.
5. Revise o diff, segurança, privacidade e efeitos colaterais. Busque revisão independente quando disponível para mudanças de alto risco.
6. Não exponha segredos, dados pessoais ou credenciais; não desative controles para obter aprovação. Instalação de ferramentas, permissões e hooks externos requer revisão e autorização.
7. Não mescle nem faça deploy fora da autorização vigente; quando autorizado, confirme CI, staging, plano de reversão e comportamento em produção.
8. Documente decisões, evidências e lições verificadas; proponha mudanças de regras em revisão, não autoedite instruções ou permissões.

Aplique apenas as etapas pertinentes à tarefa. Para revisão/documentação, não invente testes executados. Regras existentes mais específicas prevalecem.
