# Feira

Lista de compras em português com importação de texto, categorias e uso offline. A lista fica no armazenamento local do navegador, sem sincronização. O primeiro acesso exige internet. Para levar seus itens a outro endereço, compartilhe a lista e use **Colar lista** no destino.

## Instalação

Abra o site no Chrome para Android e escolha **Instalar aplicativo** no menu. No iPhone, use o Safari e escolha **Compartilhar → Adicionar à Tela de Início**. Quando aparecer o aviso de atualização, termine a edição atual e toque em **Atualizar**.

## Desenvolvimento

Use Node.js 24. Execute `npm ci`, `npm test` e `npm run dev`. Para testar a PWA, execute `npm run build` e `npx vite preview` e abra o endereço localhost indicado.

## Publicação

Em **Settings → Pages**, escolha **GitHub Actions**. O fluxo de publicação executa testes, gera a pasta dist e publica o conteúdo a cada envio à branch main. Também pode ser executado manualmente em **Actions → Publicar Feira**. Para marcar uma versão, crie uma tag Git como v1.0.0 no commit correspondente.
