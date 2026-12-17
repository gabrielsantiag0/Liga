# 🚗 LIGA Quotation - Sistema de Cotações de Seguros Veiculares

> **Status**: ✅ **PRONTO PARA PRODUÇÃO** | **v1.0.0** | 2026-12-17

## 🎯 O que é?

**LIGA Quotation** é um sistema profissional para cotação de seguros veiculares com:
- ✅ Motor de cálculo com **26 regras de negócio**
- ✅ Dashboard de vendas com métricas
- ✅ Fluxo de negociações completo
- ✅ Gestão de usuários (admin, gerente, vendedor)
- ✅ Relatórios comerciais com filtros
- ✅ Autenticação JWT + RLS

---

## 🚀 Comece Rápido (5 minutos)

### 1. Clone
```bash
git clone https://github.com/gabrielsantiago/Liga.git
cd Liga && npm install
```

### 2. Configure `.env.local`
```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
RESEND_API_KEY=...
```

### 3. Inicie
```bash
npm run dev
```

### 4. Acesse
- 🌐 http://localhost:3000
- 🧮 http://localhost:3000/cotacao
- 📊 http://localhost:3000/dashboard

---

## 🧪 Teste com Credenciais

| Papel | Email | Senha |
|-------|-------|-------|
| **Admin** | admin@liga.test | admin123 |
| **Gerente** | gerente@liga.test | gerente123 |
| **Vendedor** | vendedor@liga.test | vendedor123 |

---

## ✨ Funcionalidades Principais

### Cotações
- ✅ Cálculo com 26 regras de negócio
- ✅ Integração FIPE (marcas, modelos, valores)
- ✅ Tabela + Fora da Tabela
- ✅ Cupons e adicionais

### Dashboard
- ✅ Bem-vindo com nome do usuário
- ✅ Métricas (total, vendas, perdidas)
- ✅ Taxa de sucesso (%)
- ✅ Negociações recentes

### Negociações
- ✅ Fluxo completo (novo_lead → venda/perdida)
- ✅ Cliente aceita/rejeita proposta
- ✅ Filtro por etapa, vendedor, cliente
- ✅ Paginação

### Relatórios
- ✅ Negociações com filtros avançados
- ✅ Estatísticas por vendedor
- ✅ Gráficos e métricas

### Admin
- ✅ Criar/editar usuários
- ✅ Soft delete
- ✅ Perfis (admin, gerente, vendedor)

---

## 📊 Stack

| Camada | Tech |
|--------|------|
| **Frontend** | Next.js 16.5 + React 19 + TypeScript |
| **UI** | Tailwind CSS v4 + Lucide |
| **Backend** | Next.js API Routes |
| **Database** | Supabase PostgreSQL + RLS |
| **Auth** | Supabase Auth (JWT) |
| **Email** | Resend |
| **Testing** | Jest + Playwright |

---

## 🧪 Testes

```bash
npm run test:unit        # Jest (7 casos)
npm run test:e2e         # Playwright (10 cenários)
npm run test:all         # Todos os testes
```

---

## 📦 Deploy em Vercel

1. Vercel Dashboard → New Project
2. Selecionar repositório GitHub
3. Adicionar variáveis de ambiente
4. Deploy automático ao fazer push em `main`

**URL**: https://liga-quotation.vercel.app

---

## 💰 Custo (Free Plan)

| Serviço | Custo |
|---------|-------|
| Vercel | 🟢 R$ 0 |
| Resend | 🟢 R$ 0 (100 emails/dia) |
| Supabase | 🟢 R$ 0 (500MB) |
| **Total** | **R$ 0/mês** ✅ |

---

## 📚 Documentação

- 📖 [Manual de Uso](./MANUAL-DE-USO.md)
- 🏗️ [Arquitetura](./docs/ARQUITETURA.md)
- 📋 [Playbook (26 Regras)](./src/lib/rag/playbook.md)
- 📊 [Dados](./dados.json)

---

**Versão**: 1.0.0 ✅  
**Status**: Production Ready  
**Atualizado**: 2026-12-17
