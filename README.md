# FinanPro 2.0

Versão inicial atualizada do FinanPro, com visual responsivo preto e dourado.

## Arquivos
- `index.html`: estrutura e telas.
- `styles.css`: identidade visual e layout responsivo.
- `app.js`: funcionalidades do navegador.

## Publicação no GitHub Pages
No repositório, abra Settings > Pages. Em Build and deployment, selecione Deploy from a branch, branch `main` e pasta `/ (root)`. Salve.

## Importante sobre dados e segurança
Esta versão é um protótipo pessoal: receitas, despesas, metas, viagens e nome são armazenados no `localStorage` do navegador usado. Não há login real, sincronização entre dispositivos nem separação segura entre clientes. Não insira senhas bancárias, números completos de cartão, CVV ou dados sensíveis. Antes de vender assinaturas ou receber clientes, implemente autenticação, banco de dados com regras de acesso por usuário, backups, política de privacidade e revisão de segurança.

A área De Olho no Imposto é informativa e não calcula tributos: a integração com base IBPT atualizada ainda não foi implementada. Não use estimativas inventadas como valor efetivo de nota fiscal.
