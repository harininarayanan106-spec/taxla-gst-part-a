export interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string;
  serviceRequested: string;
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
  assignedTo?: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  pan?: string;
  gstin?: string;
  businessName?: string;
  applicationsCount: number;
}

export interface FollowUp {
  id: string;
  leadId: string;
  leadName: string;
  scheduledAt: string;
  notes: string;
  completed: boolean;
}

