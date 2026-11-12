export interface Lead {
  id: number;
  name: string;
  phone: string;
  email?: string;
  serviceRequested: string;
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
  assignedTo?: string;
  createdAt: string;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string;
  pan?: string;
  gstin?: string;
  businessName?: string;
  applicationsCount: number;
}

export interface FollowUp {
  id: number;
  leadId: number;
  leadName: string;
  scheduledAt: string;
  notes: string;
  completed: boolean;
}