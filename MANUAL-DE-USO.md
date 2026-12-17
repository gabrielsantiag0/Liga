# 📖 MANUAL DE USO - LIGA Quotation

> **Guia completo para usar o sistema de cotações LIGA**

---

## 📋 Índice

1. [Login](#login)
2. [Dashboard](#dashboard)
3. [Nova Cotação](#nova-cotação)
4. [Negociações](#negociações)
5. [Relatórios](#relatórios)
6. [Admin](#admin)
7. [FAQ](#faq)

---

## 🔐 Login

### Como fazer login?

1. Acesse: **http://localhost:3000** (ou seu domínio em produção)
2. Clique em **"Entrar"**
3. Preencha:
   - **Email**: seu email registrado
   - **Senha**: sua senha
4. Clique em **"Entrar"**

### Credenciais de Teste

```
👤 Admin (Acesso Total)
   Email: admin@liga.test
   Senha: admin123

👤 Gerente (Relatórios + Equipe)
   Email: gerente@liga.test
   Senha: gerente123

👤 Vendedor (Cotações)
   Email: vendedor@liga.test
   Senha: vendedor123
```

---

## 📊 Dashboard

Depois de fazer login, você acessa o **Dashboard** com:

### Seção 1: Bem-vindo
```
Bem-vindo, [Seu Nome]!
Sua conta está ativa e pronta para usar
```

### Seção 2: Métricas
- 📈 **Total de negociações**: Quantidade total
- ✅ **Vendas**: Negociações em status "venda"
- ❌ **Perdidas**: Negociações em status "perdida"
- 📊 **Taxa de Sucesso**: Percentual (vendas/total)

### Seção 3: Negociações Recentes
- Tabela com últimas negociações
- Mostra: Cliente, Veículo, Etapa, Status, Vendedor

### Ações Rápidas
- 🆕 **Nova Cotação**: Começar nova cotação
- 📋 **Histórico**: Ver todas as cotações
- 📊 **Relatórios**: Gerar relatórios
- ⚙️ **Admin**: Gerenciar usuários (admin apenas)

---

## 🚗 Nova Cotação

### Passo 1: Acessar
1. Dashboard → Clique em **"Nova Cotação"**
2. OU acesse direto: **http://localhost:3000/cotacao**

### Passo 2: Preencher Dados do Veículo

| Campo | O quê | Exemplo |
|-------|-------|---------|
| **Marca** | Fabricante | Hyundai |
| **Modelo** | Modelo completo | Creta Attitude 1.6 |
| **Ano** | Ano de fabricação | 2018 |
| **UF** | Estado | SP |
| **Valor FIPE** | Valor de tabela | R$ 77.829,00 |
| **Tipo** | Categoria | Carro |

### Passo 3: Calcular
1. Preencha todos os campos
2. Clique em **"Calcular"**
3. Sistema valida e retorna resultado

### Passo 4: Escolher Plano
- Planos disponíveis aparecem com preços
- Clique em **"Escolher"** no plano desejado

### Passo 5: Preencher Dados do Cliente

| Campo | O quê |
|-------|-------|
| **Nome** | Nome do cliente |
| **Email** | Email para proposta |
| **Celular** | Contato do cliente |

### Passo 6: Enviar Proposta
1. Clique em **"Enviar Proposta"**
2. Email enviado para cliente
3. Sistema cria negociação

### Resultado
✅ Cotação salva  
✅ Proposta enviada ao cliente  
✅ Negociação criada (status: "novo_lead")

---

## 🤝 Negociações

### Acessar
1. Dashboard → **"Negociações"**
2. OU: **http://localhost:3000/negociacoes**

### Visualizar Negociações

**Tabela mostra:**
- 🔢 Número da cotação
- 👤 Cliente (nome + email)
- 🚗 Veículo (marca + modelo)
- 📍 Etapa (novo_lead, em_negociacao, venda, perdida)
- ✅ Status (coberto, fora_da_tabela, pendente)
- 👨‍💼 Vendedor responsável

### Filtros

| Filtro | O quê |
|--------|-------|
| **Por Etapa** | novo_lead, em_negociacao, venda, perdida |
| **Por Vendedor** | Filtrar por vendedor (admin/gerente) |
| **Buscar Cliente** | Buscar por nome ou email |
| **Paginação** | 10 negociações por página |

### Fluxo de Etapas

```
novo_lead (Lead novo)
    ↓
em_negociacao (Cliente respondeu)
    ↓
venda ✅ (Cliente aceitou)
OU
perdida ❌ (Cliente recusou)
```

---

## 📊 Relatórios

### Acessar
1. Dashboard → **"Relatórios"**
2. OU: **http://localhost:3000/relatorios**

### Tipos de Relatório

#### 1. Negociações
- Filtro por período
- Filtro por etapa
- Filtro por vendedor (gerente)
- Gráficos de desempenho
- Export para Excel (em breve)

#### 2. Dashboard de Gerente
- Performance por vendedor
- Gráficos comparativos
- Métricas de equipe
- Taxa de sucesso

---

## ⚙️ Admin

> **Apenas admin e gerente podem acessar**

### Acessar
1. Dashboard → **"Admin"**
2. OU: **http://localhost:3000/admin**

### Gerenciar Usuários

#### Criar Novo Usuário
1. Clique em **"Novo Usuário"**
2. Preencha:
   - Email
   - Nome completo
   - Role (admin/gerente/vendedor)
3. Clique em **"Criar"**
4. Email de boas-vindas enviado

#### Editar Usuário
1. Na tabela, clique no **lápis** do usuário
2. Altere:
   - Nome
   - Role
3. Clique em **"Salvar"**

#### Desativar Usuário
1. Na tabela, clique no **X** do usuário
2. Clique em **"Confirmar"**
3. Usuário fica com status "Inativo"

> **Nota**: Soft delete - usuário não é deletado, apenas marcado como inativo

---

## ❓ FAQ

### Como mudar minha senha?
1. Dashboard → ⚙️ **Perfil**
2. Clique em **"Alterar Senha"**
3. Preencha senha anterior + nova senha
4. Clique em **"Atualizar"**

### Esqueci minha senha
1. Na tela de login, clique em **"Esqueci minha senha"**
2. Digite seu email
3. Receba link por email para resetar
4. Clique no link e escolha nova senha

### Como exportar relatório?
> Em breve! Por enquanto, export para Excel não está disponível

### Quanto tempo dura uma proposta?
- **7 dias** a partir da data da cotação
- Exemplo: Cotação em 17/12 → Válida até 24/12

### Cliente não recebeu o email
1. Verifique se email do cliente está correto
2. Peça para verificar pasta "Spam"
3. Resend garante entrega em 99.9% dos casos

### Posso editar uma negociação depois?
- Sim, algumas informações podem ser editadas
- Acesse a negociação e clique em **"Editar"**
- Clique em **"Salvar"** para atualizar

### Qual a diferença entre Admin e Gerente?
- **Admin**: Acesso total (criar usuários, ver tudo)
- **Gerente**: Relatórios da equipe, não cria usuários
- **Vendedor**: Apenas suas cotações

---

## 🎓 Dicas e Truques

### Dica 1: Busca Rápida
Use a barra de busca para encontrar cliente rapidamente

### Dica 2: Filtros em Cascata
Combine filtros para análises mais precisas

### Dica 3: Status de Cobertura
- 🟢 **Coberto**: Veículo na tabela
- 🟡 **Pendente**: Esperando resposta do cliente
- 🔴 **Fora da Tabela**: Veículo não coberto

### Dica 4: Gráficos
Clique nos gráficos para ver detalhes

---

## 📞 Precisa de Ajuda?

| Problema | Solução |
|----------|---------|
| Não consegue logar | Verifique email/senha nos dados de teste |
| Cotação não calcula | Preencha TODOS os campos obrigatórios |
| Email não chega | Verifique pasta Spam |
| Relatório em branco | Selecione período com negociações |

---

**Versão**: 1.0.0  
**Última atualização**: 2026-12-17  
**Suporte**: cotacoes@liga.com.br
