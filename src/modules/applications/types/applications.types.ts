export type ApplicationStage =
  | 'intake'
  | 'documents'
  | 'ocr_extraction'
  | 'validation'
  | 'review'
  | 'approved'
  | 'execution'
  | 'completed'
  | 'failed';

export interface StatutoryApplication {
  id: string;
  referenceNumber: string;
  serviceCode: string;
  serviceName: string;
  customerId: string;
  customerName: string;
  stage: ApplicationStage;
  status: string;
  assignedOfficer?: string;
  validationScore?: number;
  createdAt: string;
  updatedAt: string;
}

