
// Dynamic storage layer for TAXLA UI.
// Initial state is clean/empty (no test data).
// All additions from UI are saved dynamically to localStorage.

export type Employee = {
  id: number;
  name: string;
  email: string;
  role: 'Admin' | 'Associate' | 'Operational Lead' | 'Reviewer';
  initials: string;
  status: 'active' | 'invited' | 'disabled';
  assignedApps: number;
  openTasks: number;
  overdueTasks: number;
};

export type Customer = {
  id: number;
  name: string;
  business: string;
  phone: string;
  email: string;
  city: string;
  status: 'active' | 'inactive';
  assignedTo: number;
  appCount: number;
  lastActivity: string;
};

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'unqualified'
  | 'converted';

export type Lead = {
  id: number;
  name: string;
  business: string;
  phone: string;
  email: string;
  service: string;
  source: string;
  status: LeadStatus;
  assignedTo: number;
  lastContact: string;
  nextFollowUp: string;
  updated: string;
  customerId?: number;
};

export type AppStage =
  | 'draft'
  | 'requirements_pending'
  | 'documents_pending'
  | 'validation_required'
  | 'awaiting_customer'
  | 'payment_pending'
  | 'awaiting_review'
  | 'approved'
  | 'automation_running'
  | 'awaiting_human'
  | 'outcome_verification'
  | 'completed'
  | 'failed'
  | 'cancelled';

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
  id: number;
  ref: string;
  customerId: number;
  service: string;
  stage: AppStage;
  assignedTo: number;
  priority: 'low' | 'medium' | 'high';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'not_required';
  updated: string;
  created: string;
  requirementsProgress: number;
  documentsComplete: boolean;
  validationPassed: boolean;
  leadId?: number;
  collectionMethod?: 'document_first' | 'form_first' | 'hybrid';
  sourceChannel?: 'WhatsApp' | 'Public Form' | 'Direct';
  extractedFieldsCount?: number;
  reviewRequiredCount?: number;
  missingFieldsCount?: number;
  conflictCount?: number;
  customerConfirmationStatus?: 'confirmed' | 'pending' | 'unopened';
  conversationId?: number;
};

export type Conversation = {
  id: number;
  name: string;
  phone: string;
  preview: string;
  time: string;
  unread: boolean;
  status: string;
  assignedTo: number;
  customerId?: number;
  leadId?: number;
  applicationId?: number;
  collectionMethod?: 'Document-First' | 'Form-First';
  collectionStatus?:
    | 'Form Not Opened'
    | 'Form In Progress'
    | 'Form Submitted'
    | 'Documents Received'
    | 'Documents Processing'
    | 'Information Review Required'
    | 'Requirements Complete';
  attachments?: {
    id: number;
    name: string;
    type: string;
    size: string;
    category: string;
    status:
      | 'received'
      | 'queued'
      | 'processing'
      | 'extracted'
      | 'needs_review'
      | 'duplicate'
      | 'unreadable'
      | 'replacement_required';
    time: string;
  }[];
};

export type Message = {
  id: number;
  conversationId: number;
  direction: 'in' | 'out' | 'system';
  text: string;
  time: string;
  status?: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  senderType?: 'customer' | 'bot' | 'employee' | 'system' | 'note';
  senderName?: string;
  interactiveOptions?: {
    label: string;
    value: string;
    selected?: boolean;
  }[];
  isFormLink?: boolean;
  linkUrl?: string;
  attachment?: {
    name: string;
    type: string;
    size: string;
    category: string;
    status:
      | 'received'
      | 'queued'
      | 'processing'
      | 'extracted'
      | 'needs_review'
      | 'duplicate'
      | 'unreadable'
      | 'replacement_required';
  };
};

export type DocItem = {
  id: number;
  appId: number;
  name: string;
  category: string;
  status:
    | 'requested'
    | 'uploaded'
    | 'processing'
    | 'extracted'
    | 'needs_review'
    | 'accepted'
    | 'rejected'
    | 'replacement_required';
  uploaded: string;
  type: string;
};

export type ExtractedField = {
  id: number;
  docId: number;
  field: string;
  value: string;
  source: string;
  status: 'proposed' | 'needs_review' | 'confirmed' | 'corrected' | 'conflict';
  confidence: number;
};

export type ValidationCheck = {
  id: number;
  appId: number;
  category: string;
  name: string;
  description: string;
  result: 'passed' | 'warning' | 'failed' | 'not_run';
  relatedField?: string;
};

export type Task = {
  id: number;
  title: string;
  appId?: number;
  customerId?: number;
  leadId?: number;
  assignee: number;
  priority: 'low' | 'medium' | 'high';
  due: string;
  status: 'open' | 'in_progress' | 'completed' | 'overdue';
  updated: string;
};

export type ActivityEvent = {
  id: number;
  appId?: number;
  actor: string;
  actorType: 'employee' | 'system' | 'customer';
  action: string;
  detail: string;
  time: string;
};

export type WorkflowRun = {
  id: number;
  ref: string;
  appId: number;
  service: string;
  version: string;
  step: string;
  status:
    | 'running'
    | 'waiting_human'
    | 'failed'
    | 'outcome_unknown'
    | 'completed';
  started: string;
  lastProgress: string;
  checkpoint?: string;
  retryCount: number;
};

export type Payment = {
  id: number;
  ref: string;
  customerId: number;
  appId: number;
  amount: number;
  currency: string;
  method: string;
  status:
    | 'pending'
    | 'initiated'
    | 'paid'
    | 'failed'
    | 'refunded'
    | 'reconciliation_required';
  date: string;
  providerRef?: string;
};

export type ApprovedSnapshot = {
  id: number;
  appId: number;
  version: string;
  approver: string;
  approvedAt: string;
  dataVersion: string;
};

export type Notification = {
  id: number;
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

// Temporary negative IDs are used only for unsaved local records.
// The actual database ID replaces them after a successful API response.
let temporaryIdCounter = 0;

function createTemporaryId(): number {
  temporaryIdCounter += 1;
  return -(Date.now() * 1000 + temporaryIdCounter);
}

// Storage helper functions.
export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }

    const raw = window.localStorage.getItem(key);

    if (!raw) {
      return fallback;
    }

    return JSON.parse(raw) as T;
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
    // Ignore storage quota errors in sandbox.
  }
}

import {
  crmApi,
  type BackendCustomer,
  type BackendLead,
} from '@/services/api/crm.service';

import {
  applicationsApi,
  type BackendApplication,
} from '@/services/api/applications.service';

import {
  employeeService,
  type Employee as BackendEmployee,
} from '@/services/api/employee.service';

// Authenticated user ID should eventually come from AuthContext.
// Zero is used only as an unassigned reference in this mock-data layer.
// Do not use this value as the actual authenticated user's database ID.
export const currentUserId = 0;

// Employee data is loaded dynamically from the database.
// No hardcoded employee or fake user is created here.
export const employees: Employee[] = [];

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

// Clean up stale localStorage from previous sessions.
if (typeof window !== 'undefined' && window.localStorage) {
  [
    'taxla_customers',
    'taxla_leads',
    'taxla_applications',
  ].forEach((key) => window.localStorage.removeItem(key));
}

// Backend response mapping functions.
export function mapBackendCustomer(c: BackendCustomer): Customer {
  return {
    id: c.id,
    name: c.display_name,
    business: c.legal_name || '—',
    phone: c.phone,
    email: c.email || '',
    city: c.city || '—',
    status: c.status === 'active' ? 'active' : 'inactive',
    assignedTo: currentUserId,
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
    service:
      l.service_code === 'UDYAM_ASSISTANCE'
        ? 'MSME/Udyam'
        : l.service_code === 'GST_REGISTRATION'
          ? 'GST Registration'
          : l.service_code,
    source: l.source || 'WhatsApp',
    status: (l.status as LeadStatus) || 'new',
    assignedTo: currentUserId,
    lastContact: l.created_at || 'Just now',
    nextFollowUp: '',
    updated: l.created_at || new Date().toISOString(),
  };
}

export function mapBackendApplication(a: BackendApplication): Application {
  const serviceDisplayName =
    a.service_name ||
    (a.service_code === 'UDYAM_ASSISTANCE'
      ? 'MSME / Udyam Registration'
      : a.service_code === 'GST_REGISTRATION'
        ? 'GST Registration'
        : 'Statutory Filing');

  return {
    id: a.id,
    ref: a.application_number,
    customerId: a.customer_id,
    service: serviceDisplayName,
    stage: (a.stage as AppStage) || 'draft',
    assignedTo: a.assigned_to_user_id ?? currentUserId,
    priority: (a.priority as 'low' | 'medium' | 'high') || 'medium',
    paymentStatus:
      (a.payment_status as
        | 'pending'
        | 'paid'
        | 'failed'
        | 'not_required') || 'pending',
    updated: a.created_at || new Date().toISOString(),
    created: a.created_at || new Date().toISOString(),
    requirementsProgress: 0,
    documentsComplete: false,
    validationPassed: false,
    collectionMethod:
      a.collection_method === 'document_first' ||
      a.collection_method === 'form_first' ||
      a.collection_method === 'hybrid'
        ? a.collection_method
        : 'document_first',
    sourceChannel:
      a.source_channel === 'WhatsApp' ||
      a.source_channel === 'Public Form' ||
      a.source_channel === 'Direct'
        ? a.source_channel
        : 'Direct',
    extractedFieldsCount: 0,
    reviewRequiredCount: 0,
    missingFieldsCount: 0,
    conflictCount: 0,
    customerConfirmationStatus: 'unopened',
  };
}

export function mapBackendEmployee(e: BackendEmployee): Employee {
  const nameParts = (e.name || '').trim().split(/\s+/);
  const initials =
    nameParts.length >= 2
      ? `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase()
      : (nameParts[0]?.slice(0, 2) || 'EM').toUpperCase();

  const isActive = e.account_status
    ? e.account_status.toLowerCase() === 'active'
    : true;

  let role: Employee['role'] = 'Associate';
  if (
    e.role === 'Admin' ||
    e.role === 'Operational Lead' ||
    e.role === 'Reviewer' ||
    e.role === 'Associate'
  ) {
    role = e.role;
  } else if ((e.role as string)?.toLowerCase().includes('admin')) {
    role = 'Admin';
  } else if (
    (e.role as string)?.toLowerCase().includes('lead') ||
    (e.role as string)?.toLowerCase().includes('ops')
  ) {
    role = 'Operational Lead';
  } else if ((e.role as string)?.toLowerCase().includes('review')) {
    role = 'Reviewer';
  }

  return {
    id: e.id,
    name: e.name,
    email: e.email,
    role,
    initials,
    status: isActive ? 'active' : 'disabled',
    assignedApps: 0,
    openTasks: 0,
    overdueTasks: 0,
  };
}

// Database synchronization routine.
export async function syncDatabaseState(): Promise<void> {
  try {
    const [dbCustomers, dbLeads, dbApps, dbEmployees] = await Promise.allSettled([
      crmApi.getCustomers(),
      crmApi.getLeads(),
      applicationsApi.getApplications(),
      employeeService.getEmployees({ limit: 100 }),
    ]);

    if (dbCustomers.status === 'fulfilled') {
      customers.length = 0;

      dbCustomers.value.forEach((customer) => {
        customers.push(mapBackendCustomer(customer));
      });
    }

    if (dbLeads.status === 'fulfilled') {
      leads.length = 0;

      dbLeads.value.forEach((lead) => {
        leads.push(mapBackendLead(lead));
      });
    }

    if (dbApps.status === 'fulfilled') {
      applications.length = 0;

      dbApps.value.forEach((application) => {
        applications.push(mapBackendApplication(application));
      });
    }

    if (
      dbEmployees.status === 'fulfilled' &&
      dbEmployees.value?.items &&
      dbEmployees.value.items.length > 0
    ) {
      employees.length = 0;

      dbEmployees.value.items.forEach((employee) => {
        employees.push(mapBackendEmployee(employee));
      });
    }

    broadcastUpdate('sync', {
      customersCount: customers.length,
      leadsCount: leads.length,
      appsCount: applications.length,
      employeesCount: employees.length,
    });
  } catch (err) {
    console.error('Failed to sync state from database:', err);
  }
}

// Statutory service definitions.
export const services: ServiceDef[] = [
  {
    code: 'udyam',
    name: 'MSME / Udyam Registration',
    description:
      'End-to-end Udyam Registration Certificate processing for micro, small and medium enterprises.',
    status: 'enabled',
    capabilities: [
      'Requirement collection',
      'Document intelligence',
      'Deterministic validation',
      'Employee review & approval',
      'Permitted automation workflow',
      'Outcome verification',
    ],
  },
  {
    code: 'gst',
    name: 'GST Registration',
    description:
      'Goods and Services Tax registration for new and existing businesses.',
    status: 'enabled',
    capabilities: [
      'Requirement collection',
      'Document collection',
      'Validation rules',
      'Approval workflow',
    ],
  },
  {
    code: 'incorporation',
    name: 'Company Incorporation',
    description:
      'Private limited, LLP and partnership company incorporation with MCA.',
    status: 'not_configured',
    capabilities: [
      'Requirement collection',
      'Digital signatures',
      'SPICe+ filing',
      'Approval workflow',
    ],
  },
];

export const udyamSteps = [
  {
    id: 'business',
    label: 'Business Identity',
    description: 'Enterprise name and type',
  },
  {
    id: 'person',
    label: 'Authorised Person',
    description: 'Proprietor / partner details',
  },
  {
    id: 'contact',
    label: 'Contact Details',
    description: 'Phone, email and communication',
  },
  {
    id: 'address',
    label: 'Address',
    description: 'Business premises address',
  },
  {
    id: 'bank',
    label: 'Bank Information',
    description: 'Account and IFSC details',
  },
  {
    id: 'activity',
    label: 'Activity & Classification',
    description: 'NIC code and business activity',
  },
  {
    id: 'enterprise',
    label: 'Enterprise Information',
    description: 'Investment and employee count',
  },
  {
    id: 'declarations',
    label: 'Declarations',
    description: 'Statutory declarations',
  },
  {
    id: 'review',
    label: 'Review',
    description: 'Final review before submission',
  },
];

// Safe getters.

// Returns undefined when the employee does not exist.
// This prevents the UI from displaying a fake fallback employee.
export const getEmployee = (id?: number): Employee | undefined => {
  if (id === undefined || id === null) {
    return undefined;
  }

  return employees.find((employee) => employee.id === id);
};

export const getCustomer = (id?: number): Customer => {
  if (id === undefined || id === null) {
    return {
      id: 0,
      name: 'Unknown Customer',
      business: '—',
      phone: '—',
      email: '',
      city: '—',
      status: 'active',
      assignedTo: currentUserId,
      appCount: 0,
      lastActivity: '',
    };
  }

  return (
    customers.find((customer) => customer.id === id) || {
      id,
      name: 'Unknown Customer',
      business: '—',
      phone: '—',
      email: '',
      city: '—',
      status: 'active',
      assignedTo: currentUserId,
      appCount: 0,
      lastActivity: '',
    }
  );
};

export const getLead = (id?: number): Lead | undefined => {
  if (id === undefined || id === null) {
    return undefined;
  }

  return leads.find((lead) => lead.id === id);
};

export const getApplication = (id?: number): Application | undefined => {
  if (id === undefined || id === null) {
    return undefined;
  }

  return applications.find((application) => application.id === id);
};

export const getConversation = (
  id?: number
): Conversation | undefined => {
  if (id === undefined || id === null) {
    return undefined;
  }

  return conversations.find((conversation) => conversation.id === id);
};

export const getWorkflowRun = (
  id?: number
): WorkflowRun | undefined => {
  if (id === undefined || id === null) {
    return undefined;
  }

  return workflowRuns.find((workflow) => workflow.id === id);
};

export const getPayment = (id?: number): Payment | undefined => {
  if (id === undefined || id === null) {
    return undefined;
  }

  return payments.find((payment) => payment.id === id);
};

export const getService = (code?: string): ServiceDef | undefined => {
  if (!code) {
    return undefined;
  }

  return services.find((service) => service.code === code);
};

export const getDocumentsByApp = (appId: number): DocItem[] =>
  documents.filter((document) => document.appId === appId);

export const getExtractedFieldsByDoc = (docId: number): ExtractedField[] =>
  extractedFields.filter((field) => field.docId === docId);

export const getValidationChecks = (appId: number): ValidationCheck[] =>
  validationChecks.filter((check) => check.appId === appId);

export const getTasksByAssignee = (empId: number): Task[] =>
  tasks.filter((task) => task.assignee === empId);

export const getActivityByApp = (appId: number): ActivityEvent[] =>
  activityEvents.filter((event) => event.appId === appId);

export const getSnapshotsByApp = (appId: number): ApprovedSnapshot[] =>
  approvedSnapshots.filter((snapshot) => snapshot.appId === appId);

// Broadcast update helper.
function broadcastUpdate(type: string, item: unknown): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('taxla-data-updated', {
        detail: { type, item },
      })
    );
  }
}

// Dynamic creation helpers with PostgreSQL database persistence.

export async function addCustomerAsync(
  data: Partial<Customer> & { name: string }
): Promise<Customer> {
  try {
    const res = await crmApi.createCustomer({
      display_name: data.name,
      legal_name:
        data.business && data.business !== '—'
          ? data.business
          : undefined,
      phone:
        data.phone && data.phone !== '—'
          ? data.phone
          : '+919800000000',
      email: data.email || undefined,
      city:
        data.city && data.city !== '—'
          ? data.city
          : undefined,
      status: data.status || 'active',
    });

    const newCustomer = mapBackendCustomer(res);

    customers.unshift(newCustomer);
    broadcastUpdate('customer', newCustomer);

    return newCustomer;
  } catch (err) {
    console.error(
      'Failed to create customer in DB, falling back to local:',
      err
    );

    return addCustomer(data);
  }
}

export function addCustomer(
  data: Partial<Customer> & { name: string }
): Customer {
  const newCustomer: Customer = {
    id: createTemporaryId(),
    name: data.name,
    business: data.business || '',
    phone: data.phone || '',
    email: data.email || '',
    city: data.city || '',
    status: data.status || 'active',
    assignedTo: data.assignedTo ?? currentUserId,
    appCount: 0,
    lastActivity: new Date().toISOString(),
  };

  customers.unshift(newCustomer);

  // Persist asynchronously to DB in background.
  crmApi
    .createCustomer({
      display_name: data.name,
      legal_name:
        data.business && data.business !== '—'
          ? data.business
          : undefined,
      phone:
        data.phone && data.phone !== '—'
          ? data.phone
          : '+919800000000',
      email: data.email || undefined,
      city:
        data.city && data.city !== '—'
          ? data.city
          : undefined,
    })
    .then((saved) => {
      newCustomer.id = saved.id;
      broadcastUpdate('customer', newCustomer);
    })
    .catch((error) => {
      console.warn('Background customer DB save failed:', error);
    });

  broadcastUpdate('customer', newCustomer);

  return newCustomer;
}

export async function addLeadAsync(
  data: Partial<Lead> & { name: string }
): Promise<Lead> {
  try {
    const serviceCode = data.service?.toLowerCase().includes('gst')
      ? 'GST_REGISTRATION'
      : 'UDYAM_ASSISTANCE';

    const res = await crmApi.createLead({
      name: data.name,
      business_name:
        data.business && data.business !== '—'
          ? data.business
          : undefined,
      phone:
        data.phone && data.phone !== '—'
          ? data.phone
          : '+919800000000',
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
    console.error(
      'Failed to create lead in DB, falling back to local:',
      err
    );

    return addLead(data);
  }
}

export function addLead(
  data: Partial<Lead> & { name: string }
): Lead {
  const newLead: Lead = {
    id: createTemporaryId(),
    name: data.name,
    business: data.business || '',
    phone: data.phone || '',
    email: data.email || '',
    service: data.service || 'MSME/Udyam',
    source: data.source || 'Direct',
    status: data.status || 'new',
    assignedTo: data.assignedTo ?? currentUserId,
    lastContact: data.lastContact || new Date().toISOString(),
    nextFollowUp: data.nextFollowUp || '',
    updated: new Date().toISOString(),
    customerId: data.customerId,
  };

  leads.unshift(newLead);

  // Persist asynchronously to DB in background.
  const serviceCode = data.service?.toLowerCase().includes('gst')
    ? 'GST_REGISTRATION'
    : 'UDYAM_ASSISTANCE';

  crmApi
    .createLead({
      name: data.name,
      business_name:
        data.business && data.business !== '—'
          ? data.business
          : undefined,
      phone:
        data.phone && data.phone !== '—'
          ? data.phone
          : '+919800000000',
      email: data.email || undefined,
      service_code: serviceCode,
      source: data.source || 'Direct',
      status: data.status || 'new',
    })
    .then((saved) => {
      newLead.id = saved.id;
      broadcastUpdate('lead', newLead);
    })
    .catch((error) => {
      console.warn('Background lead DB save failed:', error);
    });

  addActivityEvent({
    actor: 'Staff',
    actorType: 'employee',
    action: 'Lead Created',
    detail: `Lead created for ${newLead.name} (${newLead.service})`,
  });

  broadcastUpdate('lead', newLead);

  return newLead;
}

export async function addApplicationAsync(
  data: Partial<Application> & { service: string }
): Promise<Application> {
  try {
    const serviceCode = data.service?.toLowerCase().includes('gst')
      ? 'GST_REGISTRATION'
      : 'UDYAM_ASSISTANCE';

    const customer = customers.find(
      (customer) => customer.id === data.customerId
    );

    const customerId =
      data.customerId !== undefined &&
      Number.isInteger(data.customerId) &&
      data.customerId > 0
        ? data.customerId
        : undefined;

    const res = await applicationsApi.createApplication({
      customer_id: customerId,
      customer_name: customer?.name || 'Direct Client',
      customer_phone: customer?.phone || '+919800000000',
      service_code: serviceCode,
      assigned_to_user_id: data.assignedTo ?? undefined,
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
    console.error(
      'Failed to create application in DB, falling back to local:',
      err
    );

    return addApplication(data);
  }
}

export function addApplication(
  data: Partial<Application> & { service: string }
): Application {
  const year = new Date().getFullYear();
  const randomRefNum = String(
    Math.floor(1000 + Math.random() * 9000)
  );

  const newApp: Application = {
    id: createTemporaryId(),
    ref: `TX-${year}-${randomRefNum}`,
    customerId: data.customerId ?? 0,
    service: data.service,
    stage: data.stage || 'draft',
    assignedTo: data.assignedTo ?? currentUserId,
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
    customerConfirmationStatus:
      data.customerConfirmationStatus || 'unopened',
    conversationId: data.conversationId,
    leadId: data.leadId,
  };

  const customer = customers.find(
    (item) => item.id === newApp.customerId
  );

  if (customer) {
    customer.appCount = (customer.appCount || 0) + 1;
    customer.lastActivity = new Date().toISOString();
  }

  applications.unshift(newApp);

  // Persist asynchronously to DB in background.
  const serviceCode = data.service?.toLowerCase().includes('gst')
    ? 'GST_REGISTRATION'
    : 'UDYAM_ASSISTANCE';

  const customerId =
    data.customerId !== undefined &&
    Number.isInteger(data.customerId) &&
    data.customerId > 0
      ? data.customerId
      : undefined;

  applicationsApi
    .createApplication({
      customer_id: customerId,
      customer_name: customer?.name || 'Direct Client',
      customer_phone: customer?.phone || '+919800000000',
      service_code: serviceCode,
      priority: data.priority || 'medium',
      stage: data.stage || 'draft',
      collection_method: data.collectionMethod || 'document_first',
      source_channel: data.sourceChannel || 'Direct',
    })
    .then((saved) => {
      newApp.id = saved.id;
      newApp.ref = saved.application_number;

      broadcastUpdate('application', newApp);
    })
    .catch((error) => {
      console.warn('Background application DB save failed:', error);
    });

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

export function addDocument(
  data: Partial<DocItem> & { name: string }
): DocItem {
  const newDoc: DocItem = {
    id: createTemporaryId(),
    appId: data.appId ?? 0,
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

export function addTask(
  data: Partial<Task> & { title: string }
): Task {
  const newTask: Task = {
    id: createTemporaryId(),
    title: data.title,
    appId: data.appId,
    customerId: data.customerId,
    leadId: data.leadId,
    assignee: data.assignee ?? currentUserId,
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
    id: createTemporaryId(),
    ref: `PAY-${new Date().getFullYear()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`,
    customerId: data.customerId ?? 0,
    appId: data.appId ?? 0,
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

export function addActivityEvent(
  data: Partial<ActivityEvent> & { action: string }
): ActivityEvent {
  const newEv: ActivityEvent = {
    id: createTemporaryId(),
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

export function addNotification(
  data: Partial<Notification> & { title: string }
): Notification {
  const newNotif: Notification = {
    id: createTemporaryId(),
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
      'taxla_customers',
      'taxla_leads',
      'taxla_applications',
      'taxla_documents',
      'taxla_extracted_fields',
      'taxla_validation_checks',
      'taxla_tasks',
      'taxla_activity_events',
      'taxla_workflow_runs',
      'taxla_payments',
      'taxla_approved_snapshots',
      'taxla_notifications',
      'taxla_conversations',
      'taxla_messages',
    ].forEach((key) => window.localStorage.removeItem(key));
  }

  broadcastUpdate('reset', null);
}
