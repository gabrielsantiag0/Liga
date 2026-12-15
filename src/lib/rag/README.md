# RAG System - Professional Architecture

Production-grade RAG implementation with **design patterns**, **clean architecture**, and **zero external costs**.

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│          Presentation Layer             │
│  (Indexers, MCP Handlers, Controllers)  │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│          Service Layer (RAG)            │
│  - RAGService: Business logic           │
│  - EmbeddingService: ML operations      │
│  - RulesRepository: Data access         │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│          Infrastructure                │
│  - Supabase pgvector (Vector DB)        │
│  - Transformers.js (ML Models)          │
└─────────────────────────────────────────┘
```

## 📁 File Structure

```
src/lib/rag/
├── types.ts                 # TypeScript interfaces
├── constants.ts             # Rule definitions & config
├── embedding-service.ts     # ML model management (Singleton)
├── repository.ts            # Database operations (Repository pattern)
├── service.ts               # Business logic (Service pattern)
├── indexer.ts               # Public API facade
├── embeddings.ts            # Indexing utilities
└── README.md                # This file

src/lib/mcp/
├── tools.ts                 # MCP tool definitions
├── server.ts                # MCP server setup
└── README.md                # MCP documentation

src/scripts/
└── index-rules.ts           # CLI for rule indexing
```

## 🎯 Design Patterns

### 1. **Service Pattern**
```typescript
class RAGService {
  constructor(supabase: SupabaseClient) {
    this.embeddingService = EmbeddingService.getInstance();
    this.repository = new RulesRepository(supabase);
  }

  async searchRulesBySemanticSimilarity(context: string) { ... }
  async indexAllRules(force: boolean) { ... }
}
```

**Benefits:**
- Encapsulates business logic
- Easy to test
- Clear dependencies

### 2. **Repository Pattern**
```typescript
class RulesRepository {
  async upsertRuleEmbedding(embedding: RuleEmbedding) { ... }
  async searchBySimilarity(queryEmbedding: number[]) { ... }
  async getRuleById(ruleId: string) { ... }
}
```

**Benefits:**
- Abstracts database operations
- Easy to swap implementations
- Single responsibility

### 3. **Singleton Pattern**
```typescript
class EmbeddingService {
  private static instance: EmbeddingService | null = null;

  static getInstance(): EmbeddingService {
    if (!EmbeddingService.instance) {
      EmbeddingService.instance = new EmbeddingService();
    }
    return EmbeddingService.instance;
  }
}
```

**Benefits:**
- Single model instance in memory
- Prevents duplicate loads
- Thread-safe access

### 4. **Facade Pattern**
```typescript
// indexer.ts acts as facade to complex RAGService
export async function findApplicableRules(
  context: string,
  supabaseClient?: SupabaseClient
): Promise<string[]> { ... }
```

**Benefits:**
- Simplifies public API
- Hides complexity
- Easy migration path

## 🔄 Data Flow

### Indexing Flow
```
npm run index-rules
    ↓
index-rules.ts (CLI)
    ↓
RAGService.indexAllRules()
    ↓
Loop through RULES (constants.ts)
    ↓
EmbeddingService.generateEmbedding()
    (Local ML model - no API call)
    ↓
RulesRepository.upsertRuleEmbedding()
    ↓
Supabase pgvector table
```

### Search Flow
```
findApplicableRules(context, supabaseClient)
    ↓
RAGService.searchRulesBySemanticSimilarity()
    ↓
EmbeddingService.generateEmbedding(context)
    ↓
RulesRepository.searchBySimilarity(embedding)
    ↓
Supabase: match_rules() RPC function
    ↓
Returns: ['R1', 'R2', 'R3'] (top matches)
```

## 📊 Types & Interfaces

```typescript
interface Rule {
  id: string;
  text: string;
  category?: string;
  tags?: string[];
}

interface RuleEmbedding {
  rule_id: string;
  rule_text: string;
  embedding: number[];
  created_at?: string;
  updated_at?: string;
}

interface SearchResult {
  rule_id: string;
  rule_text: string;
  similarity: number;
}
```

## 🚀 Usage

### Initialize Service
```typescript
import { createClient } from '@supabase/supabase-js';
import { initializeRAGService } from '@/lib/rag/indexer';

const supabase = createClient(url, key);
initializeRAGService(supabase);
```

### Search Rules (Semantic)
```typescript
import { findApplicableRules } from '@/lib/rag/indexer';

const rules = await findApplicableRules(
  'Validar regional do veículo',
  supabase
);
// Returns: ['R1', 'R2', 'R3']
```

### Search Rules (Local Fallback)
```typescript
import { findApplicableRulesLocal } from '@/lib/rag/indexer';

const rules = findApplicableRulesLocal('regional estado');
// Works without Supabase (keyword matching)
```

### CLI Commands
```bash
# Index rules with embeddings
npm run index-rules index

# Re-index (clear and rebuild)
npm run index-rules reindex

# Get statistics
npm run index-rules stats
```

## 🔧 Configuration

Edit `src/lib/rag/constants.ts`:

```typescript
export const RAG_CONFIG = {
  MODEL_NAME: 'Xenova/all-MiniLM-L6-v2',  // Embedding model
  EMBEDDING_DIMENSION: 384,                 // Vector size
  SIMILARITY_THRESHOLD: 0.3,                // Min similarity
  MAX_RESULTS: 5,                           // Top-k results
  TABLE_NAME: 'rules_embeddings',          // DB table
};
```

## 📈 Performance

| Operation | Time | Notes |
|-----------|------|-------|
| Index all rules | ~30-60s | First run, model download |
| Subsequent index | ~20-30s | Model cached |
| Search (semantic) | <100ms | Supabase pgvector |
| Search (keyword) | <10ms | Local, no DB |
| Memory footprint | ~200MB | Model + cache |

## 🧪 Testing

```typescript
import { RAGService } from '@/lib/rag/service';

const service = new RAGService(mockSupabaseClient);

// Test semantic search
const results = await service.searchRulesBySemanticSimilarity(
  'faixa valor fipe'
);
expect(results).toContain('R10');

// Test keyword fallback
const keywords = service.searchRulesByKeywords('plano regional');
expect(keywords.length).toBeGreaterThan(0);
```

## 🔐 Security

- **RLS Enabled**: Row-level security on `rules_embeddings` table
- **Service Role**: Only for indexing (backend only)
- **Public Read**: Rules can be queried by any authenticated user
- **No API Leakage**: All embeddings computed locally

## 📚 References

- [Supabase pgvector](https://supabase.com/docs/guides/ai/vector-columns)
- [Transformers.js](https://github.com/xenova/transformers.js)
- [Design Patterns](https://refactoring.guru/design-patterns)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)

## 🎯 Future Improvements

- [ ] Query result caching
- [ ] A/B testing embeddings models
- [ ] Fine-tuning for domain-specific embeddings
- [ ] Incremental indexing (batch updates)
- [ ] Embedding quality metrics dashboard
