
import { type ReactNode, type ComponentType } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';

import {
  ENABLE_WHATSAPP,
  ENABLE_MSME_UDYAM,
  ENABLE_FIELD_MAPPING,
  ENABLE_PROCESSING_QUEUE,
  ENABLE_REPORTS,
  ENABLE_LEADS,
  ENABLE_FOLLOW_UPS,
  ENABLE_DOCUMENT_LIBRARY,
  ENABLE_CHECKPOINT_INBOX,
  ENABLE_INTEGRATIONS,
} from '@/config/features';

import { useAuthContext } from '@/context/AuthContext';

import { Login, Register, ChangePassword } from '@/modules/auth';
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
  AutoFillReviewPage,
  DocumentExtractionRunPage,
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
import { ServiceUdyam, MsmeApplicationData } from '@/modules/msme';
import { ServiceGst } from '@/modules/gst';

import {
  WorkflowMonitor,
  WorkflowRunDetails,
  HumanCheckpoints,
  FailureReconciliation,
  RunHistory,
  AutomationRecoveryPanel,
  AutomationQueue,
  WorkerStatus,
} from '@/modules/workflows';

import {
  InboxPage,
  ConversationView,
  WhatsAppAutomationSettings,
} from '@/modules/communications';

import {
  PaymentsPage,
  PaymentDetails,
  BillingPage,
} from '@/modules/payments';

import {
  GroupsPage,
  GroupDetailsPage,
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
  EmployeeManagment,
  UserRequests,
} from '@/modules/administration';

import { NotificationsPage } from '@/modules/notifications';
import { ProfilePage } from '@/modules/profile';
import { NotFound } from '@/modules/system';

import {
  PublicLayout,
  PublicRequirements,
  PublicDocumentsUpload,
  PublicConfirm,
  PublicPayment,
  PublicTracking,
  PublicOutcome,
} from '@/modules/public';

const authRoutes = (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/change-password" element={<ChangePassword />} />
    <Route path="*" element={<Login />} />
  </Routes>
);

const publicRoutes = (
  <Routes>
    <Route path="/public/requirements/:token" element={<PublicRequirements />} />
    <Route path="/public/requirements/:token/documents" element={<PublicDocumentsUpload />} />
    <Route path="/public/requirements/:token/confirm" element={<PublicConfirm />} />
    <Route path="/public/payment/:token" element={<PublicPayment />} />
    <Route path="/public/application/:token/status" element={<PublicTracking />} />
    <Route path="/public/application/:token/outcome" element={<PublicOutcome />} />
  </Routes>
);

export function AppRouter({
  layout: Layout,
}: {
  layout: ComponentType<{ children: ReactNode }>;
}) {
  const location = useLocation();
  const { user } = useAuthContext();

  // UserRole is a string, not an object.
  const isAdmin = user?.role === 'Admin';

  const isPublic = location.pathname.startsWith('/public');

  // Public routes
  if (isPublic) {
    return <PublicLayout>{publicRoutes}</PublicLayout>;
  }

  // Authentication routes
  if (
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/change-password'
  ) {
    return authRoutes;
  }

  return (
    <Layout>
      <Routes>
        {/* Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* WhatsApp and Communications */}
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

        {/* CRM */}
        <Route path="/leads" element={ENABLE_LEADS ? <LeadsPage /> : <Navigate to="/dashboard" replace />} />
        <Route path="/leads/new" element={<CreateLead />} />
        <Route path="/leads/:leadId" element={<LeadDetails />} />
        <Route path="/customers" element={<CustomersPage />} />
        <Route path="/customers/:customerId" element={<CustomerProfile />} />
        <Route path="/follow-ups" element={ENABLE_FOLLOW_UPS ? <FollowUps /> : <Navigate to="/dashboard" replace />} />

        {/* Applications */}
        <Route path="/applications" element={<ApplicationsPage />} />
        <Route path="/applications/new" element={<CreateApplication />} />
        <Route path="/applications/:applicationId" element={<ApplicationWorkspace />} />
        <Route path="/applications/:applicationId/requirements" element={<RequirementsWizard />} />
        <Route path="/applications/:applicationId/auto-fill-review" element={<AutoFillReviewPage />} />
        <Route path="/applications/:applicationId/document-extraction" element={<DocumentExtractionRunPage />} />
        <Route path="/applications/:applicationId/missing-info" element={<MissingInformationWorkspace />} />
        <Route path="/applications/:applicationId/validation" element={<ValidationPage />} />
        <Route path="/applications/:applicationId/intelligence/:docId" element={<DocumentIntelligenceWorkspace />} />

        {/* Review */}
        <Route path="/review" element={<ReviewQueue />} />
        <Route path="/review/approval" element={<ReviewApproval />} />

        {/* Services */}
        <Route path="/services" element={<Navigate to="/services/udyam" replace />} />
        <Route path="/services/udyam" element={<ServiceUdyam />} />
        <Route path="/services/udyam/data" element={<MsmeApplicationData />} />
        <Route path="/services/gst" element={<ServiceGst />} />

        {ENABLE_FIELD_MAPPING ? (
          <Route path="/services/field-mapping" element={<FieldMappingConfig />} />
        ) : (
          <Route path="/services/field-mapping" element={<Navigate to="/services" replace />} />
        )}

        {/* Documents */}
        <Route path="/documents" element={ENABLE_DOCUMENT_LIBRARY ? <DocumentsPage /> : <Navigate to="/dashboard" replace />} />

        {ENABLE_PROCESSING_QUEUE ? (
          <Route path="/documents/queue" element={<DocumentProcessingQueue />} />
        ) : (
          <Route path="/documents/queue" element={<Navigate to="/documents" replace />} />
        )}

        <Route path="/documents/classification" element={<DocumentClassificationReview />} />
        <Route path="/documents/ocr-history" element={<OcrExtractionHistory />} />

        {/* Workflows */}
        <Route path="/workflows" element={<WorkflowMonitor />} />
        <Route path="/workflows/runs/:runId" element={<WorkflowRunDetails />} />
        <Route path="/workflows/checkpoints" element={ENABLE_CHECKPOINT_INBOX ? <HumanCheckpoints /> : <Navigate to="/dashboard" replace />} />
        <Route path="/workflows/reconciliation" element={<FailureReconciliation />} />
        <Route path="/workflows/history" element={<RunHistory />} />
        <Route path="/workflows/recovery" element={<AutomationRecoveryPanel />} />
        <Route path="/workflows/queue" element={<AutomationQueue />} />
        <Route path="/workflows/workers" element={<WorkerStatus />} />
        {/* Legacy /automation/* links */}
        <Route path="/automation" element={<Navigate to="/workflows" replace />} />
        <Route path="/automation/checkpoints" element={<Navigate to="/workflows/checkpoints" replace />} />
        <Route path="/automation/runs" element={<Navigate to="/workflows/history" replace />} />
        <Route path="/automation/reconciliation" element={<Navigate to="/workflows/reconciliation" replace />} />
        <Route path="/automation/recovery" element={<Navigate to="/workflows/recovery" replace />} />

        {/* Payments */}
        <Route path="/payments" element={<PaymentsPage />} />
        <Route path="/payments/:paymentId" element={<PaymentDetails />} />
        <Route path="/billing" element={<BillingPage />} />

        {/* Team */}
        <Route path="/team/groups" element={<GroupsPage />} />
        <Route path="/team/groups/:groupId" element={<GroupDetailsPage />} />
        <Route path="/team/groups/:groupId/tasks/:taskId" element={<TaskDetails />} />
        <Route path="/team/tasks" element={<TasksPage />} />
        {/* Legacy mock task URLs are redirected; real task detail routes require a group ID. */}
        <Route path="/tasks" element={<Navigate to="/team/tasks" replace />} />
        <Route path="/tasks/:taskId" element={<Navigate to="/team/tasks" replace />} />

        <Route path="/tasks/*" element={<Navigate to="/team/tasks" replace />} />

        {/* Reports */}
        {ENABLE_REPORTS ? (
          <Route path="/reports" element={<ReportsPage />} />
        ) : (
          <Route path="/reports" element={<Navigate to="/dashboard" replace />} />
        )}

        {/* Admin-only routes */}
        <Route
          path="/admin/user-requests"
          element={
            isAdmin ? <UserRequests /> : <Navigate to="/dashboard" replace />
          }
        />

        <Route
          path="/admin/employee-management"
          element={
            isAdmin ? <EmployeeManagment /> : <Navigate to="/dashboard" replace />
          }
        />

        <Route
          path="/admin/integrations"
          element={
            ENABLE_INTEGRATIONS && isAdmin ? <IntegrationsPage /> : <Navigate to="/dashboard" replace />
          }
        />

        <Route path="/admin/users" element={<UsersRolesPage />} />

        <Route
          path="/admin/organization"
          element={
            isAdmin ? <OrgSettings /> : <Navigate to="/dashboard" replace />
          }
        />

        <Route
          path="/admin/security"
          element={
            isAdmin ? <SecurityPage /> : <Navigate to="/dashboard" replace />
          }
        />

        <Route
          path="/admin/audit-logs"
          element={
            isAdmin ? <AuditLogs /> : <Navigate to="/dashboard" replace />
          }
        />

        {/* Notifications and Profile */}
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/profile" element={<ProfilePage />} />

        {/* Default Routes */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
