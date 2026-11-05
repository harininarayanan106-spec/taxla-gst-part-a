// Fictional, consistent sample data for the TAXLA prototype.
// All records are interconnected so the prototype tells one coherent story.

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

export const employees: Employee[] = [
  { id: 'e1', name: 'Priya Sharma', email: 'priya@aincuru.in', role: 'Operations Lead', initials: 'PS', status: 'active', assignedApps: 14, openTasks: 5, overdueTasks: 1 },
  { id: 'e2', name: 'Rahul Verma', email: 'rahul@aincuru.in', role: 'Senior Associate', initials: 'RV', status: 'active', assignedApps: 9, openTasks: 3, overdueTasks: 0 },
  { id: 'e3', name: 'Ananya Iyer', email: 'ananya@aincuru.in', role: 'Review Officer', initials: 'AI', status: 'active', assignedApps: 6, openTasks: 4, overdueTasks: 2 },
  { id: 'e4', name: 'Karthik Nair', email: 'karthik@aincuru.in', role: 'Associate', initials: 'KN', status: 'active', assignedApps: 4, openTasks: 2, overdueTasks: 0 },
  { id: 'e5', name: 'Meera Joshi', email: 'meera@aincuru.in', role: 'Associate', initials: 'MJ', status: 'invited', assignedApps: 0, openTasks: 0, overdueTasks: 0 },
];

export const getEmployee = (id: string) => employees.find(e => e.id === id)!;
export const currentUserId = 'e1';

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

export const customers: Customer[] = [
  { id: 'c1', name: 'Suresh Patel', business: 'Patel Fabrications', phone: '+91 98250 14302', email: 'suresh@patelfab.in', city: 'Ahmedabad', status: 'active', assignedTo: 'e1', appCount: 2, lastActivity: '2026-10-28T10:30:00' },
  { id: 'c2', name: 'Lakshmi Reddy', business: 'Reddy Organic Foods', phone: '+91 99120 88741', email: 'lakshmi@reddyorganic.in', city: 'Hyderabad', status: 'active', assignedTo: 'e2', appCount: 1, lastActivity: '2026-10-27T16:00:00' },
  { id: 'c3', name: 'Arjun Mehta', business: 'Mehta Tech Solutions', phone: '+91 90040 55219', email: 'arjun@mehtatech.in', city: 'Pune', status: 'active', assignedTo: 'e1', appCount: 1, lastActivity: '2026-10-28T14:15:00' },
  { id: 'c4', name: 'Deepa Krishnan', business: 'Krishnan Handicrafts', phone: '+91 98401 22310', email: 'deepa@krishnanhc.in', city: 'Chennai', status: 'active', assignedTo: 'e3', appCount: 0, lastActivity: '2026-10-25T11:00:00' },
  { id: 'c5', name: 'Vikram Singh', business: 'Singh Logistics', phone: '+91 97790 34128', email: 'vikram@singhlogistics.in', city: 'Jaipur', status: 'active', assignedTo: 'e2', appCount: 1, lastActivity: '2026-10-26T09:45:00' },
  { id: 'c6', name: 'Fatima Sheikh', business: 'Sheikh Textiles', phone: '+91 98200 67143', email: 'fatima@sheikhtex.in', city: 'Mumbai', status: 'active', assignedTo: 'e4', appCount: 1, lastActivity: '2026-10-28T08:20:00' },
];

export const getCustomer = (id: string) => customers.find(c => c.id === id)!;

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

export const leads: Lead[] = [
  { id: 'l1', name: 'Rajesh Gupta', business: 'Gupta Traders', phone: '+91 98111 22334', email: 'rajesh@guptatraders.in', service: 'MSME/Udyam', source: 'WhatsApp', status: 'qualified', assignedTo: 'e1', lastContact: '2026-10-28T11:00:00', nextFollowUp: '2026-10-29T10:00:00', updated: '2026-10-28T11:00:00', customerId: 'c3' },
  { id: 'l2', name: 'Sneha Agarwal', business: 'Agarwal Sweets', phone: '+91 99710 44556', email: 'sneha@agarwalsweets.in', service: 'MSME/Udyam', source: 'Referral', status: 'contacted', assignedTo: 'e2', lastContact: '2026-10-27T15:30:00', nextFollowUp: '2026-10-29T12:00:00', updated: '2026-10-27T15:30:00' },
  { id: 'l3', name: 'Mahesh Yadav', business: 'Yadav Construction', phone: '+91 90090 11223', email: 'mahesh@yadavconst.in', service: 'GST Registration', source: 'Direct', status: 'new', assignedTo: 'e4', lastContact: '2026-10-28T09:00:00', nextFollowUp: '2026-10-30T10:00:00', updated: '2026-10-28T09:00:00' },
  { id: 'l4', name: 'Pooja Bhatt', business: 'Bhatt Florists', phone: '+91 98670 33445', email: 'pooja@bhattflorists.in', service: 'MSME/Udyam', source: 'WhatsApp', status: 'new', assignedTo: 'e1', lastContact: '2026-10-28T13:00:00', nextFollowUp: '2026-10-29T11:00:00', updated: '2026-10-28T13:00:00' },
  { id: 'l5', name: 'Suresh Patel', business: 'Patel Fabrications', phone: '+91 98250 14302', email: 'suresh@patelfab.in', service: 'MSME/Udyam', source: 'WhatsApp', status: 'converted', assignedTo: 'e1', lastContact: '2026-10-20T10:00:00', nextFollowUp: '', updated: '2026-10-20T10:00:00', customerId: 'c1' },
];

export const getLead = (id: string) => leads.find(l => l.id === id)!;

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

export const applications: Application[] = [
  { id: 'a1', ref: 'TX-2026-0142', customerId: 'c1', service: 'MSME/Udyam', stage: 'awaiting_review', assignedTo: 'e3', priority: 'high', paymentStatus: 'paid', updated: '2026-10-28T14:15:00', created: '2026-10-20T10:00:00', requirementsProgress: 100, documentsComplete: true, validationPassed: true, leadId: 'l5', collectionMethod: 'form_first', sourceChannel: 'Public Form', conversationId: 'cv3' },
  { id: 'a2', ref: 'TX-2026-0151', customerId: 'c2', service: 'MSME/Udyam', stage: 'documents_pending', assignedTo: 'e2', priority: 'medium', paymentStatus: 'pending', updated: '2026-10-28T09:30:00', created: '2026-10-24T11:00:00', requirementsProgress: 85, documentsComplete: false, validationPassed: false, collectionMethod: 'hybrid', sourceChannel: 'WhatsApp', conversationId: 'cv5' },
  { id: 'a3', ref: 'TX-2026-0155', customerId: 'c3', service: 'MSME/Udyam', stage: 'validation_required', assignedTo: 'e1', priority: 'high', paymentStatus: 'pending', updated: '2026-10-28T16:00:00', created: '2026-10-26T14:00:00', requirementsProgress: 88, documentsComplete: true, validationPassed: false, leadId: 'l1', collectionMethod: 'document_first', sourceChannel: 'WhatsApp', extractedFieldsCount: 14, reviewRequiredCount: 2, missingFieldsCount: 2, conflictCount: 1, customerConfirmationStatus: 'pending', conversationId: 'cv2' },
  { id: 'a4', ref: 'TX-2026-0158', customerId: 'c5', service: 'MSME/Udyam', stage: 'awaiting_customer', assignedTo: 'e2', priority: 'medium', paymentStatus: 'not_required', updated: '2026-10-27T11:00:00', created: '2026-10-22T09:00:00', requirementsProgress: 60, documentsComplete: false, validationPassed: false, collectionMethod: 'document_first', sourceChannel: 'WhatsApp' },
  { id: 'a5', ref: 'TX-2026-0160', customerId: 'c6', service: 'MSME/Udyam', stage: 'automation_running', assignedTo: 'e4', priority: 'high', paymentStatus: 'paid', updated: '2026-10-28T08:20:00', created: '2026-10-18T10:00:00', requirementsProgress: 100, documentsComplete: true, validationPassed: true, collectionMethod: 'form_first', sourceChannel: 'WhatsApp', conversationId: 'cv4' },
  { id: 'a6', ref: 'TX-2026-0161', customerId: 'c1', service: 'MSME/Udyam', stage: 'outcome_verification', assignedTo: 'e4', priority: 'high', paymentStatus: 'paid', updated: '2026-10-28T07:00:00', created: '2026-10-15T10:00:00', requirementsProgress: 100, documentsComplete: true, validationPassed: true, collectionMethod: 'hybrid', sourceChannel: 'Direct' },
  { id: 'a7', ref: 'TX-2026-0163', customerId: 'c3', service: 'MSME/Udyam', stage: 'completed', assignedTo: 'e1', priority: 'low', paymentStatus: 'paid', updated: '2026-10-22T15:00:00', created: '2026-10-10T10:00:00', requirementsProgress: 100, documentsComplete: true, validationPassed: true, collectionMethod: 'document_first', sourceChannel: 'WhatsApp' },
  { id: 'a8', ref: 'TX-2026-0165', customerId: 'c5', service: 'MSME/Udyam', stage: 'failed', assignedTo: 'e2', priority: 'high', paymentStatus: 'paid', updated: '2026-10-27T18:00:00', created: '2026-10-19T10:00:00', requirementsProgress: 100, documentsComplete: true, validationPassed: true, collectionMethod: 'form_first', sourceChannel: 'Public Form' },
];

export const getApplication = (id: string) => applications.find(a => a.id === id)!;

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

export const conversations: Conversation[] = [
  {
    id: 'cv1',
    name: 'Pooja Bhatt',
    phone: '+91 98670 33445',
    preview: 'What documents do I need for Udyam?',
    time: '14:32',
    unread: true,
    status: 'New enquiry',
    assignedTo: 'e1',
    leadId: 'l4',
    applicationId: 'a3',
    collectionMethod: 'Document-First',
    collectionStatus: 'Documents Processing',
    attachments: [
      { id: 'att-1', name: 'Aadhaar_Card_Pooja.pdf', type: 'PDF', size: '1.2 MB', category: 'Identity Proof', status: 'extracted', time: '14:35' },
      { id: 'att-2', name: 'PAN_Card.pdf', type: 'PDF', size: '780 KB', category: 'PAN Card', status: 'needs_review', time: '14:36' },
    ],
  },
  {
    id: 'cv2',
    name: 'Rajesh Gupta',
    phone: '+91 98111 22334',
    preview: 'I have uploaded the Aadhaar card and PAN',
    time: '13:45',
    unread: false,
    status: 'In progress',
    assignedTo: 'e1',
    customerId: 'c3',
    leadId: 'l1',
    applicationId: 'a3',
    collectionMethod: 'Document-First',
    collectionStatus: 'Information Review Required',
    attachments: [
      { id: 'att-3', name: 'MehtaTech_Aadhaar_Card.pdf', type: 'PDF', size: '1.4 MB', category: 'Identity Proof (Aadhaar)', status: 'extracted', time: '14:15' },
      { id: 'att-4', name: 'PAN_Card_Enterprise.pdf', type: 'PDF', size: '820 KB', category: 'PAN Card', status: 'needs_review', time: '14:18' },
      { id: 'att-5', name: 'HDFC_Bank_Cancelled_Cheque.pdf', type: 'PDF', size: '2.1 MB', category: 'Bank Proof', status: 'needs_review', time: '14:22' },
      { id: 'att-6', name: 'Electricity_Bill_Factory.pdf', type: 'PDF', size: '3.4 MB', category: 'Address Proof', status: 'extracted', time: '14:26' },
    ],
  },
  {
    id: 'cv3',
    name: 'Suresh Patel',
    phone: '+91 98250 14302',
    preview: 'Thank you for the update',
    time: '11:20',
    unread: false,
    status: 'Existing customer',
    assignedTo: 'e1',
    customerId: 'c1',
    applicationId: 'a1',
    collectionMethod: 'Form-First',
    collectionStatus: 'Requirements Complete',
  },
  {
    id: 'cv4',
    name: 'Fatima Sheikh',
    phone: '+91 98200 67143',
    preview: 'When will the certificate be ready?',
    time: '10:05',
    unread: true,
    status: 'Follow-up',
    assignedTo: 'e4',
    customerId: 'c6',
    applicationId: 'a5',
    collectionMethod: 'Form-First',
    collectionStatus: 'Requirements Complete',
  },
  {
    id: 'cv5',
    name: 'Lakshmi Reddy',
    phone: '+91 99120 88741',
    preview: 'Can you share the payment link?',
    time: 'Yesterday',
    unread: false,
    status: 'Payment pending',
    assignedTo: 'e2',
    customerId: 'c2',
    applicationId: 'a2',
    collectionMethod: 'Document-First',
    collectionStatus: 'Documents Received',
  },
  {
    id: 'cv6',
    name: 'Unknown contact',
    phone: '+91 90000 12345',
    preview: 'Hi, I want to register my business',
    time: 'Yesterday',
    unread: true,
    status: 'Unassigned',
    assignedTo: '',
    collectionStatus: 'Form Not Opened',
  },
];

export const getConversation = (id: string) => conversations.find(c => c.id === id)!;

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

export const messages: Message[] = [
  // Conversation 1 - Pooja Bhatt (Qualification Flow)
  { id: 'm1', conversationId: 'cv1', direction: 'in', senderType: 'customer', text: 'Hi, I heard about your business registration service', time: '14:30' },
  {
    id: 'm2',
    conversationId: 'cv1',
    direction: 'out',
    senderType: 'bot',
    text: `*Welcome to AINCURU Statutory Services!* 🇮🇳\nWe assist businesses with certified MSME/Udyam certificates, GST, and statutory licenses.\n\nPlease select the service you wish to apply for:`,
    time: '14:31',
    status: 'delivered',
    interactiveOptions: [
      { label: '1. MSME / Udyam Registration', value: 'udyam', selected: true },
      { label: '2. GST Registration (Planned)', value: 'gst' },
      { label: '3. Company Incorporation (Planned)', value: 'incorporation' },
    ],
  },
  { id: 'm3', conversationId: 'cv1', direction: 'in', senderType: 'customer', text: '1. MSME / Udyam Registration', time: '14:31' },
  {
    id: 'm4',
    conversationId: 'cv1',
    direction: 'out',
    senderType: 'bot',
    text: `Great choice! To ensure fast clearance, please answer 3 quick qualification questions:\n\n*Question 1 of 3:*\nDo you have an active Aadhaar card linked with your mobile number for OTP verification?`,
    time: '14:32',
    status: 'read',
    interactiveOptions: [
      { label: '✅ Yes, mobile is linked with Aadhaar', value: 'yes', selected: true },
      { label: '❌ No, not linked yet', value: 'no' },
    ],
  },
  { id: 'm5', conversationId: 'cv1', direction: 'in', senderType: 'customer', text: 'Yes, mobile is linked with Aadhaar', time: '14:32' },
  {
    id: 'm6',
    conversationId: 'cv1',
    direction: 'out',
    senderType: 'bot',
    text: `*Question 2 of 3:*\nDo you have an active Permanent Account Number (PAN) in your name or enterprise name?`,
    time: '14:33',
    status: 'read',
    interactiveOptions: [
      { label: '✅ Yes, I have an active PAN', value: 'yes', selected: true },
      { label: '❌ No, PAN is not ready', value: 'no' },
    ],
  },
  { id: 'm7', conversationId: 'cv1', direction: 'in', senderType: 'customer', text: 'Yes, I have an active PAN', time: '14:33' },
  {
    id: 'm8',
    conversationId: 'cv1',
    direction: 'out',
    senderType: 'bot',
    text: `*Question 3 of 3:*\nWhat is the primary activity of your business?`,
    time: '14:34',
    status: 'read',
    interactiveOptions: [
      { label: 'Manufacturing / Production', value: 'mfg' },
      { label: 'Services / Professional / IT', value: 'services', selected: true },
      { label: 'Trading / Retail / Wholesale', value: 'trading' },
    ],
  },
  { id: 'm9', conversationId: 'cv1', direction: 'in', senderType: 'customer', text: 'Services / Professional / IT', time: '14:34' },
  {
    id: 'm10',
    conversationId: 'cv1',
    direction: 'system',
    senderType: 'system',
    text: '⚡ Automation Event: Service qualification completed. Lead created (L-004), Application created (TX-2026-0155), assigned to Priya Sharma (Operations Lead).',
    time: '14:34',
  },
  {
    id: 'm11',
    conversationId: 'cv1',
    direction: 'out',
    senderType: 'bot',
    text: `🎉 *Application Initiated Successfully!*\n\nApplication Reference: *TX-2026-0155*\nAssigned Operations Officer: *Priya Sharma*\n\nYou can complete the statutory requirement form using this secure link:\nhttps://taxla.aincuru.in/public/requirements/tok-pooja-88\n\n👉 *Prefer WhatsApp?* You do NOT need to fill out the form! Simply send your documents right here on WhatsApp (Aadhaar, PAN, Bank Statement/Cheque, Electricity Bill). Our AI document intelligence will extract the information and prepare your application for review.`,
    time: '14:35',
    status: 'read',
    isFormLink: true,
    linkUrl: '/public/requirements/tok-pooja-88',
  },
  {
    id: 'm12',
    conversationId: 'cv1',
    direction: 'in',
    senderType: 'customer',
    text: 'Sending Aadhaar and PAN now!',
    time: '14:35',
    attachment: { name: 'Aadhaar_Card_Pooja.pdf', type: 'PDF', size: '1.2 MB', category: 'Identity Proof', status: 'extracted' },
  },
  {
    id: 'm13',
    conversationId: 'cv1',
    direction: 'in',
    senderType: 'customer',
    text: 'Here is the PAN card scan',
    time: '14:36',
    attachment: { name: 'PAN_Card.pdf', type: 'PDF', size: '780 KB', category: 'PAN Card', status: 'needs_review' },
  },
  {
    id: 'm14',
    conversationId: 'cv1',
    direction: 'out',
    senderType: 'bot',
    text: `✅ *Documents Received & Processing*\nWe received your 2 files. Classification and OCR extraction are underway. 4 fields have been pre-filled into your application.`,
    time: '14:37',
    status: 'delivered',
  },

  // Conversation 2 - Rajesh Gupta / Arjun Mehta
  { id: 'm21', conversationId: 'cv2', direction: 'in', senderType: 'customer', text: 'Hello, I received the link but sending files on WhatsApp instead.', time: '14:12' },
  {
    id: 'm22',
    conversationId: 'cv2',
    direction: 'out',
    senderType: 'employee',
    senderName: 'Priya Sharma',
    text: 'Hello Rajesh! That is completely fine. Please share your Aadhaar, enterprise PAN, electricity bill and cancelled cheque here. We will extract all details automatically.',
    time: '14:13',
    status: 'read',
  },
  {
    id: 'm23',
    conversationId: 'cv2',
    direction: 'in',
    senderType: 'customer',
    text: 'Aadhaar Card uploaded',
    time: '14:15',
    attachment: { name: 'MehtaTech_Aadhaar_Card.pdf', type: 'PDF', size: '1.4 MB', category: 'Identity Proof (Aadhaar)', status: 'extracted' },
  },
  {
    id: 'm24',
    conversationId: 'cv2',
    direction: 'in',
    senderType: 'customer',
    text: 'Enterprise PAN Card',
    time: '14:18',
    attachment: { name: 'PAN_Card_Enterprise.pdf', type: 'PDF', size: '820 KB', category: 'PAN Card', status: 'needs_review' },
  },
  {
    id: 'm25',
    conversationId: 'cv2',
    direction: 'in',
    senderType: 'customer',
    text: 'Cancelled cheque for our current account',
    time: '14:22',
    attachment: { name: 'HDFC_Bank_Cancelled_Cheque.pdf', type: 'PDF', size: '2.1 MB', category: 'Bank Proof', status: 'needs_review' },
  },
  {
    id: 'm26',
    conversationId: 'cv2',
    direction: 'in',
    senderType: 'customer',
    text: 'Factory electricity bill for Hinjewadi plant',
    time: '14:26',
    attachment: { name: 'Electricity_Bill_Factory.pdf', type: 'PDF', size: '3.4 MB', category: 'Address Proof', status: 'extracted' },
  },
  {
    id: 'm27',
    conversationId: 'cv2',
    direction: 'system',
    senderType: 'system',
    text: '📄 OCR Complete: 4 documents processed. 14 fields populated into Requirement Form. 2 fields require employee review. 1 bank account discrepancy detected.',
    time: '14:27',
  },
  {
    id: 'm28',
    conversationId: 'cv2',
    direction: 'system',
    senderType: 'note',
    senderName: 'Priya Sharma (Internal Note)',
    text: 'Checked electricity bill: matches Hinjewadi Phase 1. Bank account number has slight MICR ambiguity (ending in 83 vs prior profile 88). Need manual review before validation.',
    time: '14:30',
  },
];

export type DocItem = {
  id: string;
  appId: string;
  name: string;
  category: string;
  status: 'requested' | 'uploaded' | 'processing' | 'extracted' | 'needs_review' | 'accepted' | 'rejected' | 'replacement_required';
  uploaded: string;
  type: string;
};

export const documents: DocItem[] = [
  { id: 'd1', appId: 'a1', name: 'Aadhaar_Card.pdf', category: 'Identity Proof', status: 'accepted', uploaded: '2026-10-25T10:00:00', type: 'PDF' },
  { id: 'd2', appId: 'a1', name: 'PAN_Card.pdf', category: 'PAN Card', status: 'accepted', uploaded: '2026-10-25T10:05:00', type: 'PDF' },
  { id: 'd3', appId: 'a1', name: 'Bank_Statement.pdf', category: 'Bank Proof', status: 'needs_review', uploaded: '2026-10-26T09:00:00', type: 'PDF' },
  { id: 'd4', appId: 'a1', name: 'Electricity_Bill.pdf', category: 'Address Proof', status: 'extracted', uploaded: '2026-10-26T09:10:00', type: 'PDF' },
  { id: 'd5', appId: 'a2', name: 'Aadhaar_scan.jpg', category: 'Identity Proof', status: 'processing', uploaded: '2026-10-27T14:00:00', type: 'JPG' },
  { id: 'd6', appId: 'a2', name: '', category: 'PAN Card', status: 'requested', uploaded: '', type: '' },
  { id: 'd7', appId: 'a3', name: 'GST_Registration.pdf', category: 'GST Certificate', status: 'rejected', uploaded: '2026-10-27T11:00:00', type: 'PDF' },
  { id: 'd8', appId: 'a3', name: 'Partnership_Deed.pdf', category: 'Business Proof', status: 'uploaded', uploaded: '2026-10-28T10:00:00', type: 'PDF' },
];

export const getDocumentsByApp = (appId: string) => documents.filter(d => d.appId === appId);

export type ExtractedField = {
  id: string;
  docId: string;
  field: string;
  value: string;
  source: string;
  status: 'proposed' | 'needs_review' | 'confirmed' | 'corrected' | 'conflict';
  confidence: number;
};

export const extractedFields: ExtractedField[] = [
  { id: 'f1', docId: 'd1', field: 'Full Name', value: 'Suresh Kumar Patel', source: 'Aadhaar_Card.pdf · Page 1', status: 'confirmed', confidence: 0.98 },
  { id: 'f2', docId: 'd1', field: 'Aadhaar Number', value: 'XXXX-XXXX-7842', source: 'Aadhaar_Card.pdf · Page 1', status: 'confirmed', confidence: 0.99 },
  { id: 'f3', docId: 'd2', field: 'PAN Number', value: 'ABCPP1234K', source: 'PAN_Card.pdf · Page 1', status: 'needs_review', confidence: 0.85 },
  { id: 'f4', docId: 'd4', field: 'Address', value: '42, Satellite Road, Ahmedabad, Gujarat 380015', source: 'Electricity_Bill.pdf · Page 1', status: 'proposed', confidence: 0.72 },
  { id: 'f5', docId: 'd3', field: 'Bank Account No.', value: '30294857120', source: 'Bank_Statement.pdf · Page 1', status: 'conflict', confidence: 0.65 },
  { id: 'f6', docId: 'd3', field: 'IFSC Code', value: 'SBIN0001432', source: 'Bank_Statement.pdf · Page 1', status: 'proposed', confidence: 0.90 },
];

export const getExtractedFieldsByDoc = (docId: string) => extractedFields.filter(f => f.docId === docId);

export type ValidationCheck = {
  id: string;
  appId: string;
  category: string;
  name: string;
  description: string;
  result: 'passed' | 'warning' | 'failed' | 'not_run';
  relatedField?: string;
};

export const validationChecks: ValidationCheck[] = [
  { id: 'v1', appId: 'a3', category: 'Identity & Consistency', name: 'Name consistency across documents', description: 'Aadhaar, PAN and bank statement names must match.', result: 'warning', relatedField: 'Full Name' },
  { id: 'v2', appId: 'a3', category: 'Identity & Consistency', name: 'PAN format check', description: 'PAN number must be 10 alphanumeric characters.', result: 'passed', relatedField: 'PAN Number' },
  { id: 'v3', appId: 'a3', category: 'Required Fields', name: 'All mandatory fields present', description: 'Business name, activity, and bank details required.', result: 'failed', relatedField: 'Bank Account No.' },
  { id: 'v4', appId: 'a3', category: 'Document Evidence', name: 'Address proof valid', description: 'Utility bill must be less than 3 months old.', result: 'passed', relatedField: 'Address' },
  { id: 'v5', appId: 'a3', category: 'Service-Specific Rules', name: 'Plant & machinery declaration', description: 'Investment in plant and machinery within MSME limits.', result: 'not_run' },
  { id: 'v6', appId: 'a3', category: 'Declarations', name: 'Self-declaration accepted', description: 'Applicant must confirm the declaration checkbox.', result: 'not_run' },
];

export const getValidationChecks = (appId: string) => validationChecks.filter(v => v.appId === appId);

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

export const tasks: Task[] = [
  { id: 't1', title: 'Review Aadhaar document for TX-2026-0142', appId: 'a1', assignee: 'e3', priority: 'high', due: '2026-10-29T12:00:00', status: 'in_progress', updated: '2026-10-28T14:00:00' },
  { id: 't2', title: 'Call Rajesh Gupta for missing PAN', appId: 'a3', leadId: 'l1', customerId: 'c3', assignee: 'e1', priority: 'high', due: '2026-10-29T10:00:00', status: 'open', updated: '2026-10-28T13:00:00' },
  { id: 't3', title: 'Send payment link to Lakshmi Reddy', appId: 'a2', customerId: 'c2', assignee: 'e2', priority: 'medium', due: '2026-10-28T17:00:00', status: 'overdue', updated: '2026-10-27T16:00:00' },
  { id: 't4', title: 'Verify outcome for TX-2026-0161', appId: 'a6', assignee: 'e4', priority: 'high', due: '2026-10-29T09:00:00', status: 'open', updated: '2026-10-28T07:00:00' },
  { id: 't5', title: 'Resolve workflow failure TX-2026-0165', appId: 'a8', assignee: 'e2', priority: 'high', due: '2026-10-29T11:00:00', status: 'open', updated: '2026-10-27T18:00:00' },
  { id: 't6', title: 'Follow up with Pooja Bhatt', leadId: 'l4', assignee: 'e1', priority: 'medium', due: '2026-10-29T11:00:00', status: 'open', updated: '2026-10-28T13:00:00' },
];

export const getTasksByAssignee = (empId: string) => tasks.filter(t => t.assignee === empId);

export type ActivityEvent = {
  id: string;
  appId?: string;
  actor: string;
  actorType: 'employee' | 'system' | 'customer';
  action: string;
  detail: string;
  time: string;
};

export const activityEvents: ActivityEvent[] = [
  { id: 'ev1', appId: 'a1', actor: 'Ananya Iyer', actorType: 'employee', action: 'Document accepted', detail: 'Aadhaar_Card.pdf marked as accepted', time: '2026-10-28T14:15:00' },
  { id: 'ev2', appId: 'a1', actor: 'System', actorType: 'system', action: 'Validation passed', detail: 'Identity consistency check completed', time: '2026-10-28T13:00:00' },
  { id: 'ev3', appId: 'a1', actor: 'Suresh Patel', actorType: 'customer', action: 'Document uploaded', detail: 'PAN_Card.pdf uploaded via customer link', time: '2026-10-25T10:05:00' },
  { id: 'ev4', appId: 'a1', actor: 'Priya Sharma', actorType: 'employee', action: 'Application created', detail: 'Application created from lead L-005', time: '2026-10-20T10:00:00' },
  { id: 'ev5', appId: 'a3', actor: 'System', actorType: 'system', action: 'Validation failed', detail: 'Bank Account No. has conflicting values across documents', time: '2026-10-28T16:00:00' },
  { id: 'ev6', appId: 'a5', actor: 'System', actorType: 'system', action: 'Workflow started', detail: 'Udyam registration automation run initiated', time: '2026-10-28T08:20:00' },
  { id: 'ev7', appId: 'a6', actor: 'System', actorType: 'system', action: 'Outcome uncertain', detail: 'Portal submission acknowledged but verification pending', time: '2026-10-28T07:00:00' },
];

export const getActivityByApp = (appId: string) => activityEvents.filter(e => e.appId === appId);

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

export const workflowRuns: WorkflowRun[] = [
  { id: 'w1', ref: 'WR-2026-0089', appId: 'a5', service: 'MSME/Udyam', version: 'v2.1', step: 'Submit to Udyam Portal', status: 'running', started: '2026-10-28T08:20:00', lastProgress: '2026-10-28T08:35:00', retryCount: 0 },
  { id: 'w2', ref: 'WR-2026-0087', appId: 'a6', service: 'MSME/Udyam', version: 'v2.1', step: 'Verify Outcome', status: 'outcome_unknown', started: '2026-10-28T07:00:00', lastProgress: '2026-10-28T07:30:00', retryCount: 0 },
  { id: 'w3', ref: 'WR-2026-0085', appId: 'a1', service: 'MSME/Udyam', version: 'v2.0', step: 'Approved Snapshot created', status: 'completed', started: '2026-10-27T10:00:00', lastProgress: '2026-10-27T12:00:00', retryCount: 0 },
  { id: 'w4', ref: 'WR-2026-0083', appId: 'a8', service: 'MSME/Udyam', version: 'v2.1', step: 'Portal Authentication', status: 'failed', started: '2026-10-27T16:00:00', lastProgress: '2026-10-27T18:00:00', retryCount: 1, checkpoint: 'CAPTCHA required' },
];

export const getWorkflowRun = (id: string) => workflowRuns.find(w => w.id === id)!;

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

export const payments: Payment[] = [
  { id: 'p1', ref: 'PAY-2026-0042', customerId: 'c1', appId: 'a1', amount: 2500, currency: 'INR', method: 'UPI', status: 'paid', date: '2026-10-25T11:00:00', providerRef: 'UPI/8841203942' },
  { id: 'p2', ref: 'PAY-2026-0045', customerId: 'c2', appId: 'a2', amount: 2500, currency: 'INR', method: 'Razorpay', status: 'pending', date: '2026-10-27T15:00:00' },
  { id: 'p3', ref: 'PAY-2026-0048', customerId: 'c6', appId: 'a5', amount: 2500, currency: 'INR', method: 'Bank Transfer', status: 'paid', date: '2026-10-23T10:00:00', providerRef: 'BNK/7712093' },
  { id: 'p4', ref: 'PAY-2026-0050', customerId: 'c5', appId: 'a8', amount: 2500, currency: 'INR', method: 'UPI', status: 'reconciliation_required', date: '2026-10-26T14:00:00', providerRef: 'UPI/8830912' },
  { id: 'p5', ref: 'PAY-2026-0051', customerId: 'c3', appId: 'a3', amount: 2500, currency: 'INR', method: 'Razorpay', status: 'initiated', date: '2026-10-28T15:00:00' },
];

export const getPayment = (id: string) => payments.find(p => p.id === id)!;

export type ApprovedSnapshot = {
  id: string;
  appId: string;
  version: string;
  approver: string;
  approvedAt: string;
  dataVersion: string;
};

export const approvedSnapshots: ApprovedSnapshot[] = [
  { id: 's1', appId: 'a1', version: 'v3', approver: 'Ananya Iyer', approvedAt: '2026-10-27T12:00:00', dataVersion: 'rev-14' },
  { id: 's2', appId: 'a1', version: 'v2', approver: 'Ananya Iyer', approvedAt: '2026-10-26T15:00:00', dataVersion: 'rev-11' },
  { id: 's3', appId: 'a1', version: 'v1', approver: 'Ananya Iyer', approvedAt: '2026-10-25T10:00:00', dataVersion: 'rev-8' },
];

export const getSnapshotsByApp = (appId: string) => approvedSnapshots.filter(s => s.appId === appId);

export type Notification = {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  category: string;
};

export const notifications: Notification[] = [
  { id: 'n1', title: 'Review required', description: 'Application TX-2026-0142 is awaiting your review', time: '14 min ago', read: false, category: 'review' },
  { id: 'n2', title: 'Workflow checkpoint', description: 'CAPTCHA checkpoint on TX-2026-0165 needs human action', time: '1 hr ago', read: false, category: 'workflow' },
  { id: 'n3', title: 'Payment received', description: '₹2,500 payment confirmed for TX-2026-0160', time: '3 hr ago', read: true, category: 'payment' },
  { id: 'n4', title: 'New WhatsApp enquiry', description: 'Pooja Bhatt sent a new message', time: '5 hr ago', read: true, category: 'message' },
];

// Udyam wizard steps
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

export type ServiceDef = {
  code: string;
  name: string;
  description: string;
  status: 'enabled' | 'planned' | 'not_configured';
  capabilities: string[];
};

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

export const getService = (code: string) => services.find(s => s.code === code)!;
