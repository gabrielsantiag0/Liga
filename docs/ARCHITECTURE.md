# Architecture - Motor de Cotações (Liga Proteção Veicular)

## 📋 Visão Geral

Sistema de emissão de negociações para proteção veicular. O foco é em **precisão matemática** (100% acurácia ao centavo nas 26 regras de cálculo) e **análise de produto** (entendimento do fluxo de vendedor).

**Stack**: Next.js 14 + TypeScript + Supabase + Tailwind CSS + jsPDF
**Deadline**: 17/12/2026 às 19h
**Deploy**: Vercel (público)

---

## 🏗️ Arquitetura de Pastas

```
liga-quotation-system/
├── src/
│   ├── app/                        # App Router (Next.js 14)
│   │   ├── (auth)/                 # Rotas autenticadas
│   │   │   ├── dashboard/
│   │   │   ├── negotiations/
│   │   │   │   ├── new/
│   │   │   │   ├── [id]/quote/
│   │   │   │   └── [id]/proposal/
│   │   │   ├── history/
│   │   │   └── config/
│   │   ├── proposal/[id]/          # Rota pública (sem login)
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── api/
│   │       ├── quotes/             # POST: calcular cotação
│   │       ├── vehicles/           # GET: buscar FIPE
│   │       ├── negotiations/        # CRUD negociações
│   │       └── proposals/           # GET: dados proposta
│   │
│   ├── lib/
│   │   ├── cotacao/                # 🔴 CORE: Engine de cálculo
│   │   │   ├── calculator.ts       # Orquestrador principal
│   │   │   ├── types.ts            # Types (Input, Output, Plan, etc)
│   │   │   ├── validator.ts        # Validações de negócio
│   │   │   ├── constants.ts        # Constantes (tetos, etc)
│   │   │   └── rules/              # 26 regras isoladas
│   │   │       ├── r1-regional.ts
│   │   │       ├── r2-tabela.ts
│   │   │       ├── r3-categoria.ts
│   │   │       ├── r4-faixa.ts
│   │   │       ├── r5-planos.ts
│   │   │       ├── r6-adesao.ts
│   │   │       ├── r7-participacao.ts
│   │   │       ├── r8-validacoes.ts
│   │   │       └── ... (r9 a r26)
│   │   │
│   │   ├── supabase/
│   │   │   ├── client.ts           # Cliente Supabase
│   │   │   ├── server.ts           # Supabase no servidor
│   │   │   ├── auth.ts             # Helpers de autenticação
│   │   │   └── queries.ts          # Queries reutilizáveis
│   │   │
│   │   ├── pdf/
│   │   │   ├── generator.ts        # Gerar PDF com jsPDF
│   │   │   └── templates.ts        # Template HTML proposta
│   │   │
│   │   ├── fipe/
│   │   │   ├── api.ts              # Integração FIPE API
│   │   │   └── cache.ts            # Cache local de buscas
│   │   │
│   │   ├── utils/
│   │   │   ├── currency.ts         # Formatação de centavos
│   │   │   ├── date.ts             # Helpers de data
│   │   │   └── validation.ts       # Validações gerais
│   │   │
│   │   └── data/
│   │       └── seed.ts             # Seed inicial (dados.json)
│   │
│   ├── components/
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx
│   │   │   └── RegisterForm.tsx
│   │   │
│   │   ├── negotiations/
│   │   │   ├── ClientForm.tsx      # Nova negociação (cliente)
│   │   │   ├── VehicleForm.tsx     # Cadastro veículo (com FIPE)
│   │   │   ├── QuoteCard.tsx       # Card de um plano
│   │   │   ├── QuotesList.tsx      # Planos lado a lado
│   │   │   ├── AdjustmentsForm.tsx # Ajustes (cupom, adicionais)
│   │   │   └── FunnelView.tsx      # Visualização do funil
│   │   │
│   │   ├── proposal/
│   │   │   ├── ProposalPage.tsx    # Página pública da proposta
│   │   │   ├── ProposalHeader.tsx  # Cabeçalho (marca + data)
│   │   │   ├── ProposalPlans.tsx   # Planos na proposta
│   │   │   └── ProposalFooter.tsx  # Rodapé (contato vendedor)
│   │   │
│   │   ├── common/
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   └── Loading.tsx
│   │   │
│   │   └── branding/
│   │       ├── Logo.tsx            # Logo LIGA Proteção
│   │       └── ColorScheme.tsx     # Cores padrão
│   │
│   ├── styles/
│   │   └── globals.css             # Tailwind + custom CSS
│   │
│   ├── config/
│   │   ├── env.ts                  # Validação de env vars
│   │   └── constants.ts            # Constantes globais
│   │
│   └── types/
│       ├── index.ts                # Types globais
│       └── database.ts             # Types do Supabase
│
├── supabase/
│   ├── migrations/
│   │   ├── 001_create_regionais.sql
│   │   ├── 002_create_bases.sql
│   │   ├── 003_create_tabelas_preco.sql
│   │   ├── 004_create_categorias.sql
│   │   ├── 005_create_planos.sql
│   │   ├── 006_create_servicos.sql
│   │   ├── 007_create_adicionais.sql
│   │   ├── 008_create_cotacoes.sql
│   │   ├── 009_create_negociacoes.sql
│   │   ├── 010_create_usuarios.sql
│   │   └── 011_seed_dados.sql
│   │
│   └── seed.ts                     # Seed em TypeScript
│
├── tests/
│   ├── unit/
│   │   ├── calculator.test.ts      # Testes do engine
│   │   ├── rules.test.ts           # Testes das 26 regras
│   │   └── utils.test.ts           # Testes utilitários
│   │
│   └── e2e/
│       └── negotiations.spec.ts    # Testes Cypress (fluxo completo)
│
├── cypress/                        # E2E tests
│   ├── fixtures/
│   │   └── test-cases.json        # 10 casos de conferência
│   │
│   └── e2e/
│       ├── auth.cy.ts
│       ├── quote.cy.ts
│       └── proposal.cy.ts
│
├── docs/
│   ├── RULES.md                   # Detalhe das 26 regras
│   ├── API.md                     # Documentação de endpoints
│   ├── DATABASE.md                # Schema Supabase
│   └── MANUAL.md                  # Manual de como cotar
│
├── .github/
│   └── workflows/
│       └── ci.yml                 # CI/CD (testes + deploy)
│
├── Dockerfile
├── docker-compose.yml
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── next.config.js
├── .env.example
├── .env.local                     # 🔴 NÃO commitar (server keys)
├── .gitignore
├── README.md
└── ARCHITECTURE.md                # Este arquivo
```

---

## 🔴 CRITICAL PATH: Engine de Cálculo

A dificuldade toda está nessas **26 regras**. Implementar como funções puras, testáveis e isoladas.

### Fluxo Entrada → Saída

```typescript
// INPUT
{
  data: "2026-12-14"
  base: "ligados-internos"
  uf: "SP"
  tipo: "carro"
  marca: "Hyundai"
  modelo: "Creta Attitude 1.6 16V Flex Aut."
  ano_modelo: 2018
  valor_fipe_centavos: 7782900
  plano: "principal"
  cupom_pct?: 10
  adicionais?: { essencial: ["vidros_75"] }
}

// OUTPUT
{
  status: "ok"
  regional: "sudeste"
  tabela: "sudeste-2026-09-30"
  categoria: "carro"
  faixa: [7000001, 8000000]
  participacao: { tipo: "percentual", bps: 700, valor_centavos: 544803 }
  cobra_rastreador: false
  adesao_final_centavos: 24999
  planos: [
    {
      plano: "essencial"
      selecionado: false
      qtd_servicos: 19
      adicionais_marcados: []
      mensalidade_original_centavos: 27505
      adicionais_centavos: 0
      mensalidade_final_centavos: 27505
      adesao_original_centavos: 24999
      adesao_final_centavos: 24999
    },
    {
      plano: "principal"
      selecionado: true
      mensalidade_original_centavos: 32905
      mensalidade_final_centavos: 32905
      adesao_original_centavos: 24999
      adesao_final_centavos: 24999
    }
  ]
  valida_ate: "2026-12-21"
}
```

### As 26 Regras

| Regra | Descrição | Crítica |
|-------|-----------|---------|
| R1 | Regional (UF → Regional) | ✅ |
| R2 | Tabela vigente na data | ✅ |
| R3 | Categoria (exata > família) | ✅ |
| R4 | Faixa FIPE (duas pontas dela) | ✅ |
| R5 | Teto (R$ 150k carro, R$ 80k moto) | ✅ |
| R6-R8 | Planos por categoria/regional | ✅ |
| R9 | Adesão fixa (R$ 249,99) | ✅ |
| R10 | Participação (fixa vs 7% FIPE) | ✅ |
| R11 | Validações de cobertura | ✅ |
| R12 | Base atende a regional | ✅ |
| R13-R15 | Mais validações | ✅ |
| R16 | Cupom desconto (5/10/15% mensalidade) | ✅ |
| R17 | Adesão combinável | ✅ |
| R18-R21 | Adicionais (somam mensalidade final) | ✅ |
| R22 | Arredondamento (meio centavo pra cima) | ✅ |
| R23 | Gravação (cotação imutável) | ✅ |
| R24 | Validade (data + 7 dias) | ✅ |
| R25-R26 | Erros e casos especiais | ✅ |

---

## 📊 Banco de Dados (Supabase)

### Schema Simplificado

**regionais**
```
id: string (pk) [sul, sudeste, centro_oeste, nordeste, norte]
nome: string
ufs: string[] (array)
```

**bases**
```
id: string (pk)
nome: string
publico: enum [externo, interno]
regionais: string[] (array) [referencia regionais.id]
```

**tabelas_preco**
```
id: string (pk)
regional_id: string (fk regionais)
vigente_desde: date
vigente_ate: date (nullable)
meta: json (preços por faixa)
```

**categorias**
```
id: string (pk) [carro, importado, caminhonete_especial, van, caminhao, moto]
nome: string
tipo_veiculo: enum [carro, caminhao, moto]
desempate: int
```

**cotacoes** (imutável)
```
id: uuid (pk)
numero: int (único, sequencial)
data_calculo: timestamp
entrada: json (input completo)
resultado: json (output completo)
valida_ate: date
```

**negociacoes** (funil)
```
id: uuid (pk)
numero: int (exibição)
data_criacao: timestamp
cliente_nome: string
cliente_celular: string
cliente_email: string
veiculo_marca: string
veiculo_modelo: string
veiculo_placa: string
veiculo_uf: string
cotacao_id: uuid (fk cotacoes, nullable)
etapa: enum [novo_lead, cotacao, em_negociacao, venda, perdida]
vendedor_id: uuid (fk usuarios)
```

**usuarios**
```
id: uuid (pk, auth.id)
email: string (unique)
nome: string
perfil: enum [vendedor, admin]
created_at: timestamp
```

---

## 🎨 Design System

### Cores (Pancore)
- **Primary**: `#6B4EFF` (Azul Pancore)
- **Success**: `#10B981` (Verde)
- **Warning**: `#F59E0B` (Laranja)
- **Error**: `#EF4444` (Vermelho)
- **Gray**: `#6B7280` (Cinza)

### Tipografia
- **Font**: Inter (default Next.js/Vercel)
- **Headings**: Inter Bold
- **Body**: Inter Regular

### Componentes Reutilizáveis
- **Button**: Tailwind classes padrão + loading state
- **Card**: Shadow, border-radius 8px
- **Input**: Outline, focus:ring-primary
- **Select/Dropdown**: Custom com Radix UI (opcional)

---

## 🔐 Segurança

### Autenticação
- **Provider**: Supabase Auth (email/password)
- **Session**: JWT token (httpOnly cookie)
- **Perfis**: Vendedor (cota), Admin (config)

### Chaves & Secrets
```
SUPABASE_URL=https://...supabase.co
SUPABASE_ANON_KEY=... (público, apenas SELECT)
SUPABASE_SERVICE_ROLE_KEY=... (privado, server-only)
```

**🔴 Regra Crítica**: Nunca SUPABASE_SERVICE_ROLE_KEY no `.env.local` commitado. Use `.env.example` sem valores.

### Proposta Pública
- Link: `/proposal/[cotacao_uuid]`
- Token: UUID da cotação (não enumerable)
- RLS: Row-level security no Supabase (qualquer um acessa proposta via UUID)

---

## 🧪 Testes

### Unit Tests (Jest)
- Testes das 26 regras individualmente
- Testes do calculator (orquestrador)
- Validação dos 10 casos de conferência (todos devem passar ao centavo)

```bash
npm run test:unit
npm run test:cases  # Especificamente os 10 casos
```

### E2E Tests (Cypress)
- Fluxo: Login → Nova negociação → Cotação → Proposta
- Validações: Proposta abre sem login, mobile responsivo

```bash
npm run test:e2e
```

---

## 📦 Deploy & DevOps

### Dockerfile (Multi-stage)
```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/.next ./.next
EXPOSE 3000
CMD ["npm", "start"]
```

### Docker Compose
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    env_file: .env.local
    depends_on:
      - supabase  # Se usar local
```

### Vercel Deploy
```bash
# Automático via GitHub
# Env vars configuradas no painel Vercel
```

---

## 📋 Decisões de Arquitetura

| Decisão | Razão |
|---------|-------|
| Next.js 14 App Router | Moderno, TypeScript nativo, API routes simplificadas |
| Supabase Cloud | Rápido, sem DevOps, Auth built-in, Postgres |
| Tailwind CSS | Produtivo, mobile-first, zero JS |
| jsPDF | Gerar PDF no frontend (sem servidor) |
| Jest + Cypress | Testes rápidos (unit) + confiáveis (E2E) |
| Funções puras (rules) | Testável, sem side effects, composável |
| RLS (Row-Level Security) | Proposta pública sem auth (via UUID) |
| Seed via migrations | Reproducível, versionado no Git |

---

## ⚡ Performance

- **Bundle**: Code splitting automático (Next.js)
- **Cache**: FIPE API (localStorage + 1h TTL)
- **Database**: Índices em `uf`, `tabela`, `categoria`
- **Proposal**: Renderiza HTML (não PDF) por default, PDF download opcional

---

## 📝 Workflow de Desenvolvimento

1. **Criação de branch** (feature/engine-calculo)
2. **Implementação** (testes primeiro quando crítico)
3. **Commit com Claude como coautor**
4. **Push + CI roda testes**
5. **Merge quando verde**
6. **Deploy automático Vercel**

---

## 🚀 Próximos Passos

1. ✅ Criar ARCHITECTURE.md (este arquivo)
2. ⬜ Inicializar repo Next.js
3. ⬜ Seed Supabase
4. ⬜ Implementar calculator
5. ⬜ Criar testes
6. ⬜ UI e integração
