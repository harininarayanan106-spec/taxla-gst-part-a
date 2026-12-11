import type { DashboardMetrics } from '../../../services/api/dashboard.service';

/** Illustrative UI-only values; never use as production metrics. */
export const DASHBOARD_PREVIEW_METRICS: DashboardMetrics = {
  total_leads: 42,
  active_applications: 38,
  pending_reviews: 7,
  completed_this_month: 12,
  avg_turnaround_hours: 18.4,
  applications_by_stage: [
    { stage: 'requirements_pending', count: 8 },
    { stage: 'documents_pending', count: 6 },
    { stage: 'validation_required', count: 4 },
    { stage: 'awaiting_review', count: 7 },
    { stage: 'automation_running', count: 5 },
    { stage: 'completed', count: 12 },
    { stage: 'awaiting_customer', count: 3 },
  ],
  applications_by_service: [
    { service: 'GST Registration', count: 17 },
    { service: 'MSME / Udyam', count: 13 },
    { service: 'Other Services', count: 8 },
  ],
  // Illustrative daily application counts split across the existing trend series.
  bot_runs_last_14_days: [
    { date: '2026-11-27', success: 5, failed: 1 },
    { date: '2026-11-28', success: 6, failed: 1 },
    { date: '2026-11-29', success: 7, failed: 1 },
    { date: '2026-11-30', success: 8, failed: 1 },
    { date: '2026-12-01', success: 9, failed: 1 },
    { date: '2026-12-02', success: 10, failed: 2 },
    { date: '2026-12-03', success: 11, failed: 1 },
    { date: '2026-12-04', success: 10, failed: 2 },
    { date: '2026-12-05', success: 11, failed: 1 },
    { date: '2026-12-06', success: 12, failed: 1 },
    { date: '2026-12-07', success: 15, failed: 2 },
    { date: '2026-12-08', success: 16, failed: 2 },
    { date: '2026-12-09', success: 18, failed: 1 },
    { date: '2026-12-10', success: 20, failed: 2 },
  ],
  payments_last_6_months: [
    { month: 'Jul 2026', amount: 24800 },
    { month: 'Aug 2026', amount: 31500 },
    { month: 'Sep 2026', amount: 28400 },
    { month: 'Oct 2026', amount: 39600 },
    { month: 'Nov 2026', amount: 42800 },
    { month: 'Dec 2026', amount: 18700 },
  ],
  team_workload: [
    { user_id: 101, name: 'Karthik S', open_tasks: 6 },
    { user_id: 102, name: 'Divya R', open_tasks: 4 },
    { user_id: 103, name: 'Aravind M', open_tasks: 3 },
  ],
  needs_attention: [
    { kind: 'failed_run', id: 501, title: 'GST registration automation', detail: 'Portal response timed out · 24 min ago', href: '/workflows/runs' },
    { kind: 'overdue_task', id: 502, title: 'Review pending documents', detail: 'Overdue since 9 Dec · Karthik S', href: '/tasks' },
    { kind: 'overdue_task', id: 503, title: 'Confirm customer details', detail: 'Overdue since 8 Dec · Divya R', href: '/tasks' },
  ],
};

export const DASHBOARD_PREVIEW_ACTIVITY = [
  { id: 'preview-1', text: 'Application moved to review', time: '10:34 AM', tone: 'green' },
  { id: 'preview-2', text: 'Documents uploaded to application', time: '10:12 AM', tone: 'blue' },
  { id: 'preview-3', text: 'Automation run completed', time: '09:58 AM', tone: 'orange' },
  { id: 'preview-4', text: 'Application marked completed', time: '09:41 AM', tone: 'green' },
];
