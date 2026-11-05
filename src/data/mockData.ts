// Dynamic storage layer for TAXLA UI.
// Initial state is clean/empty (no test data). All additions from UI are saved dynamically to localStorage.

export type Employee = {
  id: string;
  name: string;
  email: string;
  role: string;
  initials: string;
  status: 'active' | 'invited' | 'disabled';
  assignedApps: number;
  openTasks: number;
  overdueTasks: number;
};

export type Customer = {
  id: string;
  name: string;
  business: string;
  phone: string;
  email: string;
  city: string;
  status: 'active' | 'inactive';
  assignedTo: string;
  appCount: number;
  lastActivity: string;
};

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'unqualified' | 'converted';

export type Lead = {
  id: string;
  name: string;
  business: string;
  phone: string;
  email: string;
  service: string;
  source: string;
  status: LeadStatus;
  assignedTo: string;
  lastContact: string;
  nextFollowUp: string;
  updated: string;
  customerId?: string;
};

export type AppStage =
  | 'draft' | 'requirements_pending' | 'documents_pending' | 'validation_required'
  | 'awaiting_customer' | 'payment_pending' | 'awaiting_review' | 'approved'
  | 'automation_running' | 'awaiting_human' | 'outcome_verification' | 'completed'
  | 'failed' | 'cancelled';

export const stageLabels: Record<AppStage, string> = {
  draft: 'Draft',
  requirements_pending: 'Requirements Pending',
  documents_pending: 'Documents Pending',
  validation_required: 'Validation Required',
  awaiting_customer: 'Awaiting Customer',
  payment_pending: 'Payment Pending',
  awaiting_review: 'Awaiting Review',
  approved: 'Approved',
  automation_running: 'Automation Running',
  awaiting_human: 'Awaiting Human Action',
  outcome_verification: 'Outcome Verification',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

export type Application = {
  id: string;
  ref: string;
  customerId: string;
  service: string;
  stage: AppStage;
  assignedTo: string;
  priority: 'low' | 'medium' | 'high';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'not_required';
  updated: string;
  created: string;
  requirementsProgress: number;
  documentsComplete: boolean;
  validationPassed: boolean;
  leadId?: string;
  collectionMethod?: 'document_first' | 'form_first' | 'hybrid';
  sourceChannel?: 'WhatsApp' | 'Public Form' | 'Direct';
  extractedFieldsCount?: number;
  reviewRequiredCount?: number;
  missingFieldsCount?: number;
  conflictCount?: number;
  customerConfirmationStatus?: 'confirmed' | 'pending' | 'unopened';
  conversationId?: string;
};

export type Conversation = {
  id: string;
  name: string;
  phone: string;
  preview: string;
  time: string;
  unread: boolean;
  status: string;
  assignedTo: string;
  customerId?: string;
  leadId?: string;
  applicationId?: string;
  collectionMethod?: 'Document-First' | 'Form-First';
  collectionStatus?: 'Form Not Opened' | 'Form In Progress' | 'Form Submitted' | 'Documents Received' | 'Documents Processing' | 'Information Review Required' | 'Requirements Complete';
  attachments?: {
    id: string;
    name: string;
    type: string;
    size: string;
    category: string;
    status: 'received' | 'queued' | 'processing' | 'extracted' | 'needs_review' | 'duplicate' | 'unreadable' | 'replacement_required';
    time: string;
  }[];
};

export type Message = {
  id: string;
  conversationId: string;
  direction: 'in' | 'out' | 'system';
  text: string;
  time: string;
  status?: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  senderType?: 'customer' | 'bot' | 'employee' | 'system' | 'note';
  senderName?: string;
  interactiveOptions?: { label: string; value: string; selected?: boolean }[];
  isFormLink?: boolean;
  linkUrl?: string;
  attachment?: {
    name: string;
    type: string;
    size: string;
    category: string;
    status: 'received' | 'queued' | 'processing' | 'extracted' | 'needs_review' | 'duplicate' | 'unreadable' | 'replacement_required';
  };
};

export type DocItem = {
  id: string;
  appId: string;
  name: string;
  category: string;
  status: 'requested' | 'uploaded' | 'processing' | 'extracted' | 'needs_review' | 'accepted' | 'rejected' | 'replacement_required';
  uploaded: string;
  type: string;
};

export type ExtractedField = {
  id: string;
  docId: string;
  field: string;
  value: string;
  source: string;
  status: 'proposed' | 'needs_review' | 'confirmed' | 'corrected' | 'conflict';
  confidence: number;
};

export type ValidationCheck = {
  id: string;
  appId: string;
  category: string;
  name: string;
  description: string;
  result: 'passed' | 'warning' | 'failed' | 'not_run';
  relatedField?: string;
};

export type Task = {
  id: string;
  title: string;
  appId?: string;
  customerId?: string;
  leadId?: string;
  assignee: string;
  priority: 'low' | 'medium' | 'high';
  due: string;
  status: 'open' | 'in_progress' | 'completed' | 'overdue';
  updated: string;
};

export type ActivityEvent = {
  id: string;
  appId?: string;
  actor: string;
  actorType: 'employee' | 'system' | 'customer';
  action: string;
  detail: string;
  time: string;
};

export type WorkflowRun = {
  id: string;
  ref: string;
  appId: string;
  service: string;
  version: string;
  step: string;
  status: 'running' | 'waiting_human' | 'failed' | 'outcome_unknown' | 'completed';
  started: string;
  lastProgress: string;
  checkpoint?: string;
  retryCount: number;
};

export type Payment = {
  id: string;
  ref: string;
  customerId: string;
  appId: string;
  amount: number;
  currency: string;
  method: string;
  status: 'pending' | 'initiated' | 'paid' | 'failed' | 'refunded' | 'reconciliation_required';
  date: string;
  providerRef?: string;
};

export type ApprovedSnapshot = {
  id: string;
  appId: string;
  version: string;
  approver: string;
  approvedAt: string;
  dataVersion: string;
};

export type Notification = {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  category: string;
};

export type ServiceDef = {
  code: string;
  name: string;
  description: string;
  status: 'enabled' | 'planned' | 'not_configured';
  capabilities: string[];
};

// Storage helper functions
export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, data: T): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, JSON.stringify(data));
    }
  } catch {
    // Ignore storage quota errors in sandbox
  }
}

import { crmApi, type BackendCustomer, type BackendLead } from '@/services/api/crm.service';
import { applicationsApi, type BackendApplication } from '@/services/api/applications.service';

// Current logged in user fallback so UI Shell and Profile don't crash
export const currentUserId = 'e1';
export const fallbackEmployee: Employee = {
  id: 'e1',
  name: 'Operations Lead',
  email: 'operations@taxla.in',
  role: 'Operations Lead',
  initials: 'OL',
  status: 'active',
  assignedApps: 0,
  openTasks: 0,
  overdueTasks: 0,
};

// In-memory collections initialized to EMPTY arrays (persisted in PostgreSQL DB)
export const employees: Employee[] = [fallbackEmployee];
export const customers: Customer[] = [];
export const leads: Lead[] = [];
export const applications: Application[] = [];
export const conversations: Conversation[] = [];
export const messages: Message[] = [];
export const documents: DocItem[] = [];
export const extractedFields: ExtractedField[] = [];
export const validationChecks: ValidationCheck[] = [];
export const tasks: Task[] = [];
export const activityEvents: ActivityEvent[] = [];
export const workflowRuns: WorkflowRun[] = [];
export const payments: Payment[] = [];
export const approvedSnapshots: ApprovedSnapshot[] = [];
export const notifications: Notification[] = [];

// Clean up any stale localStorage from previous sessions
if (typeof window !== 'undefined' && window.localStorage) {
  ['taxla_customers', 'taxla_leads', 'taxla_applications'].forEach(k => window.localStorage.removeItem(k));
}

export function mapBackendCustomer(c: BackendCustomer): Customer {
  return {
    id: c.id,
    name: c.display_name,
    business: c.legal_name || '—',
    phone: c.phone,
    email: c.email || '',
    city: c.city || '—',
    status: c.status === 'active' ? 'active' : 'inactive',
    assignedTo: 'e1',
    appCount: 0,
    lastActivity: c.created_at || new Date().toISOString(),
  };
}

export function mapBackendLead(l: BackendLead): Lead {
  return {
    id: l.id,
    name: l.name,
    business: l.business || '—',
    phone: l.phone,
    email: l.email || '',
    service: l.service_code === 'UDYAM_ASSISTANCE' ? 'MSME/Udyam' : l.service_code === 'GST_REGISTRATION' ? 'GST Registration' : l.service_code,
    source: l.source || 'WhatsApp',
    status: (l.status as LeadStatus) || 'new',
    assignedTo: 'e1',
    lastContact: l.created_at || 'Just now',
    nextFollowUp: '',
    updated: l.created_at || new Date().toISOString(),
  };
}

export function mapBackendApplication(a: BackendApplication): Application {
  const serviceDisplayName = a.service_name || (a.service_code === 'UDYAM_ASSISTANCE' ? 'MSME / Udyam Registration' : a.service_code === 'GST_REGISTRATION' ? 'GST Registration' : 'Statutory Filing');
  return {
    id: a.id,
    ref: a.application_number,
    customerId: a.customer_id,
    service: serviceDisplayName,
    stage: (a.stage as AppStage) || 'draft',
    assignedTo: 'e1',
    priority: (a.priority as 'low' | 'medium' | 'high') || 'medium',
    paymentStatus: (a.payment_status as 'pending' | 'paid' | 'failed' | 'not_required') || 'pending',
    updated: a.created_at || new Date().toISOString(),
    created: a.created_at || new Date().toISOString(),
    requirementsProgress: 0,
    documentsComplete: false,
    validationPassed: false,
    collectionMethod: (a.collection_method as any) || 'document_first',
    sourceChannel: (a.source_channel as any) || 'Direct',
    extractedFieldsCount: 0,
    reviewRequiredCount: 0,
    missingFieldsCount: 0,
    conflictCount: 0,
    customerConfirmationStatus: 'unopened',
  };
}

// Database synchronisation routine: pulls live rows from PostgreSQL
export async function syncDatabaseState(): Promise<void> {
  try {
    const [dbCustomers, dbLeads, dbApps] = await Promise.allSettled([
      crmApi.getCustomers(),
      crmApi.getLeads(),
      applicationsApi.getApplications(),
    ]);

    if (dbCustomers.status === 'fulfilled') {
      customers.length = 0;
      dbCustomers.value.forEach(c => customers.push(mapBackendCustomer(c)));
    }
    if (dbLeads.status === 'fulfilled') {
      leads.length = 0;
      dbLeads.value.forEach(l => leads.push(mapBackendLead(l)));
    }
    if (dbApps.status === 'fulfilled') {
      applications.length = 0;
      dbApps.value.forEach(a => applications.push(mapBackendApplication(a)));
    }

    broadcastUpdate('sync', { customersCount: customers.length, leadsCount: leads.length, appsCount: applications.length });
  } catch (err) {
    console.error('Failed to sync state from database:', err);
  }
}

// Statutory service definitions
export const services: ServiceDef[] = [
  {
    code: 'udyam',
    name: 'MSME / Udyam Registration',
    description: 'End-to-end Udyam Registration Certificate processing for micro, small and medium enterprises.',
    status: 'enabled',
    capabilities: ['Requirement collection', 'Document intelligence', 'Deterministic validation', 'Employee review & approval', 'Permitted automation workflow', 'Outcome verification'],
  },
  {
    code: 'gst',
    name: 'GST Registration',
    description: 'Goods and Services Tax registration for new and existing businesses.',
    status: 'enabled',
    capabilities: ['Requirement collection', 'Document collection', 'Validation rules', 'Approval workflow'],
  },
  {
    code: 'incorporation',
    name: 'Company Incorporation',
    description: 'Private limited, LLP and partnership company incorporation with MCA.',
    status: 'not_configured',
    capabilities: ['Requirement collection', 'Digital signatures', 'SPICe+ filing', 'Approval workflow'],
  },
];

export const udyamSteps = [
  { id: 'business', label: 'Business Identity', description: 'Enterprise name and type' },
  { id: 'person', label: 'Authorised Person', description: 'Proprietor / partner details' },
  { id: 'contact', label: 'Contact Details', description: 'Phone, email and communication' },
  { id: 'address', label: 'Address', description: 'Business premises address' },
  { id: 'bank', label: 'Bank Information', description: 'Account and IFSC details' },
  { id: 'activity', label: 'Activity & Classification', description: 'NIC code and business activity' },
  { id: 'enterprise', label: 'Enterprise Information', description: 'Investment and employee count' },
  { id: 'declarations', label: 'Declarations', description: 'Statutory declarations' },
  { id: 'review', label: 'Review', description: 'Final review before submission' },
];

// Safe Getters
export const getEmployee = (id?: string): Employee => {
  if (!id) return fallbackEmployee;
  return employees.find(e => e.id === id) || { ...fallbackEmployee, id };
};

export const getCustomer = (id?: string): Customer => {
  if (!id) {
    return {
      id: '',
      name: 'Unknown Customer',
      business: '—',
      phone: '—',
      email: '',
      city: '—',
      status: 'active',
      assignedTo: 'e1',
      appCount: 0,
      lastActivity: '',
    };
  }
  return customers.find(c => c.id === id) || {
    id,
    name: 'Unknown Customer',
    business: '—',
    phone: '—',
    email: '',
    city: '—',
    status: 'active',
    assignedTo: 'e1',
    appCount: 0,
    lastActivity: '',
  };
};

export const getLead = (id?: string): Lead | undefined => {
  if (!id) return undefined;
  return leads.find(l => l.id === id);
};

export const getApplication = (id?: string): Application | undefined => {
  if (!id) return undefined;
  return applications.find(a => a.id === id);
};

export const getConversation = (id?: string): Conversation | undefined => {
  if (!id) return undefined;
  return conversations.find(c => c.id === id);
};

export const getWorkflowRun = (id?: string): WorkflowRun | undefined => {
  if (!id) return undefined;
  return workflowRuns.find(w => w.id === id);
};

export const getPayment = (id?: string): Payment | undefined => {
  if (!id) return undefined;
  return payments.find(p => p.id === id);
};

export const getService = (code?: string): ServiceDef | undefined => {
  if (!code) return undefined;
  return services.find(s => s.code === code);
};

export const getDocumentsByApp = (appId: string): DocItem[] => documents.filter(d => d.appId === appId);
export const getExtractedFieldsByDoc = (docId: string): ExtractedField[] => extractedFields.filter(f => f.docId === docId);
export const getValidationChecks = (appId: string): ValidationCheck[] => validationChecks.filter(v => v.appId === appId);
export const getTasksByAssignee = (empId: string): Task[] => tasks.filter(t => t.assignee === empId);
export const getActivityByApp = (appId: string): ActivityEvent[] => activityEvents.filter(e => e.appId === appId);
export const getSnapshotsByApp = (appId: string): ApprovedSnapshot[] => approvedSnapshots.filter(s => s.appId === appId);

// Broadcast update helper
function broadcastUpdate(type: string, item: any) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('taxla-data-updated', { detail: { type, item } }));
  }
}

// Dynamic Creation Helpers with PostgreSQL Database Persistence
export async function addCustomerAsync(data: Partial<Customer> & { name: string }): Promise<Customer> {
  try {
    const res = await crmApi.createCustomer({
      display_name: data.name,
      legal_name: data.business && data.business !== '—' ? data.business : undefined,
      phone: data.phone && data.phone !== '—' ? data.phone : '+919800000000',
      email: data.email || undefined,
      city: data.city && data.city !== '—' ? data.city : undefined,
      status: data.status || 'active',
    });
    const newCustomer = mapBackendCustomer(res);
    customers.unshift(newCustomer);
    broadcastUpdate('customer', newCustomer);
    return newCustomer;
  } catch (err) {
    console.error('Failed to create customer in DB, falling back to local:', err);
    return addCustomer(data);
  }
}

export function addCustomer(data: Partial<Customer> & { name: string }): Customer {
  const newCustomer: Customer = {
    id: `c-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name: data.name,
    business: data.business || '',
    phone: data.phone || '',
    email: data.email || '',
    city: data.city || '',
    status: data.status || 'active',
    assignedTo: data.assignedTo || 'e1',
    appCount: 0,
    lastActivity: new Date().toISOString(),
  };
  customers.unshift(newCustomer);
  // Persist asynchronously to DB in background
  crmApi.createCustomer({
    display_name: data.name,
    legal_name: data.business && data.business !== '—' ? data.business : undefined,
    phone: data.phone && data.phone !== '—' ? data.phone : '+919800000000',
    email: data.email || undefined,
    city: data.city && data.city !== '—' ? data.city : undefined,
  }).then(saved => {
    newCustomer.id = saved.id;
    broadcastUpdate('customer', newCustomer);
  }).catch(e => console.warn('Background customer DB save failed:', e));

  broadcastUpdate('customer', newCustomer);
  return newCustomer;
}

export async function addLeadAsync(data: Partial<Lead> & { name: string }): Promise<Lead> {
  try {
    const serviceCode = data.service?.toLowerCase().includes('gst') ? 'GST_REGISTRATION' : 'UDYAM_ASSISTANCE';
    const res = await crmApi.createLead({
      name: data.name,
      business_name: data.business && data.business !== '—' ? data.business : undefined,
      phone: data.phone && data.phone !== '—' ? data.phone : '+919800000000',
      email: data.email || undefined,
      service_code: serviceCode,
      source: data.source || 'WhatsApp',
      status: data.status || 'new',
    });
    const newLead = mapBackendLead(res);
    leads.unshift(newLead);
    broadcastUpdate('lead', newLead);
    return newLead;
  } catch (err) {
    console.error('Failed to create lead in DB, falling back to local:', err);
    return addLead(data);
  }
}

export function addLead(data: Partial<Lead> & { name: string }): Lead {
  const newLead: Lead = {
    id: `l-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name: data.name,
    business: data.business || '',
    phone: data.phone || '',
    email: data.email || '',
    service: data.service || 'MSME/Udyam',
    source: data.source || 'Direct',
    status: data.status || 'new',
    assignedTo: data.assignedTo || 'e1',
    lastContact: data.lastContact || new Date().toISOString(),
    nextFollowUp: data.nextFollowUp || '',
    updated: new Date().toISOString(),
    customerId: data.customerId,
  };
  leads.unshift(newLead);

  // Persist asynchronously to DB in background
  const serviceCode = data.service?.toLowerCase().includes('gst') ? 'GST_REGISTRATION' : 'UDYAM_ASSISTANCE';
  crmApi.createLead({
    name: data.name,
    business_name: data.business && data.business !== '—' ? data.business : undefined,
    phone: data.phone && data.phone !== '—' ? data.phone : '+919800000000',
    email: data.email || undefined,
    service_code: serviceCode,
    source: data.source || 'Direct',
  }).then(saved => {
    newLead.id = saved.id;
    broadcastUpdate('lead', newLead);
  }).catch(e => console.warn('Background lead DB save failed:', e));

  addActivityEvent({
    actor: 'Staff',
    actorType: 'employee',
    action: 'Lead Created',
    detail: `Lead created for ${newLead.name} (${newLead.service})`,
  });
  broadcastUpdate('lead', newLead);
  return newLead;
}

export async function addApplicationAsync(data: Partial<Application> & { service: string }): Promise<Application> {
  try {
    const serviceCode = data.service?.toLowerCase().includes('gst') ? 'GST_REGISTRATION' : 'UDYAM_ASSISTANCE';
    const customer = customers.find(c => c.id === data.customerId);
    const res = await applicationsApi.createApplication({
      customer_id: data.customerId && data.customerId.includes('-') && data.customerId.length > 20 ? data.customerId : undefined,
      customer_name: customer?.name || 'Direct Client',
      customer_phone: customer?.phone || '+919800000000',
      service_code: serviceCode,
      priority: data.priority || 'medium',
      stage: data.stage || 'draft',
      collection_method: data.collectionMethod || 'document_first',
      source_channel: data.sourceChannel || 'Direct',
    });
    const newApp = mapBackendApplication(res);
    applications.unshift(newApp);

    if (customer) {
      customer.appCount = (customer.appCount || 0) + 1;
      customer.lastActivity = new Date().toISOString();
    }

    addActivityEvent({
      appId: newApp.id,
      actor: 'Staff',
      actorType: 'employee',
      action: 'Application Initiated',
      detail: `Statutory application ${newApp.ref} created`,
    });
    broadcastUpdate('application', newApp);
    return newApp;
  } catch (err) {
    console.error('Failed to create application in DB, falling back to local:', err);
    return addApplication(data);
  }
}

export function addApplication(data: Partial<Application> & { service: string }): Application {
  const year = new Date().getFullYear();
  const randomRefNum = String(Math.floor(1000 + Math.random() * 9000));
  const newApp: Application = {
    id: `a-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    ref: `TX-${year}-${randomRefNum}`,
    customerId: data.customerId || '',
    service: data.service,
    stage: data.stage || 'draft',
    assignedTo: data.assignedTo || 'e1',
    priority: data.priority || 'medium',
    paymentStatus: data.paymentStatus || 'pending',
    updated: new Date().toISOString(),
    created: new Date().toISOString(),
    requirementsProgress: data.requirementsProgress || 0,
    documentsComplete: data.documentsComplete || false,
    validationPassed: data.validationPassed || false,
    collectionMethod: data.collectionMethod || 'hybrid',
    sourceChannel: data.sourceChannel || 'Direct',
    extractedFieldsCount: data.extractedFieldsCount || 0,
    reviewRequiredCount: data.reviewRequiredCount || 0,
    missingFieldsCount: data.missingFieldsCount || 0,
    conflictCount: data.conflictCount || 0,
    customerConfirmationStatus: data.customerConfirmationStatus || 'unopened',
    conversationId: data.conversationId,
  };

  const customer = customers.find(c => c.id === newApp.customerId);
  if (customer) {
    customer.appCount = (customer.appCount || 0) + 1;
    customer.lastActivity = new Date().toISOString();
  }

  applications.unshift(newApp);

  // Persist asynchronously to DB in background
  const serviceCode = data.service?.toLowerCase().includes('gst') ? 'GST_REGISTRATION' : 'UDYAM_ASSISTANCE';
  applicationsApi.createApplication({
    customer_id: data.customerId && data.customerId.includes('-') && data.customerId.length > 20 ? data.customerId : undefined,
    customer_name: customer?.name || 'Direct Client',
    customer_phone: customer?.phone || '+919800000000',
    service_code: serviceCode,
    priority: data.priority || 'medium',
    stage: data.stage || 'draft',
    collection_method: data.collectionMethod || 'document_first',
    source_channel: data.sourceChannel || 'Direct',
  }).then(saved => {
    newApp.id = saved.id;
    newApp.ref = saved.application_number;
    broadcastUpdate('application', newApp);
  }).catch(e => console.warn('Background application DB save failed:', e));

  addActivityEvent({
    appId: newApp.id,
    actor: 'Staff',
    actorType: 'employee',
    action: 'Application Initiated',
    detail: `Statutory application ${newApp.ref} created`,
  });
  broadcastUpdate('application', newApp);
  return newApp;
}

export function addDocument(data: Partial<DocItem> & { name: string }): DocItem {
  const newDoc: DocItem = {
    id: `d-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    appId: data.appId || '',
    name: data.name,
    category: data.category || 'Identity Proof',
    status: data.status || 'uploaded',
    uploaded: new Date().toISOString(),
    type: data.type || 'PDF',
  };
  documents.unshift(newDoc);
  saveToStorage('taxla_documents', documents);
  broadcastUpdate('document', newDoc);
  return newDoc;
}

export function addTask(data: Partial<Task> & { title: string }): Task {
  const newTask: Task = {
    id: `t-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title: data.title,
    appId: data.appId,
    customerId: data.customerId,
    leadId: data.leadId,
    assignee: data.assignee || 'e1',
    priority: data.priority || 'medium',
    due: data.due || new Date().toISOString(),
    status: data.status || 'open',
    updated: new Date().toISOString(),
  };
  tasks.unshift(newTask);
  saveToStorage('taxla_tasks', tasks);
  broadcastUpdate('task', newTask);
  return newTask;
}

export function addPayment(data: Partial<Payment>): Payment {
  const newPayment: Payment = {
    id: `p-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    ref: `PAY-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    customerId: data.customerId || '',
    appId: data.appId || '',
    amount: data.amount || 2500,
    currency: data.currency || 'INR',
    method: data.method || 'UPI',
    status: data.status || 'paid',
    date: new Date().toISOString(),
    providerRef: data.providerRef,
  };
  payments.unshift(newPayment);
  saveToStorage('taxla_payments', payments);
  broadcastUpdate('payment', newPayment);
  return newPayment;
}

export function addActivityEvent(data: Partial<ActivityEvent> & { action: string }): ActivityEvent {
  const newEv: ActivityEvent = {
    id: `ev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    appId: data.appId,
    actor: data.actor || 'System',
    actorType: data.actorType || 'system',
    action: data.action,
    detail: data.detail || '',
    time: new Date().toISOString(),
  };
  activityEvents.unshift(newEv);
  saveToStorage('taxla_activity_events', activityEvents);
  broadcastUpdate('activity', newEv);
  return newEv;
}

export function addNotification(data: Partial<Notification> & { title: string }): Notification {
  const newNotif: Notification = {
    id: `n-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title: data.title,
    description: data.description || '',
    time: 'Just now',
    read: false,
    category: data.category || 'general',
  };
  notifications.unshift(newNotif);
  saveToStorage('taxla_notifications', notifications);
  broadcastUpdate('notification', newNotif);
  return newNotif;
}

export function clearAllData(): void {
  customers.length = 0;
  leads.length = 0;
  applications.length = 0;
  documents.length = 0;
  extractedFields.length = 0;
  validationChecks.length = 0;
  tasks.length = 0;
  activityEvents.length = 0;
  workflowRuns.length = 0;
  payments.length = 0;
  approvedSnapshots.length = 0;
  notifications.length = 0;
  conversations.length = 0;
  messages.length = 0;

  if (typeof window !== 'undefined' && window.localStorage) {
    [
      'taxla_customers', 'taxla_leads', 'taxla_applications', 'taxla_documents',
      'taxla_extracted_fields', 'taxla_validation_checks', 'taxla_tasks',
      'taxla_activity_events', 'taxla_workflow_runs', 'taxla_payments',
      'taxla_approved_snapshots', 'taxla_notifications', 'taxla_conversations',
      'taxla_messages'
    ].forEach(k => window.localStorage.removeItem(k));
  }
  broadcastUpdate('reset', null);
}
