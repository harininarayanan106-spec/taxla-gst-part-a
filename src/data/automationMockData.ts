// Rich, interconnected mock data for TAXLA's WhatsApp-to-CRM-to-Document-Intelligence workflow.
// Fully aligns with AINCURU enterprise statutory operations.

export type ServiceMenuOption = {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  status: 'available' | 'planned' | 'disabled';
  displayOrder: number;
  triggerKeywords: string[];
  qualificationFlowId: string;
};

export const serviceMenuOptions: ServiceMenuOption[] = [
  {
    id: 'sm1',
    code: 'udyam',
    title: '1. MSME / Udyam Registration',
    subtitle: 'Zero paperwork MSME certificate for micro, small & medium enterprises',
    status: 'available',
    displayOrder: 1,
    triggerKeywords: ['udyam', 'msme', 'ssi', 'registration', '1'],
    qualificationFlowId: 'qf-udyam',
  },
  {
    id: 'sm2',
    code: 'gst',
    title: '2. GST Registration',
    subtitle: 'New GSTIN registration & composition scheme onboarding',
    status: 'planned',
    displayOrder: 2,
    triggerKeywords: ['gst', 'gstin', 'tax', '2'],
    qualificationFlowId: 'qf-gst',
  },
  {
    id: 'sm3',
    code: 'incorporation',
    title: '3. Company Incorporation (Pvt Ltd / LLP)',
    subtitle: 'MCA name approval, SPICe+ filing & DIN generation',
    status: 'planned',
    displayOrder: 3,
    triggerKeywords: ['pvt ltd', 'llp', 'incorporation', 'mca', '3'],
    qualificationFlowId: 'qf-incorporation',
  },
];

export type QualificationQuestion = {
  id: string;
  serviceCode: string;
  stepNumber: number;
  questionText: string;
  helpText?: string;
  type: 'single_choice' | 'yes_no' | 'text' | 'number' | 'multiple_choice';
  required: boolean;
  options?: { label: string; value: string; nextQuestionId?: string; isDisqualifying?: boolean }[];
  validationRegex?: string;
  disqualificationMessage?: string;
};

export const udyamQuestions: QualificationQuestion[] = [
  {
    id: 'q1',
    serviceCode: 'udyam',
    stepNumber: 1,
    questionText: 'Do you have an active Aadhaar card linked with your mobile number for OTP verification?',
    helpText: 'Aadhaar OTP is mandatory per Ministry of MSME guidelines.',
    type: 'yes_no',
    required: true,
    options: [
      { label: 'Yes, mobile is linked with Aadhaar', value: 'yes', nextQuestionId: 'q2' },
      { label: 'No, mobile not linked', value: 'no', isDisqualifying: true },
    ],
    disqualificationMessage: 'Udyam portal requires active Aadhaar OTP verification. Please link your mobile with Aadhaar at nearest Aadhaar Seva Kendra, or our team can assist you with an offline biometric appointment.',
  },
  {
    id: 'q2',
    serviceCode: 'udyam',
    stepNumber: 2,
    questionText: 'Do you have a Permanent Account Number (PAN) in your name or business name?',
    helpText: 'Proprietors can use personal PAN. Partnership/LLP/Company requires firm PAN.',
    type: 'yes_no',
    required: true,
    options: [
      { label: 'Yes, I have an active PAN', value: 'yes', nextQuestionId: 'q3' },
      { label: 'No, PAN is not available yet', value: 'no', isDisqualifying: true },
    ],
    disqualificationMessage: 'PAN is legally mandatory for Udyam registration since April 2021. Would you like our team to first assist you with Instant PAN application?',
  },
  {
    id: 'q3',
    serviceCode: 'udyam',
    stepNumber: 3,
    questionText: 'What is the primary activity of your enterprise?',
    helpText: 'Select the primary sector your business operates in.',
    type: 'single_choice',
    required: true,
    options: [
      { label: 'Manufacturing / Production', value: 'manufacturing', nextQuestionId: 'q4' },
      { label: 'Services / IT / Professional', value: 'services', nextQuestionId: 'q4' },
      { label: 'Trading / Retail / Wholesale', value: 'trading', nextQuestionId: 'q4' },
    ],
  },
  {
    id: 'q4',
    serviceCode: 'udyam',
    stepNumber: 4,
    questionText: 'What is your enterprise legal constitution?',
    type: 'single_choice',
    required: true,
    options: [
      { label: 'Proprietorship', value: 'proprietorship' },
      { label: 'Partnership Firm', value: 'partnership' },
      { label: 'Private Limited Company', value: 'private_limited' },
      { label: 'LLP / Other', value: 'llp' },
    ],
  },
];

export type AutoCreationRuleConfig = {
  customerMatching: {
    matchByPhone: boolean;
    matchByEmail: boolean;
    matchByPan: boolean;
    duplicateThreshold: 'exact' | 'fuzzy_phone' | 'high_confidence';
  };
  leadCreation: {
    sourceDefault: string;
    autoTagService: boolean;
    initialStatus: 'qualified' | 'new';
  };
  applicationCreation: {
    autoCreateOnQualify: boolean;
    defaultPriority: 'medium' | 'high';
    linkAllRecords: boolean;
  };
  employeeAssignment: {
    strategy: 'workload_balanced' | 'service_specialist' | 'round_robin' | 'manual';
    fallbackEmployeeId: string;
  };
  formDelivery: {
    sendImmediately: boolean;
    messageTemplate: string;
    includeDocumentFirstPrompt: boolean;
  };
};

export const defaultAutoCreationConfig: AutoCreationRuleConfig = {
  customerMatching: {
    matchByPhone: true,
    matchByEmail: true,
    matchByPan: true,
    duplicateThreshold: 'exact',
  },
  leadCreation: {
    sourceDefault: 'WhatsApp',
    autoTagService: true,
    initialStatus: 'qualified',
  },
  applicationCreation: {
    autoCreateOnQualify: true,
    defaultPriority: 'high',
    linkAllRecords: true,
  },
  employeeAssignment: {
    strategy: 'workload_balanced',
    fallbackEmployeeId: 'e1',
  },
  formDelivery: {
    sendImmediately: true,
    messageTemplate: `Welcome to AINCURU! Your application reference is *{{app_ref}}*. Assigned Operations Officer: *{{officer_name}}*.

You can complete your statutory requirement form using this link:
{{form_link}}

👉 *Prefer WhatsApp?* Simply send your required documents directly here (Aadhaar, PAN, Bank Statement/Cheque, Electricity Bill). Our AI document intelligence will extract all information and prepare your application for verification.`,
    includeDocumentFirstPrompt: true,
  },
};

export type QueueDocument = {
  id: string;
  appId: string;
  appRef: string;
  customerName: string;
  customerId: string;
  filename: string;
  fileSize: string;
  sourceChannel: 'WhatsApp' | 'Public Form' | 'Employee Upload';
  detectedCategory: string;
  confidenceScore: number;
  receivedDate: string;
  processingStage: 'classification' | 'ocr' | 'extraction' | 'completed' | 'failed';
  extractionStatus: 'extracted' | 'needs_review' | 'low_confidence' | 'failed' | 'conflict';
  reviewStatus: 'unreviewed' | 'confirmed' | 'corrected' | 'rejected' | 'conflict';
  assignedEmployeeId: string;
  pageCount: number;
  extractedFieldsCount: number;
  reviewFieldsCount: number;
  previewUrl?: string;
  notes?: string;
};

export const processingQueueDocuments: QueueDocument[] = [
  {
    id: 'qd-1',
    appId: 'a3',
    appRef: 'TX-2026-0155',
    customerName: 'Arjun Mehta',
    customerId: 'c3',
    filename: 'MehtaTech_Aadhaar_Card.pdf',
    fileSize: '1.4 MB',
    sourceChannel: 'WhatsApp',
    detectedCategory: 'Identity Proof (Aadhaar)',
    confidenceScore: 0.98,
    receivedDate: '2026-10-28 14:15',
    processingStage: 'completed',
    extractionStatus: 'extracted',
    reviewStatus: 'confirmed',
    assignedEmployeeId: 'e1',
    pageCount: 2,
    extractedFieldsCount: 5,
    reviewFieldsCount: 0,
  },
  {
    id: 'qd-2',
    appId: 'a3',
    appRef: 'TX-2026-0155',
    customerName: 'Arjun Mehta',
    customerId: 'c3',
    filename: 'PAN_Card_Enterprise.pdf',
    fileSize: '820 KB',
    sourceChannel: 'WhatsApp',
    detectedCategory: 'PAN Card',
    confidenceScore: 0.95,
    receivedDate: '2026-10-28 14:18',
    processingStage: 'completed',
    extractionStatus: 'needs_review',
    reviewStatus: 'unreviewed',
    assignedEmployeeId: 'e1',
    pageCount: 1,
    extractedFieldsCount: 4,
    reviewFieldsCount: 1,
  },
  {
    id: 'qd-3',
    appId: 'a3',
    appRef: 'TX-2026-0155',
    customerName: 'Arjun Mehta',
    customerId: 'c3',
    filename: 'HDFC_Bank_Cancelled_Cheque.pdf',
    fileSize: '2.1 MB',
    sourceChannel: 'WhatsApp',
    detectedCategory: 'Bank Proof (Cancelled Cheque)',
    confidenceScore: 0.88,
    receivedDate: '2026-10-28 14:22',
    processingStage: 'completed',
    extractionStatus: 'conflict',
    reviewStatus: 'conflict',
    assignedEmployeeId: 'e1',
    pageCount: 1,
    extractedFieldsCount: 4,
    reviewFieldsCount: 2,
  },
  {
    id: 'qd-4',
    appId: 'a3',
    appRef: 'TX-2026-0155',
    customerName: 'Arjun Mehta',
    customerId: 'c3',
    filename: 'Electricity_Bill_Factory.pdf',
    fileSize: '3.4 MB',
    sourceChannel: 'WhatsApp',
    detectedCategory: 'Address Proof (Utility Bill)',
    confidenceScore: 0.92,
    receivedDate: '2026-10-28 14:26',
    processingStage: 'completed',
    extractionStatus: 'extracted',
    reviewStatus: 'confirmed',
    assignedEmployeeId: 'e1',
    pageCount: 2,
    extractedFieldsCount: 3,
    reviewFieldsCount: 0,
  },
  {
    id: 'qd-5',
    appId: 'a2',
    appRef: 'TX-2026-0151',
    customerName: 'Lakshmi Reddy',
    customerId: 'c2',
    filename: 'Reddy_Organics_FSSAI.pdf',
    fileSize: '1.9 MB',
    sourceChannel: 'WhatsApp',
    detectedCategory: 'Business License',
    confidenceScore: 0.74,
    receivedDate: '2026-10-28 09:30',
    processingStage: 'extraction',
    extractionStatus: 'low_confidence',
    reviewStatus: 'unreviewed',
    assignedEmployeeId: 'e2',
    pageCount: 1,
    extractedFieldsCount: 2,
    reviewFieldsCount: 1,
  },
  {
    id: 'qd-6',
    appId: 'a4',
    appRef: 'TX-2026-0158',
    customerName: 'Vikram Singh',
    customerId: 'c5',
    filename: 'Blurry_Bank_Passbook.jpg',
    fileSize: '950 KB',
    sourceChannel: 'WhatsApp',
    detectedCategory: 'Bank Proof (Passbook)',
    confidenceScore: 0.45,
    receivedDate: '2026-10-27 11:00',
    processingStage: 'completed',
    extractionStatus: 'failed',
    reviewStatus: 'rejected',
    assignedEmployeeId: 'e2',
    pageCount: 1,
    extractedFieldsCount: 0,
    reviewFieldsCount: 0,
    notes: 'Image is blurred and folded; IFSC and Account digits unreadable. Replacement requested.',
  },
];

export type CanonicalRequirementField = {
  id: string;
  appId: string;
  section: string;
  fieldKey: string;
  label: string;
  value: string;
  originalExtractedValue?: string;
  sourceType: 'customer' | 'extracted' | 'employee_entered' | 'employee_corrected' | 'confirmed' | 'conflict' | 'missing';
  sourceDocument?: string;
  sourcePage?: string;
  confidence?: number;
  status: 'confirmed' | 'needs_review' | 'conflict' | 'missing' | 'proposed';
  required: boolean;
  history?: {
    timestamp: string;
    actor: string;
    action: string;
    previousValue: string;
    newValue: string;
    reason?: string;
  }[];
  alternatives?: {
    source: string;
    value: string;
    confidence?: number;
    date: string;
  }[];
};

export const canonicalFieldsAppA3: CanonicalRequirementField[] = [
  // Enterprise Identity
  {
    id: 'cf-1',
    appId: 'a3',
    section: 'Business Identity',
    fieldKey: 'enterprise_name',
    label: 'Enterprise Name',
    value: 'Mehta Tech Solutions LLP',
    originalExtractedValue: 'MEHTA TECH SOLUTIONS LLP',
    sourceType: 'extracted',
    sourceDocument: 'PAN_Card_Enterprise.pdf',
    sourcePage: 'Page 1',
    confidence: 0.98,
    status: 'confirmed',
    required: true,
  },
  {
    id: 'cf-2',
    appId: 'a3',
    section: 'Business Identity',
    fieldKey: 'enterprise_type',
    label: 'Constitution of Business',
    value: 'Limited Liability Partnership (LLP)',
    sourceType: 'customer',
    sourceDocument: 'WhatsApp Qualification',
    status: 'confirmed',
    required: true,
  },
  {
    id: 'cf-3',
    appId: 'a3',
    section: 'Business Identity',
    fieldKey: 'pan_number',
    label: 'Enterprise PAN',
    value: 'AAAFM1234E',
    originalExtractedValue: 'AAAFM1234E',
    sourceType: 'extracted',
    sourceDocument: 'PAN_Card_Enterprise.pdf',
    sourcePage: 'Page 1',
    confidence: 0.96,
    status: 'confirmed',
    required: true,
  },

  // Authorised Person
  {
    id: 'cf-4',
    appId: 'a3',
    section: 'Authorised Person',
    fieldKey: 'applicant_name',
    label: 'Applicant Full Name',
    value: 'Arjun Ramesh Mehta',
    originalExtractedValue: 'ARJUN RAMESH MEHTA',
    sourceType: 'extracted',
    sourceDocument: 'MehtaTech_Aadhaar_Card.pdf',
    sourcePage: 'Page 1',
    confidence: 0.99,
    status: 'confirmed',
    required: true,
  },
  {
    id: 'cf-5',
    appId: 'a3',
    section: 'Authorised Person',
    fieldKey: 'aadhaar_number',
    label: 'Aadhaar Number',
    value: 'XXXX-XXXX-9142',
    originalExtractedValue: '5842 1902 9142',
    sourceType: 'extracted',
    sourceDocument: 'MehtaTech_Aadhaar_Card.pdf',
    sourcePage: 'Page 1',
    confidence: 0.99,
    status: 'confirmed',
    required: true,
  },
  {
    id: 'cf-6',
    appId: 'a3',
    section: 'Authorised Person',
    fieldKey: 'gender',
    label: 'Gender',
    value: 'Male',
    originalExtractedValue: 'Male',
    sourceType: 'extracted',
    sourceDocument: 'MehtaTech_Aadhaar_Card.pdf',
    confidence: 0.97,
    status: 'confirmed',
    required: true,
  },

  // Contact Details
  {
    id: 'cf-7',
    appId: 'a3',
    section: 'Contact Details',
    fieldKey: 'mobile_number',
    label: 'Official Mobile Number',
    value: '+91 90040 55219',
    sourceType: 'customer',
    sourceDocument: 'WhatsApp Source Channel',
    status: 'confirmed',
    required: true,
  },
  {
    id: 'cf-8',
    appId: 'a3',
    section: 'Contact Details',
    fieldKey: 'email_address',
    label: 'Official Email ID',
    value: 'arjun@mehtatech.in',
    originalExtractedValue: 'arjun@mehtatech.in',
    sourceType: 'extracted',
    sourceDocument: 'Electricity_Bill_Factory.pdf',
    confidence: 0.82,
    status: 'needs_review',
    required: true,
  },

  // Address
  {
    id: 'cf-9',
    appId: 'a3',
    section: 'Business Address',
    fieldKey: 'premises_address',
    label: 'Premises / Plant Address',
    value: 'Plot 48, Electronics Zone, Hinjewadi Phase 1, Pune 411057',
    originalExtractedValue: 'Plot 48, Electronics Zone, Hinjewadi Ph 1, Pune 411057',
    sourceType: 'conflict',
    sourceDocument: 'Electricity_Bill_Factory.pdf',
    confidence: 0.89,
    status: 'conflict',
    required: true,
    alternatives: [
      {
        source: 'Electricity_Bill_Factory.pdf · Page 1',
        value: 'Plot 48, Electronics Zone, Hinjewadi Phase 1, Pune, MH 411057',
        confidence: 0.94,
        date: '2026-10-28 14:26',
      },
      {
        source: 'WhatsApp Customer Form Input',
        value: 'Unit 402, Sai Infotech Park, Hinjewadi, Pune 411057',
        confidence: 0.99,
        date: '2026-10-28 14:10',
      },
      {
        source: 'MehtaTech_Aadhaar_Card.pdf (Residential)',
        value: 'B-12, Green Meadows, Baner Road, Pune 411045',
        confidence: 0.98,
        date: '2026-10-28 14:15',
      },
    ],
  },
  {
    id: 'cf-10',
    appId: 'a3',
    section: 'Business Address',
    fieldKey: 'pin_code',
    label: 'PIN Code',
    value: '411057',
    sourceType: 'extracted',
    sourceDocument: 'Electricity_Bill_Factory.pdf',
    confidence: 0.95,
    status: 'confirmed',
    required: true,
  },

  // Bank Details (Conflict & Missing)
  {
    id: 'cf-11',
    appId: 'a3',
    section: 'Bank Details',
    fieldKey: 'bank_name',
    label: 'Bank Name',
    value: 'HDFC Bank Ltd',
    originalExtractedValue: 'HDFC BANK LTD',
    sourceType: 'extracted',
    sourceDocument: 'HDFC_Bank_Cancelled_Cheque.pdf',
    confidence: 0.92,
    status: 'confirmed',
    required: true,
  },
  {
    id: 'cf-12',
    appId: 'a3',
    section: 'Bank Details',
    fieldKey: 'bank_account_number',
    label: 'Bank Account Number',
    value: '50200084719283',
    originalExtractedValue: '50200084719283',
    sourceType: 'conflict',
    sourceDocument: 'HDFC_Bank_Cancelled_Cheque.pdf',
    confidence: 0.68,
    status: 'conflict',
    required: true,
    alternatives: [
      {
        source: 'HDFC_Bank_Cancelled_Cheque.pdf (MICR Band)',
        value: '50200084719283',
        confidence: 0.68,
        date: '2026-10-28 14:22',
      },
      {
        source: 'Prior Customer Invoice Profile',
        value: '50200084719288',
        confidence: 0.95,
        date: '2026-10-20 10:00',
      },
    ],
  },
  {
    id: 'cf-13',
    appId: 'a3',
    section: 'Bank Details',
    fieldKey: 'ifsc_code',
    label: 'IFSC Code',
    value: 'HDFC0001208',
    originalExtractedValue: 'HDFC0001208',
    sourceType: 'extracted',
    sourceDocument: 'HDFC_Bank_Cancelled_Cheque.pdf',
    confidence: 0.91,
    status: 'confirmed',
    required: true,
  },

  // Enterprise Metrics (Missing Information)
  {
    id: 'cf-14',
    appId: 'a3',
    section: 'Activity & Investment',
    fieldKey: 'nic_2_digit',
    label: 'Primary 2-Digit NIC Code',
    value: '62 - Computer programming, consultancy and related activities',
    sourceType: 'employee_entered',
    status: 'confirmed',
    required: true,
  },
  {
    id: 'cf-15',
    appId: 'a3',
    section: 'Activity & Investment',
    fieldKey: 'investment_plant_machinery',
    label: 'Total Investment in Plant & Machinery (₹)',
    value: '',
    sourceType: 'missing',
    status: 'missing',
    required: true,
  },
  {
    id: 'cf-16',
    appId: 'a3',
    section: 'Activity & Investment',
    fieldKey: 'total_turnover',
    label: 'Previous Year Total Turnover (₹)',
    value: '',
    sourceType: 'missing',
    status: 'missing',
    required: true,
  },
  {
    id: 'cf-17',
    appId: 'a3',
    section: 'Activity & Investment',
    fieldKey: 'employee_count',
    label: 'Number of Persons Employed',
    value: '14',
    sourceType: 'customer',
    sourceDocument: 'WhatsApp Followup',
    status: 'confirmed',
    required: true,
  },
];

export type FieldMapping = {
  id: string;
  serviceCode: string;
  documentCategory: string;
  extractedField: string;
  targetFieldKey: string;
  targetFieldLabel: string;
  mappingRule: 'direct' | 'regex_format' | 'lookup_table' | 'conditional';
  transformation?: string;
  reviewRequirement: 'always_review' | 'auto_confirm_high_conf' | 'review_if_conflicting';
  confidenceThreshold: number;
  status: 'active' | 'disabled' | 'ambiguous';
};

export const serviceFieldMappings: FieldMapping[] = [
  {
    id: 'fm-1',
    serviceCode: 'udyam',
    documentCategory: 'PAN Card',
    extractedField: 'pan_number',
    targetFieldKey: 'pan_number',
    targetFieldLabel: 'Enterprise PAN',
    mappingRule: 'regex_format',
    transformation: 'UPPERCASE, Regex [A-Z]{5}[0-9]{4}[A-Z]{1}',
    reviewRequirement: 'auto_confirm_high_conf',
    confidenceThreshold: 0.90,
    status: 'active',
  },
  {
    id: 'fm-2',
    serviceCode: 'udyam',
    documentCategory: 'PAN Card',
    extractedField: 'entity_name',
    targetFieldKey: 'enterprise_name',
    targetFieldLabel: 'Enterprise Name',
    mappingRule: 'direct',
    transformation: 'Title Case Normalize',
    reviewRequirement: 'always_review',
    confidenceThreshold: 0.85,
    status: 'active',
  },
  {
    id: 'fm-3',
    serviceCode: 'udyam',
    documentCategory: 'Identity Proof (Aadhaar)',
    extractedField: 'holder_name',
    targetFieldKey: 'applicant_name',
    targetFieldLabel: 'Applicant Full Name',
    mappingRule: 'direct',
    transformation: 'Title Case Normalize',
    reviewRequirement: 'auto_confirm_high_conf',
    confidenceThreshold: 0.92,
    status: 'active',
  },
  {
    id: 'fm-4',
    serviceCode: 'udyam',
    documentCategory: 'Identity Proof (Aadhaar)',
    extractedField: 'aadhaar_number',
    targetFieldKey: 'aadhaar_number',
    targetFieldLabel: 'Aadhaar Number',
    mappingRule: 'regex_format',
    transformation: 'Mask first 8 digits (XXXX-XXXX-1234)',
    reviewRequirement: 'auto_confirm_high_conf',
    confidenceThreshold: 0.95,
    status: 'active',
  },
  {
    id: 'fm-5',
    serviceCode: 'udyam',
    documentCategory: 'Bank Proof (Cancelled Cheque)',
    extractedField: 'account_number',
    targetFieldKey: 'bank_account_number',
    targetFieldLabel: 'Bank Account Number',
    mappingRule: 'regex_format',
    transformation: 'Strip spaces/hyphens',
    reviewRequirement: 'always_review',
    confidenceThreshold: 0.90,
    status: 'active',
  },
  {
    id: 'fm-6',
    serviceCode: 'udyam',
    documentCategory: 'Bank Proof (Cancelled Cheque)',
    extractedField: 'ifsc',
    targetFieldKey: 'ifsc_code',
    targetFieldLabel: 'IFSC Code',
    mappingRule: 'lookup_table',
    transformation: 'Validate with RBI IFSC Directory',
    reviewRequirement: 'auto_confirm_high_conf',
    confidenceThreshold: 0.88,
    status: 'active',
  },
  {
    id: 'fm-7',
    serviceCode: 'udyam',
    documentCategory: 'Address Proof (Utility Bill)',
    extractedField: 'consumer_address',
    targetFieldKey: 'premises_address',
    targetFieldLabel: 'Premises / Plant Address',
    mappingRule: 'direct',
    transformation: 'Postal Normalization',
    reviewRequirement: 'always_review',
    confidenceThreshold: 0.80,
    status: 'active',
  },
];

export type AutomationRecoveryIncident = {
  id: string;
  incidentRef: string;
  appRef: string;
  appId: string;
  customerName: string;
  phone: string;
  timestamp: string;
  lastSuccessfulStage: string;
  failedStage: string;
  failureReason: string;
  errorPayload?: string;
  suggestedAction: string;
  status: 'pending_recovery' | 'recovered' | 'ignored';
  retryCount: number;
};

export const automationIncidents: AutomationRecoveryIncident[] = [
  {
    id: 'inc-1',
    incidentRef: 'INC-2026-0041',
    appRef: 'TX-2026-0158',
    appId: 'a4',
    customerName: 'Vikram Singh',
    phone: '+91 97790 34128',
    timestamp: '2026-10-27 11:15',
    lastSuccessfulStage: 'Document Intake (Blurry_Bank_Passbook.jpg)',
    failedStage: 'OCR Optical Character Recognition',
    failureReason: 'Document resolution below 150 DPI threshold; optical matrix could not identify account digits.',
    suggestedAction: 'Send WhatsApp Replacement Request with guidance on clicking a clear daylight photo or PDF statement.',
    status: 'pending_recovery',
    retryCount: 1,
  },
  {
    id: 'inc-2',
    incidentRef: 'INC-2026-0042',
    appRef: 'TX-2026-0165',
    appId: 'a8',
    customerName: 'Vikram Singh',
    phone: '+91 97790 34128',
    timestamp: '2026-10-27 18:02',
    lastSuccessfulStage: 'Application Data Approved (Snapshot v1)',
    failedStage: 'Udyam National Portal Submission',
    failureReason: 'Statutory Portal presented dynamic CAPTCHA challenge; automation paused at Human Checkpoint.',
    suggestedAction: 'Forward CAPTCHA challenge to Operations Officer Priya Sharma in Human Checkpoint workspace.',
    status: 'pending_recovery',
    retryCount: 0,
  },
  {
    id: 'inc-3',
    incidentRef: 'INC-2026-0039',
    appRef: 'TX-2026-0149',
    appId: 'a2',
    customerName: 'Sanjay Deshmukh',
    phone: '+91 98901 23456',
    timestamp: '2026-10-26 16:40',
    lastSuccessfulStage: 'Lead Created (LD-2026-074)',
    failedStage: 'WhatsApp Requirement Form Link Delivery',
    failureReason: 'Meta WhatsApp Cloud API 429 Rate Limit on outbound marketing template; message queued for retry.',
    suggestedAction: 'Resend requirement form message link using verified transactional fallback route.',
    status: 'recovered',
    retryCount: 2,
  },
];

export type AutomationEventLog = {
  id: string;
  time: string;
  conversationRef: string;
  customerName: string;
  service: string;
  appRef: string;
  stage: string;
  result: 'success' | 'failed' | 'warning' | 'in_progress';
  actor: string;
  details: string;
};

export const automationEventLogs: AutomationEventLog[] = [
  {
    id: 'log-1',
    time: '2026-10-28 14:32',
    conversationRef: 'WA-98670-33445',
    customerName: 'Pooja Bhatt',
    service: 'MSME/Udyam',
    appRef: 'TX-2026-0155',
    stage: 'Service Selection',
    result: 'success',
    actor: 'WhatsApp Bot',
    details: 'Customer selected option 1 (MSME / Udyam Registration) via interactive menu.',
  },
  {
    id: 'log-2',
    time: '2026-10-28 14:31',
    conversationRef: 'WA-98670-33445',
    customerName: 'Pooja Bhatt',
    service: 'MSME/Udyam',
    appRef: 'TX-2026-0155',
    stage: 'Welcome Menu Sent',
    result: 'success',
    actor: 'WhatsApp Bot',
    details: 'Dispatched automated welcome message and 3-item service selection menu.',
  },
  {
    id: 'log-3',
    time: '2026-10-28 14:26',
    conversationRef: 'WA-90040-55219',
    customerName: 'Arjun Mehta',
    service: 'MSME/Udyam',
    appRef: 'TX-2026-0155',
    stage: 'Document Extraction',
    result: 'success',
    actor: 'DocIntel Engine v2',
    details: 'Extracted 3 fields from Electricity_Bill_Factory.pdf with 92% confidence.',
  },
  {
    id: 'log-4',
    time: '2026-10-28 14:23',
    conversationRef: 'WA-90040-55219',
    customerName: 'Arjun Mehta',
    service: 'MSME/Udyam',
    appRef: 'TX-2026-0155',
    stage: 'Conflict Detection',
    result: 'warning',
    actor: 'Rule Engine',
    details: 'Bank Account Number mismatch detected between cancelled cheque and prior profile (50200084719283 vs 50200084719288).',
  },
  {
    id: 'log-5',
    time: '2026-10-28 14:18',
    conversationRef: 'WA-90040-55219',
    customerName: 'Arjun Mehta',
    service: 'MSME/Udyam',
    appRef: 'TX-2026-0155',
    stage: 'Requirement Link Dispatched',
    result: 'success',
    actor: 'WhatsApp Automation',
    details: 'Personalized form link sent: https://taxla.aincuru.in/public/requirements/tok-arjun-55.',
  },
  {
    id: 'log-6',
    time: '2026-10-28 14:17',
    conversationRef: 'WA-90040-55219',
    customerName: 'Arjun Mehta',
    service: 'MSME/Udyam',
    appRef: 'TX-2026-0155',
    stage: 'Employee Auto-Assignment',
    result: 'success',
    actor: 'Assignment Engine',
    details: 'Application assigned to Priya Sharma (Operations Lead) based on Udyam workload policy.',
  },
  {
    id: 'log-7',
    time: '2026-10-28 14:16',
    conversationRef: 'WA-90040-55219',
    customerName: 'Arjun Mehta',
    service: 'MSME/Udyam',
    appRef: 'TX-2026-0155',
    stage: 'Application Creation',
    result: 'success',
    actor: 'System CRM Engine',
    details: 'Application TX-2026-0155 created and linked to Customer c3 and Lead l1.',
  },
  {
    id: 'log-8',
    time: '2026-10-28 14:15',
    conversationRef: 'WA-90040-55219',
    customerName: 'Arjun Mehta',
    service: 'MSME/Udyam',
    appRef: 'TX-2026-0155',
    stage: 'Customer & Lead Matching',
    result: 'success',
    actor: 'CRM Duplicate Detector',
    details: 'Phone match found: Arjun Mehta (+91 90040 55219). Linked to existing customer c3 without duplicate creation.',
  },
];

