
// Automation definitions and dynamic state for TAXLA WhatsApp & DocIntel engine.
// All test records removed; storage starts clean.

export type ServiceMenuOption = {
  id: number;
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
    id: 1,
    code: 'udyam',
    title: '1. MSME / Udyam Registration',
    subtitle:
      'Zero paperwork MSME certificate for micro, small & medium enterprises',
    status: 'available',
    displayOrder: 1,
    triggerKeywords: ['udyam', 'msme', 'ssi', 'registration', '1'],
    qualificationFlowId: 'qf-udyam',
  },
  {
    id: 2,
    code: 'gst',
    title: '2. GST Registration',
    subtitle: 'New GSTIN registration & composition scheme onboarding',
    status: 'planned',
    displayOrder: 2,
    triggerKeywords: ['gst', 'gstin', 'tax', '2'],
    qualificationFlowId: 'qf-gst',
  },
  {
    id: 3,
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
  type:
    | 'single_choice'
    | 'yes_no'
    | 'text'
    | 'number'
    | 'multiple_choice';
  required: boolean;
  options?: {
    label: string;
    value: string;
    nextQuestionId?: string;
    isDisqualifying?: boolean;
  }[];
  validationRegex?: string;
  disqualificationMessage?: string;
};

export const udyamQuestions: QualificationQuestion[] = [
  {
    id: 'q1',
    serviceCode: 'udyam',
    stepNumber: 1,
    questionText:
      'Do you have an active Aadhaar card linked with your mobile number for OTP verification?',
    helpText:
      'Aadhaar OTP is mandatory per Ministry of MSME guidelines.',
    type: 'yes_no',
    required: true,
    options: [
      {
        label: 'Yes, mobile is linked with Aadhaar',
        value: 'yes',
        nextQuestionId: 'q2',
      },
      {
        label: 'No, mobile not linked',
        value: 'no',
        isDisqualifying: true,
      },
    ],
    disqualificationMessage:
      'Udyam portal requires active Aadhaar OTP verification. Please link your mobile with Aadhaar at nearest Aadhaar Seva Kendra, or our team can assist you with an offline biometric appointment.',
  },
  {
    id: 'q2',
    serviceCode: 'udyam',
    stepNumber: 2,
    questionText:
      'Do you have a Permanent Account Number (PAN) in your name or business name?',
    helpText:
      'Proprietors can use personal PAN. Partnership/LLP/Company requires firm PAN.',
    type: 'yes_no',
    required: true,
    options: [
      {
        label: 'Yes, I have an active PAN',
        value: 'yes',
        nextQuestionId: 'q3',
      },
      {
        label: 'No, PAN is not available yet',
        value: 'no',
        isDisqualifying: true,
      },
    ],
    disqualificationMessage:
      'PAN is legally mandatory for Udyam registration since April 2021. Would you like our team to first assist you with Instant PAN application?',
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
      {
        label: 'Manufacturing / Production',
        value: 'manufacturing',
        nextQuestionId: 'q4',
      },
      {
        label: 'Services / IT / Professional',
        value: 'services',
        nextQuestionId: 'q4',
      },
      {
        label: 'Trading / Retail / Wholesale',
        value: 'trading',
        nextQuestionId: 'q4',
      },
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
    strategy:
      | 'workload_balanced'
      | 'service_specialist'
      | 'round_robin'
      | 'manual';
    fallbackEmployeeId: number;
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
    fallbackEmployeeId: 0,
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
  id: number;
  appId: number;
  appRef: string;
  customerName: string;
  customerId: number;
  filename: string;
  fileSize: string;
  sourceChannel: 'WhatsApp' | 'Public Form' | 'Employee Upload';
  detectedCategory: string;
  confidenceScore: number;
  receivedDate: string;
  processingStage:
    | 'classification'
    | 'ocr'
    | 'extraction'
    | 'completed'
    | 'failed';
  extractionStatus:
    | 'extracted'
    | 'needs_review'
    | 'low_confidence'
    | 'failed'
    | 'conflict';
  reviewStatus:
    | 'unreviewed'
    | 'confirmed'
    | 'corrected'
    | 'rejected'
    | 'conflict';
  assignedEmployeeId: number;
  pageCount: number;
  extractedFieldsCount: number;
  reviewFieldsCount: number;
  previewUrl?: string;
  notes?: string;
};

// Empty processing queue (no test data).
export const processingQueueDocuments: QueueDocument[] = [];

export type CanonicalRequirementField = {
  id: number;
  appId: number;
  section: string;
  fieldKey: string;
  label: string;
  value: string;
  originalExtractedValue?: string;
  sourceType:
    | 'customer'
    | 'extracted'
    | 'employee_entered'
    | 'employee_corrected'
    | 'confirmed'
    | 'conflict'
    | 'missing';
  sourceDocument?: string;
  sourcePage?: string;
  confidence?: number;
  status:
    | 'confirmed'
    | 'needs_review'
    | 'conflict'
    | 'missing'
    | 'proposed';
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

// Empty canonical fields (no test data).
export const canonicalFieldsAppA3: CanonicalRequirementField[] = [];
export const canonicalRequirementFields: CanonicalRequirementField[] = [];

export type AutomationRecoveryIncident = {
  id: number;
  incidentRef: string;
  appRef: string;
  appId: number;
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

// Empty automation recovery incidents (no test data).
export const automationIncidents: AutomationRecoveryIncident[] = [];

export type AutomationEventLog = {
  id: number;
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

// Empty event logs (no test data).
export const automationEventLogs: AutomationEventLog[] = [];

export type FieldMapping = {
  id: number;
  serviceCode: 'udyam' | 'gst';
  documentCategory: string;
  extractedField: string;
  targetFieldLabel: string;
  targetFieldKey: string;
  transformation?: string;
  reviewRequirement:
    | 'always_review'
    | 'review_on_low_confidence'
    | 'auto_accept';
  confidenceThreshold: number;
  status: 'active' | 'inactive';
};

export const serviceFieldMappings: FieldMapping[] = [
  {
    id: 1,
    serviceCode: 'udyam',
    documentCategory: 'Identity Proof (Aadhaar)',
    extractedField: 'full_name',
    targetFieldLabel: 'Authorised Person Name',
    targetFieldKey: 'authorised_person_name',
    transformation: 'Title Case Normalization',
    reviewRequirement: 'review_on_low_confidence',
    confidenceThreshold: 0.85,
    status: 'active',
  },
  {
    id: 2,
    serviceCode: 'udyam',
    documentCategory: 'Identity Proof (Aadhaar)',
    extractedField: 'aadhaar_masked',
    targetFieldLabel: 'Aadhaar (Last 4 digits)',
    targetFieldKey: 'aadhaar_number',
    transformation: 'Mask format: XXXX-XXXX-1234',
    reviewRequirement: 'always_review',
    confidenceThreshold: 0.9,
    status: 'active',
  },
  {
    id: 3,
    serviceCode: 'udyam',
    documentCategory: 'PAN Card',
    extractedField: 'pan_number',
    targetFieldLabel: 'Enterprise PAN',
    targetFieldKey: 'enterprise_pan',
    transformation: 'Uppercase & Regex match',
    reviewRequirement: 'review_on_low_confidence',
    confidenceThreshold: 0.95,
    status: 'active',
  },
  {
    id: 4,
    serviceCode: 'udyam',
    documentCategory: 'PAN Card',
    extractedField: 'enterprise_name',
    targetFieldLabel: 'Enterprise Legal Name',
    targetFieldKey: 'enterprise_name',
    transformation: 'Clean special chars & normalize',
    reviewRequirement: 'always_review',
    confidenceThreshold: 0.85,
    status: 'active',
  },
  {
    id: 5,
    serviceCode: 'udyam',
    documentCategory: 'Bank Proof (Cancelled Cheque)',
    extractedField: 'bank_account_number',
    targetFieldLabel: 'Bank Account Number',
    targetFieldKey: 'bank_account_number',
    transformation: 'Digits Only',
    reviewRequirement: 'always_review',
    confidenceThreshold: 0.9,
    status: 'active',
  },
  {
    id: 6,
    serviceCode: 'udyam',
    documentCategory: 'Bank Proof (Cancelled Cheque)',
    extractedField: 'ifsc_code',
    targetFieldLabel: 'Bank IFSC Code',
    targetFieldKey: 'bank_ifsc',
    transformation: 'Uppercase IFSC match',
    reviewRequirement: 'review_on_low_confidence',
    confidenceThreshold: 0.9,
    status: 'active',
  },
  {
    id: 7,
    serviceCode: 'udyam',
    documentCategory: 'Address Proof (Utility Bill)',
    extractedField: 'registered_address',
    targetFieldLabel: 'Plant / Premises Address',
    targetFieldKey: 'plant_address',
    transformation: 'Direct Copy',
    reviewRequirement: 'always_review',
    confidenceThreshold: 0.8,
    status: 'active',
  },
];
