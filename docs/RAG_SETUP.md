# 🚀 RAG com Embeddings - Setup Completo

Sistema de Retrieval-Augmented Generation com **embeddings locais** (sem custos) e **Supabase pgvector**.

## ✨ Características

- ✅ **Sem custo**: Embeddings locais com Sentence Transformers (open-source)
- ✅ **Rápido**: Busca semântica com pgvector no Supabase
- ✅ **Fallback**: Keyword matching se embeddings falharem
- ✅ **Integrado**: MCP Server com tools RAG
- ✅ **26 Regras**: Sistema de cotações completamente indexado

## 📋 Pré-requisitos

1. **Supabase**: Conta ativa com pgvector habilitado
2. **Node.js**: v18+ instalado
3. **Variáveis de ambiente**: Configuradas em `.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=seu_chave_anonima
SUPABASE_SERVICE_ROLE_KEY=seu_service_role_key
```

## 🔧 Setup

### 1. Criar tabelas no Supabase

Execute o SQL em `Supabase Dashboard → SQL Editor`:

```sql
-- migrations/001_create_rules_embeddings.sql
```

Ou use o Supabase CLI:

```bash
supabase migration add create_rules_embeddings
# Copie o conteúdo de migrations/001_create_rules_embeddings.sql
supabase db push
```

### 2. Instalar dependências

```bash
npm install
```

Será instalado:
- `@xenova/transformers`: Embeddings locais (Sentence Transformers)
- `ts-node`: Para rodar scripts TypeScript

### 3. Indexar regras

```bash
npm run index-rules
```

Este comando:
1. Gera embeddings para as 26 regras
2. Envia para a tabela `rules_embeddings` no Supabase
3. Cria índices para busca rápida

**Tempo esperado**: ~30-60 segundos (primeira execução baixa modelo)

Saída esperada:
```
🔍 Iniciando indexação de regras com embeddings...

Indexando R1: Regional sai do estado de circulação
Indexando R2: Base com uma regional só - sem estado obrigatório
...
Indexando R26: Gravação como retrato imutável

✅ Indexação concluída com sucesso!
```

## 🎯 Uso

### Em código TypeScript

```typescript
import { findApplicableRules } from '@/lib/rag/indexer';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(url, key);

// Busca semântica
const rules = await findApplicableRules(
  'Preciso validar a regional do veículo',
  supabase
);
// Retorna: ['R1', 'R2', 'R3'] (as mais relevantes)
```

### Via MCP Server

```typescript
import { toolGetApplicableRules } from '@/lib/tools/index';

const rules = await toolGetApplicableRules({
  context: 'Validar faixa de valor FIPE'
});
```

### Fallback (sem Supabase)

```typescript
import { findApplicableRulesFallback } from '@/lib/rag/indexer';

// Funciona sem embeddings (keyword matching)
const rules = findApplicableRulesFallback('regional estado');
```

## 📊 Como funciona

```
Entrada: "Qual a regra para regional?"
        ↓
   Gera embedding (384 dimensões)
        ↓
   Busca no Supabase pgvector
        ↓
   Calcula similaridade cosine
        ↓
   Retorna top-5 regras mais relevantes
        ↓
Saída: ['R1', 'R2', 'R3', ...]
```

## 🔄 Atualizar regras

Se adicionar novas regras:

1. Edite `src/lib/rag/embeddings.ts` (constante `RULES`)
2. Rode `npm run index-rules` novamente
3. Pronto! Novas regras estarão indexadas

## 🎨 Modelos de embedding

Atualmente usa: **Xenova/all-MiniLM-L6-v2**
- Dimensão: 384
- Tamanho: ~22MB
- Baixado automaticamente na primeira execução

Para usar outro modelo, altere em `src/lib/rag/embeddings.ts`:

```typescript
extractor = await pipeline('feature-extraction', 'seu-modelo');
```

[Lista de modelos suportados](https://huggingface.co/Xenova)

## 🚨 Troubleshooting

### Erro: "pgvector not found"
- Supabase precisa ter pgvector habilitado
- Entre em Supabase Dashboard → Database → Extensions → Procure "pgvector" → Ativar

### Erro: "SUPABASE_SERVICE_ROLE_KEY não definida"
- Adicione em `.env.local`
- Pega em: Supabase Dashboard → Settings → API Keys → Service Role Key

### Búsca retornando vazio
- Rode `npm run index-rules` novamente
- Verifique em Supabase: `SELECT COUNT(*) FROM rules_embeddings;`

### Embeddings muito lento primeira vez
- Normal! O modelo é baixado (~22MB)
- Próximas execuções são rápidas

## 📈 Performance

- **Indexação**: ~30-60 segundos (primeira vez)
- **Busca por regra**: <100ms
- **Memória**: ~200MB (modelo + cache)
- **Sem API calls**: Tudo roda localmente

## 🔐 Segurança

- RLS habilitado na tabela
- Leitura pública (apenas consulta)
- Escrita apenas com `SUPABASE_SERVICE_ROLE_KEY`

## 🎓 Próximos passos

- [ ] Adicionar mais contexto às regras (exemplos, contraexemplos)
- [ ] Treinar modelo customizado
- [ ] Integrar com LLM local (Ollama) para explicações
- [ ] Dashboard de monitoramento de regras

## 📚 Referências

- [Supabase pgvector](https://supabase.com/docs/guides/ai/vector-columns)
- [Transformers.js](https://github.com/xenova/transformers.js)
- [Semantic Search](https://www.sbert.net/)
