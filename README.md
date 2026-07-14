# ui-inventory-pricing

Painel do sistema de controle de estoque e vendas com foco em precificação
e rentabilidade para vendedores de marketplace (Amazon, Mercado Livre,
Shopee etc.).

Repositório irmão do backend: [`ms-inventory-pricing`](../ms-inventory-pricing) (API Express
que precisa estar rodando para o painel funcionar).

## Stack

- Next.js (App Router) + TypeScript + Tailwind + shadcn/ui
- Firebase Authentication (login e-mail/senha) — client-side apenas; dados
  de produtos/marketplaces/vendas passam sempre pela API do backend.

## Setup

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar o Firebase

Precisa do mesmo projeto Firebase configurado no backend. Em "Configurações
do projeto > Seus apps" (console do Firebase), adicione um app **Web** e
copie `apiKey`, `authDomain`, `projectId` e `appId`.

```bash
cp .env.local.example .env.local
```

Preencha as variáveis `NEXT_PUBLIC_FIREBASE_*` com os valores acima, e
`NEXT_PUBLIC_API_URL` com a URL onde o backend estiver rodando (por padrão
`http://localhost:4000`).

Sem essas variáveis preenchidas, a tela de login mostra um aviso e o botão
de entrar fica desabilitado — o resto do app continua navegável.

### 3. Rodar em desenvolvimento

```bash
npm run dev
```

Acesse `http://localhost:3000`. Faça login com um usuário já criado no
console do Firebase Auth (não há tela de cadastro — veja o README do
backend para criar o primeiro usuário).

## Build, lint e testes

```bash
npm run build
npm run lint
```

## Páginas

- `/produtos` — cadastro de produtos (SKU, custo, embalagem, transporte)
- `/marketplaces` — cadastro de marketplaces com taxas configuráveis
- `/configuracoes` — custos adicionais globais configuráveis
- `/precificacao` — simulador: margem desejada → preço mínimo, ou preço → margem/lucro
- `/estoque` — entradas/saídas de estoque e histórico
- `/vendas` — registro de vendas (com preço sugerido) e histórico com lucro/margem
