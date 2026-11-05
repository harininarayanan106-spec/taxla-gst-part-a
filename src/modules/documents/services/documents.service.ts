import { apiClient } from '@/services/api';
import type { DocumentItem } from '../types/documents.types';
import { documents as mockDocs } from '@/data/mockData';

export const documentsService = {
  async getDocuments(): Promise<DocumentItem[]> {
    try {
      return await apiClient<DocumentItem[]>('/documents');
    } catch {
      return mockDocs as unknown as DocumentItem[];
    }
  },
};

