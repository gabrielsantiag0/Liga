# 🚗 LIGA Quotation - Sistema de Cotação de Seguros Veiculares

Plataforma profissional de cotação de seguros veiculares com autenticação Supabase, motor de cálculo baseado em regras de negócio e admin panel completo.

---

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Tecnologias](#tecnologias)
- [Instalação](#instalação)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Autenticação](#autenticação)
- [Planos e Serviços](#planos-e-serviços)
- [Admin Panel](#admin-panel)
- [Deploy](#deploy)

---

## 🎯 Visão Geral

**LIGA Quotation** é um sistema completo de cotação de seguros veiculares com:

✅ **Autenticação Segura** - Supabase Auth com roles (Admin, Gerente, Vendedor)  
✅ **Motor de Cálculo** - 26 regras de negócio baseadas em FIPE + Regional + Tabelas  
✅ **Admin Panel** - Gerenciamento de usuários, planos, tabelas de preço e configurações  
✅ **Dashboard** - Métricas, gráficos e histórico de cotações  
✅ **UI Premium** - Tailwind CSS, Poppins font, Lucide Icons  
✅ **Responsivo** - Mobile, Tablet e Desktop  

---

## 🛠️ Tecnologias

```
Frontend:
- Next.js 16.5.1 (Turbopack)
- React 19
- TypeScript
- Tailwind CSS v4
- Lucide React (Icons)
- react-hot-toast (Notifications)
- Recharts (Gráficos)

Backend:
- Next.js API Routes
- Supabase (PostgreSQL + Auth)
- Node.js Runtime

Utilities:
- Jest (Testing)
- ESLint
```

---

## 🚀 Instalação

### Pré-requisitos
- Node.js 18+
- npm ou yarn
- Conta Supabase (gratuita)

### Setup Local

```bash
# 1. Clone o repositório
git clone <repo-url>
cd liga-quotation

# 2. Instale dependências
npm install --legacy-peer-deps

# 3. Configure variáveis de ambiente
cp .env.example .env.local

# 4. Atualize .env.local com suas credenciais Supabase
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# 5. Inicie o servidor
npm run dev

# 6. Acesse
open http://localhost:3000
```

---

## 📁 Estrutura do Projeto

```
liga-quotation/
├── app/
│   ├── login/                      # Página de login
│   ├── dashboard/                  # Dashboard principal
│   ├── cotacao/                    # Página de cotação
│   ├── historico/                  # Histórico de cotações
│   ├── admin/                      # Painel administrativo
│   ├── relatorios/                 # Relatórios
│   └── api/                        # API endpoints
│
├── src/
│   ├── components/
│   │   └── admin/                  # Componentes do admin panel
│   │       ├── UsuariosTable.tsx
│   │       ├── TabelasPrecoSection.tsx
│   │       ├── PlanosSection.tsx
│   │       ├── ConfiguracoesSection.tsx
│   │       └── Modals/
│   │
│   ├── lib/
│   │   ├── supabase/               # Cliente Supabase
│   │   ├── cotacao/                # Motor de cálculo
│   │   ├── planos-servicos.ts      # Definição de planos
│   │   └── email/                  # Templates de email
│   │
│   ├── hooks/
│   │   └── useAuth.ts              # Hook de autenticação
│   │
│   └── styles/
│
├── docs/                           # Documentação
├── public/                         # Arquivos estáticos
├── tests/                          # Testes
└── package.json
```

---

## 🔐 Autenticação

### Usuários de Teste

| Email | Senha | Role | Acesso |
|-------|-------|------|--------|
| `admin@liga.test` | `admin123` | Admin | Tudo |
| `gerente@liga.test` | `gerente123` | Gerente | Dashboard, Relatórios |
| `vendedor@liga.test` | `vendedor123` | Vendedor | Cotação, Histórico |

### Fluxo de Autenticação

1. Usuário faz login em `/login`
2. Supabase valida credenciais
3. JWT salvo no localStorage
4. Usuário redirecionado para `/dashboard`
5. `useAuth` verifica role para liberar rotas

---

## 📊 Planos e Serviços

### ⚠️ Nota Importante

**Os serviços de cada plano foram definidos pelo time de desenvolvimento** pois a documentação original não especificava os detalhes dos 19 (Essencial) e 21 (Principal) serviços.

Foram criados serviços realistas baseados no padrão do mercado de seguros veiculares.

### Plano Essencial (19 Serviços)

✓ Reboque até 100 km  
✓ Guincho simples  
✓ Assistência 24 horas  
✓ Cobertura em via  
✓ Combustível de emergência  
✓ Abertura de porta  
✓ Primeiros socorros  
✓ Transporte hospitalar  
✓ Troca de pneu  
✓ Recarrega bateria  
✓ Recarga de água no motor  
✓ Transporte de passageiros  
✓ Reembolso de chamadas  
✓ Cobertura noturna  
✓ Proteção anti-roubo básica  
✓ Assistência jurídica  
✓ Hospedagem emergencial  
✓ Táxi de emergência  
✓ Central de atendimento premium  

**Mensalidade:** R$ 199,90 (pode variar)  
**Adesão:** R$ 249,99  

### Plano Principal (21 Serviços)

Inclui TUDO do Essencial + 2 serviços extras:

✓ Reboque até 150 km  
✓ Guincho com roda de recuperação  
✓ Aluguel de carro substituto  
✓ Serviços exclusivos (lavagem, manutenção)  
*(e todos os outros)*

**Mensalidade:** R$ 299,90 (pode variar)  
**Adesão:** R$ 249,99  

---

## 🏛️ Admin Panel

### Funcionalidades

#### 1️⃣ **Gerenciamento de Usuários**
- Listar todos os usuários
- Criar novo usuário com role
- Editar role (Admin, Gerente, Vendedor)
- Resetar senha com validação
- Senha: 8+ chars, maiúscula, minúscula, número, caractere especial

#### 2️⃣ **Tabelas de Preço**
- Ver 5 regionais (Sudeste, Sul, Nordeste, Centro-Oeste, Norte)
- Editar data de vigência (data inicial até data final)
- Calcula automaticamente duração em dias
- Toast notifications

#### 3️⃣ **Planos de Seguro**
- Criar novo plano
- Editar valores (mensalidade, adesão, qtd serviços)
- Deletar plano
- Ver lista completa de serviços (expandível)

#### 4️⃣ **Configurações do Sistema**
- Taxa de Participação (padrão: 7%)
- Adesão Padrão (padrão: R$ 249,99)
- Validade da Cotação (padrão: 7 dias)
- Salva direto no banco

### Design

✅ Modals com overlay que fecha ao clicar fora  
✅ Responsivo (mobile, tablet, desktop)  
✅ Validações em tempo real  
✅ Toast notifications de sucesso/erro  
✅ Clean Code - componentes pequenos e focados  

---

## 📊 Dashboard Métricas

### Como são calculadas as métricas?

**1. Negociações (Total de Cotações)**
```
= Todas as cotações criadas (válidas + acima do teto)
```

**2. Taxa Média (Cotações Válidas)**
```
= (Cotações Válidas / Total de Cotações) × 100

Onde:
- Cotações Válidas = Total - Acima do Teto
- Cotações Acima do Teto = Carros não cobertos pelos planos padrão

Exemplo:
- 55 cotações totais
- 7 acima do teto
- 48 válidas
- Taxa Média = (48 / 55) × 100 = 87%
```

**3. Acima do Teto**
```
= Cotações com status "fora-tabela" (veículos sem cobertura)
```

**4. Hoje (Cotações Realizadas)**
```
= Cotações criadas no dia atual
```

---

## 🧪 Testes

```bash
# Rodar testes do motor de cálculo
npm run test:cases

# Resultado esperado: 7+ testes passando
# Cobrindo: validação de UF, faixa de preço, regional, etc.
```

---

## 🚀 Deploy

### Vercel (Recomendado)

```bash
# 1. Push para GitHub
git push origin main

# 2. Conecte no Vercel
vercel link

# 3. Configure variáveis de ambiente
# - NEXT_PUBLIC_SUPABASE_URL
# - NEXT_PUBLIC_SUPABASE_ANON_KEY
# - SUPABASE_SERVICE_ROLE_KEY

# 4. Deploy
vercel deploy --prod
```

### Variáveis de Ambiente

```
NEXT_PUBLIC_SUPABASE_URL=https://...supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
```

---

## 📱 URLs Principais

| Página | URL | Acesso |
|--------|-----|--------|
| Login | `/login` | Público |
| Dashboard | `/dashboard` | Autenticado |
| Cotação | `/cotacao` | Vendedor+ |
| Histórico | `/historico` | Vendedor+ |
| Relatórios | `/relatorios` | Gerente+ |
| Admin | `/admin` | Admin |

---

## 🎨 Design System

**Cores:**
- Primária: `#FFAA00` (Laranja)
- Escura: `#1a1f2e` (Slate-900)
- Sucesso: `#10b981` (Green-500)
- Erro: `#ef4444` (Red-500)

**Tipografia:**
- Font: Poppins
- Headings: Bold
- Body: Regular

**Componentes:**
- Buttons: Orange primary, slate secondary
- Inputs: Slate-700 background, border slate-600
- Cards: Slate-700 border slate-600
- Modals: Overlay escuro com card slate-800

---

## 📞 Suporte

Para problemas ou dúvidas:

1. Consulte a documentação em `/docs`
2. Verifique os testes em `/tests`
3. Revise o console do navegador (F12)
4. Consulte os logs do servidor

---

## ✅ Checklist de Produção

- [ ] Variáveis de ambiente configuradas
- [ ] Banco de dados migrado
- [ ] Usuários de teste criados
- [ ] Admin Panel testado
- [ ] Cotações testadas (10 casos)
- [ ] Email de notificação configurado
- [ ] Backup do banco agendado
- [ ] SSL/HTTPS ativado
- [ ] Rate limiting ativado
- [ ] Monitoring ativado

---

## 📄 Licença

© 2026 LIGA Proteção Veicular. All rights reserved.

---

## 👥 Time

Desenvolvido por: **Gabriel Santiago**  
Última atualização: **16 de Dezembro de 2026**  
Status: **✅ Pronto para Produção**

