# FinanPro — versão inicial

Aplicativo financeiro demonstrativo em HTML, CSS e JavaScript puro.

## Como publicar gratuitamente no GitHub Pages

1. Entre no GitHub e abra o repositório que deseja usar.
2. Envie os arquivos `index.html`, `styles.css`, `app.js` e `README.md` para a raiz do repositório.
3. No repositório, abra **Settings → Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione a branch `main` e a pasta `/ (root)`, depois clique em **Save**.
6. Aguarde o GitHub publicar o site e abra o endereço exibido na página Pages.

## O que esta versão já faz

- Painel com saldo, receitas e despesas recalculados imediatamente.
- Cadastro de receitas e despesas com categorias e emojis.
- Histórico de movimentações e exclusão de lançamentos.
- Calculadora financeira.
- Cadastro de orçamento de viagens.
- Cofrinhos com metas e depósitos.
- Área de conscientização para proteger o dinheiro.
- Tela de consulta tributária sem inventar alíquotas.

## Limitações importantes desta versão

- Os dados ficam no `localStorage` do navegador/aparelho. Não há login real nem sincronização entre aparelhos.
- Limpar os dados do navegador pode apagar os lançamentos. Faça cópias de segurança.
- A área tributária ainda não consulta a tabela IBPT. Para isso será necessária uma integração autorizada com tabela vigente e classificação fiscal correta.
- Esta versão não deve ser usada ainda como serviço financeiro comercial com contas de clientes.
- Antes de vender o serviço, será necessário implementar autenticação, banco de dados com isolamento por usuário, regras de segurança, backups, política de privacidade e revisão de conformidade.

## Privacidade

Não informe senhas bancárias, dados completos de cartão, códigos de segurança ou credenciais de banco neste aplicativo.
