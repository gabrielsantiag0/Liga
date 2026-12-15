import { env as transformersEnv, pipeline } from '@xenova/transformers';
import { RAG_CONFIG } from './constants';

transformersEnv.allowLocalModels = true;
transformersEnv.allowRemoteModels = false;

export class EmbeddingService {
  private static extractor: any = null;
  private static instance: EmbeddingService | null = null;

  private constructor() {}

  static getInstance(): EmbeddingService {
    if (!EmbeddingService.instance) {
      EmbeddingService.instance = new EmbeddingService();
    }
    return EmbeddingService.instance;
  }

  private async getExtractor() {
    if (!EmbeddingService.extractor) {
      console.log(`📦 Loading embedding model: ${RAG_CONFIG.MODEL_NAME}`);
      EmbeddingService.extractor = await pipeline(
        'feature-extraction',
        RAG_CONFIG.MODEL_NAME
      );
      console.log('✅ Model loaded successfully');
    }
    return EmbeddingService.extractor;
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const extractor = await this.getExtractor();
    const output = await extractor(text, { pooling: 'mean', normalize: true });
    return Array.from(output.data);
  }

  async generateBatchEmbeddings(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map(text => this.generateEmbedding(text)));
  }

  calculateCosineSimilarity(a: number[], b: number[]): number {
    const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
    const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
    const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));

    if (magnitudeA === 0 || magnitudeB === 0) return 0;
    return dotProduct / (magnitudeA * magnitudeB);
  }

  async close(): Promise<void> {
    // Model cleanup if needed
    EmbeddingService.extractor = null;
  }
}
