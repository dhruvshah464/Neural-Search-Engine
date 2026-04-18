import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface SearchOptions {
  topK: number
  hybrid: boolean
  minScore: number
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface SearchResult {
  id: string;
  title: string;
  content: string;
  score: number;
  metadata?: Record<string, any>;
}

export interface SearchResponse {
  results: SearchResult[];
  query: string;
  total_results: number;
  search_time: number;
}

export interface IndexStats {
  total_documents: number;
  index_size: number;
  model_name: string;
  dimension: number;
  last_updated: string;
}

export const searchApi = {
  search: async (query: string, topK: number = 10, hybrid: boolean = true, minScore: number = 0.3): Promise<SearchResponse> => {
    const response = await apiClient.get('/api/v1/search', {
      params: {
        q: query,
        top_k: topK,
        hybrid: hybrid,
        min_score: minScore,
      },
    });
    return response.data;
  },

  suggest: async (prefix: string, limit: number = 5): Promise<{ suggestions: string[] }> => {
    const response = await apiClient.get('/api/v1/suggest', {
      params: {
        prefix: prefix,
        limit: limit,
      },
    });
    return response.data;
  },

  getStats: async (): Promise<IndexStats> => {
    const response = await apiClient.get('/api/v1/index/stats');
    return response.data;
  },

  addDocument: async (document: any): Promise<any> => {
    const response = await apiClient.post('/api/v1/documents', document);
    return response.data;
  },

  deleteDocument: async (docId: string): Promise<any> => {
    const response = await apiClient.delete(`/api/v1/documents/${docId}`);
    return response.data;
  },

  health: async (): Promise<any> => {
    const response = await apiClient.get('/health');
    return response.data;
  },
};

export default apiClient;
