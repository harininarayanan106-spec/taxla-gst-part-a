import { type ReactNode, type ComponentType } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import {
  ENABLE_WHATSAPP, ENABLE_MSME_UDYAM, ENABLE_FIELD_MAPPING,
  ENABLE_PROCESSING_QUEUE, ENABLE_REPORTS,
} from '@/config/features';

import { Login } from '@/modules/auth';
import { Dashboard } from '@/modules/dashboard';
import {
  LeadsPage,
  LeadDetails,
  CreateLead,
  CustomersPage,
  CustomerProfile,
  FollowUps,
} from '@/modules/crm';
import {
  ApplicationsPage,
  CreateApplication,
  ApplicationWorkspace,
  RequirementsWizard,
  RequirementFormAutoFillReview,
  MissingInformationWorkspace,
  ValidationPage,
} from '@/modules/applications';
import {
  DocumentsPage,
  DocumentProcessingQueue,
  DocumentClassificationReview,
  DocumentIntelligenceWorkspace,
  OcrExtractionHistory,
} from '@/modules/documents';
import { ReviewQueue, ReviewApproval } from '@/modules/review';
import { ServicesPage, FieldMappingConfig } from '@/modules/services';
import { ServiceUdyam } from '@/modules/msme';
import { ServiceGst } from '@/modules/gst';
import {
  WorkflowMonitor,
  WorkflowRunDetails,
  HumanCheckpoints,
  FailureReconciliation,
  RunHistory,
  AutomationRecoveryPanel,
} from '@/modules/workflows';
import {
  InboxPage,
  ConversationView,
  WhatsAppAutomationSettings,
} from '@/modules/communications';
import { PaymentsPage, PaymentDetails, BillingPage } from '@/modules/payments';
import {
  EmployeesPage,
  EmployeeProfile,
  TasksPage,
  TaskDetails,
} from '@/modules/team';
import { ReportsPage } from '@/modules/reports';
import {
  IntegrationsPage,
  UsersRolesPage,
  OrgSettings,
  SecurityPage,
  AuditLogs,
} from '@/modules/administration';
import { NotificationsPage } from '@/modules/notifications';
import { ProfilePage } from '@/modules/profile';
import { NotFound } from '@/modules/system';
import {
  PublicLayout,
  PublicRequirements,
  PublicDocuments,
  PublicConfirm,
  PublicPayment,
  PublicTracking,
  PublicOutcome,
} from '@/modules/public';

const authRoutes = (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="*" element={<Login />} />
  </Routes>
);

const publicRoutes = (
  <Routes>
    <Route path="/public/requirements/:token" element={<PublicRequirements />} />
    <Route path="/public/requirements/:token/documents" element={<PublicDocuments />} />
    <Route path="/public/requirements/:token/confirm" element={<PublicConfirm />} />
    <Route path="/public/payment/:token" element={<PublicPayment />} />
    <Route path="/public/application/:token/status" element={<PublicTracking />} />
    <Route path="/public/application/:token/outcome" element={<PublicOutcome />} />
  </Routes>
);

export function AppRouter({ layout: Layout }: { layout: ComponentType<{ children: ReactNode }> }) {
  const location = useLocation();
  const isPublic = location.pathname.startsWith('/public');

  if (isPublic) {
    return <PublicLayout>{publicRoutes}</PublicLayout>;
  }

  if (location.pathname === '/login') {
    return authRoutes;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        {ENABLE_WHATSAPP ? (
          <>
            <Route path="/inbox" element={<InboxPage />} />
            <Route path="/inbox/:conversationId" element={<ConversationView />} />
            <Route path="/whatsapp-automation" element={<WhatsAppAutomationSettings />} />
          </>
        ) : (
          <>
            <Route path="/inbox" element={<Navigate to="/dashboard" replace />} />
            <Route path="/inbox/*" element={<Navigate to="/dashboard" replace />} />
            <Route path="/whatsapp-automation" element={<Navigate to="/dashboard" replace />} />
          </>
        )}

        <Route path="/leads" element={<LeadsPage />} />
        <Route path="/leads/new" element={<CreateLead />} />
        <Route path="/leads/:leadId" element={<LeadDetails />} />
        <Route path="/customers" element={<CustomersPage />} />
        <Route path="/customers/:customerId" element={<CustomerProfile />} />
        <Route path="/follow-ups" element={<FollowUps />} />

        <Route path="/applications" element={<ApplicationsPage />} />
        <Route path="/applications/new" element={<CreateApplication />} />
        <Route path="/applications/:applicationId" element={<ApplicationWorkspace />} />
        <Route path="/applications/:applicationId/requirements" element={<RequirementsWizard />} />
        <Route path="/applications/:applicationId/auto-fill-review" element={<RequirementFormAutoFillReview />} />
        <Route path="/applications/:applicationId/missing-info" element={<MissingInformationWorkspace />} />
        <Route path="/applications/:applicationId/validation" element={<ValidationPage />} />
        <Route path="/applications/:applicationId/intelligence/:docId" element={<DocumentIntelligenceWorkspace />} />

        <Route path="/review" element={<ReviewQueue />} />
        <Route path="/review/approval" element={<ReviewApproval />} />

        <Route path="/services" element={<ServicesPage />} />
        {ENABLE_MSME_UDYAM ? (
          <Route path="/services/udyam" element={<ServiceUdyam />} />
        ) : (
          <Route path="/services/udyam" element={<Navigate to="/services" replace />} />
        )}
        <Route path="/services/gst" element={<ServiceGst />} />
        {ENABLE_FIELD_MAPPING ? (
          <Route path="/services/field-mapping" element={<FieldMappingConfig />} />
        ) : (
          <Route path="/services/field-mapping" element={<Navigate to="/services" replace />} />
        )}

        <Route path="/documents" element={<DocumentsPage />} />
        {ENABLE_PROCESSING_QUEUE ? (
          <Route path="/documents/queue" element={<DocumentProcessingQueue />} />
        ) : (
          <Route path="/documents/queue" element={<Navigate to="/documents" replace />} />
        )}
        <Route path="/documents/classification" element={<DocumentClassificationReview />} />
        <Route path="/documents/ocr-history" element={<OcrExtractionHistory />} />

        <Route path="/workflows" element={<WorkflowMonitor />} />
        <Route path="/workflows/runs/:runId" element={<WorkflowRunDetails />} />
        <Route path="/workflows/checkpoints" element={<HumanCheckpoints />} />
        <Route path="/workflows/reconciliation" element={<FailureReconciliation />} />
        <Route path="/workflows/history" element={<RunHistory />} />
        <Route path="/workflows/recovery" element={<AutomationRecoveryPanel />} />

        <Route path="/payments" element={<PaymentsPage />} />
        <Route path="/payments/:paymentId" element={<PaymentDetails />} />
        <Route path="/billing" element={<BillingPage />} />

        <Route path="/team" element={<EmployeesPage />} />
        <Route path="/team/:employeeId" element={<EmployeeProfile />} />
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/tasks/:taskId" element={<TaskDetails />} />

        {ENABLE_REPORTS ? (
          <Route path="/reports" element={<ReportsPage />} />
        ) : (
          <Route path="/reports" element={<Navigate to="/dashboard" replace />} />
        )}

        <Route path="/admin/integrations" element={<IntegrationsPage />} />
        <Route path="/admin/users" element={<UsersRolesPage />} />
        <Route path="/admin/organization" element={<OrgSettings />} />
        <Route path="/admin/security" element={<SecurityPage />} />
        <Route path="/admin/audit-logs" element={<AuditLogs />} />

        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/profile" element={<ProfilePage />} />

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
