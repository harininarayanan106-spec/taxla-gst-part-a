export type ReadinessStatus = 'verified' | 'needs_review' | 'planned';

export interface MsmeReadinessItem {
  label: string;
  status: ReadinessStatus;
}

export interface UdyamApplication {
  id: string;
  applicationNumber: string;
  enterpriseName: string;
  enterpriseType: 'Micro' | 'Small' | 'Medium';
  majorActivity: 'Manufacturing' | 'Services';
  pan: string;
  aadhaarNumber: string;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  createdAt: string;
}

