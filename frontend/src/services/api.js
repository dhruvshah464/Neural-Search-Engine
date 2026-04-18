import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const searchApi = {
  /**
   * Perform a search query
   */
  search: async (query, topK = 10, hybrid = true, minScore = 0.3) => {
    try {
      const response = await apiClient.get('/api/v1/search', {
        params: {
          q: query,
          top_k: topK,
          hybrid: hybrid,
          min_score: minScore,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get auto-suggestions
   */
  suggest: async (prefix, limit = 5) => {
    try {
      const response = await apiClient.get('/api/v1/suggest', {
        params: {
          prefix: prefix,
          limit: limit,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Add a single document
   */
  addDocument: async (document) => {
    try {
      const response = await apiClient.post('/api/v1/documents', document);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Bulk add documents
   */
  bulkAddDocuments: async (documents) => {
    try {
      const response = await apiClient.post('/api/v1/documents/bulk', {
        documents: documents,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get a document by ID
   */
  getDocument: async (docId) => {
    try {
      const response = await apiClient.get(`/api/v1/documents/${docId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Delete a document
   */
  deleteDocument: async (docId) => {
    try {
      const response = await apiClient.delete(`/api/v1/documents/${docId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get index statistics
   */
  getStats: async () => {
    try {
      const response = await apiClient.get('/api/v1/index/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Clear the index
   */
  clearIndex: async () => {
    try {
      const response = await apiClient.post('/api/v1/index/clear');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Health check
   */
  health: async () => {
    try {
      const response = await apiClient.get('/health');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default apiClient;
