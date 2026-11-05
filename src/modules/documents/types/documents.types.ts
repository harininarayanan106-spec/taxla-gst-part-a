export type DocumentStatus = 'uploaded' | 'classified' | 'ocr_completed' | 'verified' | 'rejected';

export interface DocumentItem {
  id: string;
  applicationId: string;
  category: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  status: DocumentStatus;
  ocrConfidence?: number;
  uploadedAt: string;
}

