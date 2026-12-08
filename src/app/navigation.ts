import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard, MessageSquare, UserPlus,Users,CalendarClock,FolderKanban, CheckSquare,FileText,Wallet,
  Receipt,Workflow, ShieldAlert,History,RefreshCw,UserCog,ListTodo,BarChart3,Plug,ShieldCheck,Settings,FileLock2,ScrollText,
  Briefcase,Building2,FileCheck,Bot,FileStack,GitFork,AlertOctagon,ClipboardList,} from 'lucide-react';
import {
  ENABLE_WHATSAPP, ENABLE_MSME_UDYAM, ENABLE_FIELD_MAPPING,
  ENABLE_PROCESSING_QUEUE, ENABLE_REPORTS,
} from '@/config/features';
import { ADMIN_ROUTES } from '@/constants/routes.constants';

export type NavItem = {
  label: string;
  path: string;
  icon: LucideIcon;
};
export type NavSection = {
  title: string;
  items: NavItem[];
};

export const navSections: NavSection[] = [
  {
    title: 'Workspace',
    items: [{ label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard }],
  },
  {
    title: 'Sales & CRM',
    items: [
      ...(ENABLE_WHATSAPP
        ? [
          { label: 'WhatsApp Inbox', path: '/inbox', icon: MessageSquare },
          { label: 'WhatsApp Automation', path: '/whatsapp-automation', icon: Bot },
        ]
        : []),
      { label: 'Leads', path: '/leads', icon: UserPlus },
      { label: 'Customers', path: '/customers', icon: Users },
      { label: 'Follow-ups', path: '/follow-ups', icon: CalendarClock },
    ],
  },
  {
    title: 'Applications',
    items: [
      { label: 'All Applications', path: '/applications', icon: FolderKanban },
      { label: 'Review Queue', path: '/review', icon: CheckSquare },
    ],
  },
  {
    title: 'Services',
    items: [
      { label: 'MSME / Udyam', path: '/services/udyam', icon: FileCheck },
      { label: 'GST Registration', path: '/services/gst', icon: Building2 },
      ...(ENABLE_FIELD_MAPPING ? [{ label: 'Field Mapping', path: '/services/field-mapping', icon: GitFork }] : []),
    ],
  },
  {
    title: 'Documents',
    items: [
      { label: 'Document Library', path: '/documents', icon: FileText },
      ...(ENABLE_PROCESSING_QUEUE ? [{ label: 'Processing Queue', path: '/documents/queue', icon: FileStack }] : []),
    ],
  },
  {
    title: 'Payments',
    items: [
      { label: 'Payments', path: '/payments', icon: Wallet },
      { label: 'Quotes & Invoices', path: '/billing', icon: Receipt },
    ],
  },
  {
    title: 'Automation',
    items: [
      { label: 'Workflow Monitor', path: '/automation', icon: Workflow },
      { label: 'Human Checkpoints', path: '/automation/checkpoints', icon: ShieldAlert },
      { label: 'Run History', path: '/automation/runs', icon: History },
      { label: 'Failure Reconciliation', path: '/automation/reconciliation', icon: RefreshCw },
      { label: 'Recovery Panel', path: '/automation/recovery', icon: AlertOctagon },
    ],
  },
  {
    title: 'Team',
    items: [
      { label: 'Groups', path: '/team/groups', icon: Users },
      { label: 'Tasks', path: '/team/tasks', icon: ListTodo },
    ],
  },
  ...(ENABLE_REPORTS
    ? [
      {
        title: 'Reports',
        items: [{ label: 'Operational Reports', path: '/reports', icon: BarChart3 }],
      },
    ]
    : []),
  {
    title: 'Administration',
    items: [
      { label: 'Integrations', path: ADMIN_ROUTES.INTEGRATIONS, icon: Plug },
      { label: 'Users & Roles', path: ADMIN_ROUTES.USERS, icon: Users },
      {
        label: 'Employee Management',
        path: ADMIN_ROUTES.EMPLOYEE_MANAGEMENT,
        icon: Briefcase,
      },
      {
      label: 'User Requests',
      path: ADMIN_ROUTES.USER_REQUESTS,
      icon: ClipboardList,
     },
      { label: 'Settings', path: ADMIN_ROUTES.SETTINGS, icon: Settings },
      { label: 'Security & Retention', path: ADMIN_ROUTES.SECURITY, icon: ShieldCheck },
      { label: 'Audit Logs', path: ADMIN_ROUTES.AUDIT_LOGS, icon: ScrollText },
    ],
  },
];

export const futureServiceIcons = { gst: Building2, incorporation: Building2 };
export const fileLockIcon = FileLock2;
