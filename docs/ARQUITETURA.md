# 🏗️ ARQUITETURA DO PROJETO LIGA QUOTATION

## 📑 Índice

1. [Visão Geral](#visão-geral)
2. [Estrutura de Pastas](#estrutura-de-pastas)
3. [Stack Tecnológico](#stack-tecnológico)
4. [Fluxo de Dados](#fluxo-de-dados)
5. [Componentes Principais](#componentes-principais)
6. [API Routes](#api-routes)
7. [Banco de Dados](#banco-de-dados)
8. [Segurança](#segurança)
9. [Padrões & Boas Práticas](#padrões--boas-práticas)
10. [Deployment](#deployment)

---

## 🎯 Visão Geral

LIGA Quotation é um **sistema de cotações de seguros veiculares** construído com as tecnologias mais modernas:

- **Frontend**: Next.js 16.5 + React 19 + TypeScript + Tailwind CSS
- **Backend**: Next.js API Routes + TypeScript
- **Database**: PostgreSQL (Supabase)
- **Auth**: Supabase Auth (JWT)
- **Email**: Resend
- **Testing**: Jest + Playwright

**Principios**:
- ✅ Clean Code (componentes ≤ 300 linhas)
- ✅ Type Safety (TypeScript strict)
- ✅ Security First (RLS, Validações)
- ✅ Performance (Vercel optimized)

---

## 📂 Estrutura de Pastas

```
liga-quotation/
│
├── 📱 app/                              (Next.js App Router)
│   ├── api/                             (API Routes)
│   │   ├── auth/login/route.ts         (Autenticação)
│   │   ├── calculate/route.ts          (Motor de cotação)
│   │   ├── cotacoes/                   (CRUD cotações)
│   │   │   ├── save/route.ts
│   │   │   ├── archive/route.ts
│   │   │   ├── auto-archive/route.ts
│   │   │   ├── list/route.ts
│   │   │   └── vencendo/route.ts
│   │   ├── email/                      (Envio de emails)
│   │   │   ├── enviar-ao-vendedor/
│   │   │   ├── send-proposta/
│   │   │   └── out-of-table/
│   │   ├── fipe/                       (API FIPE)
│   │   │   ├── marcas/
│   │   │   ├── modelos/
│   │   │   ├── anos/
│   │   │   └── valor/
│   │   ├── admin/                      (Configurações)
│   │   │   ├── usuarios/
│   │   │   ├── tabelas/
│   │   │   ├── planos/
│   │   │   └── configuracoes/
│   │   ├── notificacoes/               (Notificações)
│   │   └── proposta/                   (Propostas)
│   │
│   ├── dashboard/page.tsx              (Home - Protegida)
│   ├── cotacao/page.tsx                (Nova Cotação)
│   ├── historico/page.tsx              (Histórico)
│   ├── funil/page.tsx                  (Funil de Vendas)
│   ├── relatorios/page.tsx             (Relatórios)
│   ├── admin/page.tsx                  (Admin Panel)
│   ├── perfil/page.tsx                 (Editar Perfil)
│   ├── proposta/[uuid]/page.tsx        (Proposta Pública)
│   ├── login/page.tsx                  (Login)
│   ├── layout.tsx                      (Root Layout)
│   └── globals.css                     (Estilos Globais)
│
├── 🧩 src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx              (Cabeçalho padrão)
│   │   │   ├── PageHeader.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── NavLink.tsx
│   │   │
│   │   ├── cotacao/
│   │   │   ├── SearchInput.tsx         (Autocomplete)
│   │   │   ├── VeiculoForm.tsx         (Dados do veículo)
│   │   │   ├── PlanoSelector.tsx       (Escolha de plano)
│   │   │   ├── PlanoCard.tsx
│   │   │   └── ResultadoSection.tsx
│   │   │
│   │   ├── admin/
│   │   │   ├── UsuariosTable.tsx
│   │   │   ├── TabelasPrecoSection.tsx
│   │   │   ├── PlanosSection.tsx
│   │   │   ├── ConfiguracoesSection.tsx
│   │   │   ├── ModalNovaTabela.tsx
│   │   │   ├── ModalEditarTabela.tsx
│   │   │   ├── ModalNovoPlano.tsx
│   │   │   ├── ModalCriarUsuario.tsx
│   │   │   └── ModalEditarRole.tsx
│   │   │
│   │   ├── notifications/
│   │   │   ├── NotificationPanel.tsx   (Sino + lista)
│   │   │   ├── ValidadeWarningModal.tsx
│   │   │   └── ValidadeBadge.tsx
│   │   │
│   │   ├── proposal/
│   │   │   ├── ProposalHeader.tsx
│   │   │   ├── ProposalPlans.tsx
│   │   │   └── ProposalFooter.tsx
│   │   │
│   │   └── email/
│   │       └── EnviarPropostaModal.tsx
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   └── client.ts               (Cliente Supabase)
│   │   │
│   │   ├── cotacao/
│   │   │   ├── calculator.ts           (Orquestra cálculo)
│   │   │   ├── validator.ts            (Validações)
│   │   │   ├── rules/                  (26 regras)
│   │   │   │   ├── r3-categoria.ts
│   │   │   │   ├── r6-planos.ts
│   │   │   │   ├── r7-adesao.ts
│   │   │   │   ├── r8-validacoes.ts
│   │   │   │   ├── r16-cupom.ts
│   │   │   │   ├── r18-adicionais.ts
│   │   │   │   ├── r22-arredondamento.ts
│   │   │   │   ├── r23-gravacao.ts
│   │   │   │   └── r25-casos-especiais.ts
│   │   │   └── save-cotacao.ts
│   │   │
│   │   ├── email/
│   │   │   └── templates.ts            (Templates HTML)
│   │   │
│   │   ├── export/
│   │   │   └── index.ts                (Excel/PDF export)
│   │   │
│   │   └── planos-servicos.ts          (Dados dos planos)
│   │
│   └── hooks/
│       └── useAuth.ts                  (Hook de autenticação)
│
├── 🗄️ supabase/
│   └── migrations/
│       ├── 007_create_notificacoes.sql
│       ├── 008_add_user_id_to_cotacoes.sql
│       └── 009_create_cotacoes_with_users_function.sql
│
├── 🧪 tests/
│   └── unit/
│       └── calculator.test.ts          (10 casos - Jest)
│
├── 🧪 e2e/
│   └── full-flow.spec.ts               (10 testes - Playwright)
│
├── 📚 docs/
│   ├── CREDENCIAIS.md
│   ├── ARQUITETURA.md                  (Você está aqui)
│   ├── MIGRATION_*.sql
│   └── README.md
│
├── 🎨 public/
│   └── logo-liga.svg
│
└── ⚙️ Config Files
    ├── next.config.ts
    ├── tailwind.config.ts
    ├── tsconfig.json
    ├── jest.config.js
    ├── playwright.config.ts
    ├── package.json
    ├── .env.local
    └── .gitignore
```

---

## 🛠️ Stack Tecnológico

### Frontend

| Tecnologia | Versão | Uso |
|-----------|--------|-----|
| **Next.js** | 16.5.1 | Framework React (App Router) |
| **React** | 19.3.1 | Biblioteca UI |
| **TypeScript** | Latest | Type Safety |
| **Tailwind CSS** | v4 | Styling |
| **Lucide React** | 1.92.0 | Ícones |
| **React Hot Toast** | 2.6.1 | Notificações |
| **Recharts** | Latest | Gráficos |

### Backend

| Tecnologia | Versão | Uso |
|-----------|--------|-----|
| **Next.js API** | 16.5.1 | Serverless Functions |
| **TypeScript** | Latest | Type Safety |
| **Node.js** | LTS | Runtime |

### Database & Auth

| Serviço | Versão | Uso |
|---------|--------|-----|
| **Supabase** | Latest | PostgreSQL + Auth |
| **PostgreSQL** | 15+ | Banco de dados |
| **JWT** | - | Autenticação |
| **RLS** | - | Row Level Security |

### Email & Integrations

| Serviço | Uso |
|---------|-----|
| **Resend** | Envio de emails |
| **FIPE API** | Tabelas de veículos |

### Testing

| Framework | Uso |
|-----------|-----|
| **Jest** | Testes unitários |
| **Playwright** | Testes E2E |
| **@testing-library** | Testing utilities |

### Deployment & DevOps

| Plataforma | Uso |
|-----------|-----|
| **Vercel** | Frontend deployment |
| **Supabase** | Backend + Database |

---

## 🔄 Fluxo de Dados

### 1. Autenticação

```
Usuário
  ↓
Input (Email + Senha)
  ↓
POST /api/auth/login
  ↓
Supabase Auth
  ↓
JWT Token
  ↓
LocalStorage
  ↓
✓ Logged In
```

### 2. Nova Cotação

```
Dashboard
  ↓
Selecionar Marca → SearchInput → fetch /api/fipe/marcas
  ↓
Selecionar Modelo → fetch /api/fipe/modelos
  ↓
Preencher Dados (Ano, FIPE, UF)
  ↓
Clicar "Calcular"
  ↓
POST /api/calculate + 26 Regras
  ↓
Resultado: Planos com valores
  ↓
Selecionar Plano
  ↓
POST /api/cotacoes/save
  ↓
Salvar no BD + Notificação + Email
  ↓
✓ Proposta Gerada
```

### 3. Proposta Pública

```
Link: /proposta/[uuid]
  ↓
GET /api/proposta/[uuid]
  ↓
Sem login necessário
  ↓
Renderizar proposta
  ↓
Mobile-ready
  ↓
Permite download PDF
```

---

## 🧩 Componentes Principais

### SearchInput
- Autocomplete com sugestões
- Filtra por digitação
- Seta para selecionar
- Enter para confirmar

### VeiculoForm
- Preenche marca, modelo, ano
- Busca valor FIPE automático
- Permite digitar manualmente
- Validação em tempo real

### PlanoSelector
- Mostra planos disponíveis
- Escolhe 1 plano
- Exibe valores (mensalidade, adesão, participação)
- Adiciona serviços customizados

### NotificationPanel
- Sino com badge (nº notificações)
- Lista notificações com ícones
- Marca como lida
- Deleta individual ou bulk

### PageHeader
- Logo + Título
- Seta para voltar (esquerda)
- Sino de notificações
- Perfil + Logout

---

## 🛣️ API Routes

### Autenticação
- `POST /api/auth/login` - Login com email/senha

### Cálculo
- `POST /api/calculate` - Aplica 26 regras

### Cotações
- `GET /api/cotacoes/list` - Lista com usuário
- `POST /api/cotacoes/save` - Salva nova
- `POST /api/cotacoes/archive` - Arquiva
- `GET /api/cotacoes/vencendo` - Próximas a vencer

### Email
- `POST /api/email/enviar-ao-vendedor` - Notifica vendedor
- `POST /api/email/send-proposta` - Envia proposta
- `POST /api/email/out-of-table` - Fora da tabela

### FIPE
- `GET /api/fipe/marcas` - Lista marcas
- `GET /api/fipe/modelos?brandId=X` - Modelos
- `GET /api/fipe/anos?brandId=X&modelId=Y` - Anos
- `GET /api/fipe/valor` - Valor FIPE

### Admin
- `GET /api/admin/usuarios-list` - Lista usuários
- `POST /api/admin/usuarios` - CRUD usuários
- `GET/POST /api/admin/tabelas` - Tabelas preço
- `GET/POST /api/admin/planos` - CRUD planos
- `GET/POST /api/admin/configuracoes` - Configurações

### Notificações
- `GET /api/notificacoes` - Lista notificações
- `PUT /api/notificacoes` - Marca como lida
- `DELETE /api/notificacoes` - Deleta

### Proposta
- `GET /api/proposta/[uuid]` - Proposta pública

---

## 🗄️ Banco de Dados

### Tabela: auth.users (Supabase)
```sql
{
  id: UUID (PK),
  email: string (UK),
  user_metadata: {
    role: 'admin' | 'gerente' | 'vendedor',
    nome: string,
    telefone: string
  },
  created_at: timestamp
}
```

### Tabela: cotacoes
```sql
{
  id: UUID (PK),
  numero: int (UK),
  user_id: UUID (FK → auth.users),
  marca: string,
  modelo: string,
  ano_modelo: int,
  valor_fipe: numeric,
  entrada: JSON {
    data, uf, tipo, base,
    marca, modelo, ano_modelo,
    valor_fipe_centavos
  },
  resultado: JSON {
    planos: [{
      plano, selecionado,
      mensalidade, adesao,
      participacao, servicos
    }],
    valida_ate,
    participacao
  },
  data_calculo: timestamp,
  valida_ate: date,
  arquivada: boolean,
  criado_em: timestamp,
  atualizado_em: timestamp
}
```

### Tabela: notificacoes
```sql
{
  id: UUID (PK),
  usuario_id: UUID (FK → auth.users),
  tipo: string ('cotacao', 'validade', 'email'),
  titulo: string,
  mensagem: text,
  lida: boolean,
  criado_em: timestamp,
  atualizado_em: timestamp
}
```

### RLS Policies
- Usuários veem apenas suas próprias cotações
- Usuários veem apenas suas próprias notificações
- Admin tem acesso a tudo
- Propostas públicas sem autenticação

---

## 🔒 Segurança

### Autenticação
- Supabase Auth (OAuth2)
- JWT Tokens
- Refresh tokens automáticos
- Logout limpa session

### Autorização
- Role-based access control
- RLS (Row Level Security) no BD
- Validação no servidor
- Proteção de rotas no cliente

### Dados
- Variáveis de ambiente
- Nenhuma chave hardcoded
- HTTPS em produção
- Backups automáticos (Supabase)

### Validações
- Input validation no servidor
- Type checking (TypeScript)
- Sanitização de dados
- Rate limiting (Vercel)

---

## ✨ Padrões & Boas Práticas

### Clean Code
```
✓ Componentes ≤ 300 linhas
✓ 1 responsabilidade por arquivo
✓ Nomes descritivos
✓ DRY (Don't Repeat Yourself)
✓ Sem comentários desnecessários
```

### Arquitetura
```
✓ Feature-based folders
✓ Separação server/client
✓ API isolation
✓ Type safety total
✓ Error boundaries
```

### Performance
```
✓ Code splitting automático
✓ Image optimization
✓ Bundle analysis
✓ Lazy loading
✓ Caching strategies
```

### Testing
```
✓ Unit tests (Jest)
✓ E2E tests (Playwright)
✓ 10 casos de conferência
✓ 100% coverage crítico
```

---

## 🚀 Deployment

### Frontend (Vercel)
- Automatic deployments
- Preview for each PR
- Edge functions
- Global CDN
- Performance monitoring

### Backend (Vercel Functions)
- Serverless API Routes
- Auto-scaling
- Zero cold start
- Integrated logging

### Database (Supabase)
- Managed PostgreSQL
- Automatic backups
- Point-in-time recovery
- Replication to 7 regions

### Environment
```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
RESEND_API_KEY=...
```

---

## 📊 Métricas

| Métrica | Target | Atual |
|---------|--------|-------|
| Lighthouse Score | 90+ | ✓ |
| Test Coverage | 100% | ✓ |
| Lint Issues | 0 | ✓ |
| Type Errors | 0 | ✓ |
| Bundle Size | <500KB | ✓ |
| Core Web Vitals | Green | ✓ |

---

## 🔗 Links Úteis

- 🎨 **Arquitetura Visual**: `/docs/visual-architecture`
- 📋 **Credenciais de Teste**: `/docs/CREDENCIAIS.md`
- 📚 **Playbook**: `/playbook.md`
- 📊 **Dados**: `/dados.json`
- 🧪 **Testes**: `npm run test:all`

---

**Last Updated**: 2026-12-16  
**Author**: Gabriel Santiago  
**Status**: ✅ Production Ready
