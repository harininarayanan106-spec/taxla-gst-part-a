import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard, MessageSquare, UserPlus,Users,CalendarClock,FolderKanban, CheckSquare,FileText,Wallet,
  Receipt,Workflow, ShieldAlert,History,RefreshCw,UserCog,ListTodo,BarChart3,Plug,ShieldCheck,Settings,FileLock2,ScrollText,
  Briefcase,Building2,FileCheck,Bot,FileStack,GitFork,AlertOctagon,ClipboardList,} from 'lucide-react';
import {
  ENABLE_WHATSAPP, ENABLE_MSME_UDYAM, ENABLE_FIELD_MAPPING,
  ENABLE_PROCESSING_QUEUE, ENABLE_REPORTS,
  ENABLE_LEADS, ENABLE_FOLLOW_UPS, ENABLE_DOCUMENT_LIBRARY, ENABLE_CHECKPOINT_INBOX, ENABLE_INTEGRATIONS,
} from '@/config/features';

export type NavItem = {
  label: string;
  path: string;
  icon: LucideIcon;
  /** Optional sub-menu (opens with the arrow next to the item). */
  children?: { label: string; path: string }[];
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
      ...(ENABLE_LEADS ? [{ label: 'Leads', path: '/leads', icon: UserPlus }] : []),
      { label: 'Customers', path: '/customers', icon: Users },
      ...(ENABLE_FOLLOW_UPS ? [{ label: 'Follow-ups', path: '/follow-ups', icon: CalendarClock }] : []),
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
      {
        label: 'MSME / Udyam', path: '/services/udyam', icon: FileCheck,
        children: [
          { label: 'Overview', path: '/services/udyam' },
          { label: 'Application Data', path: '/services/udyam/data' },
        ],
      },
      { label: 'GST Registration', path: '/services/gst', icon: Building2 },
      ...(ENABLE_FIELD_MAPPING ? [{ label: 'Field Mapping', path: '/services/field-mapping', icon: GitFork }] : []),
    ],
  },
  {
    title: 'Documents',
    items: [
      ...(ENABLE_DOCUMENT_LIBRARY ? [{ label: 'Document Library', path: '/documents', icon: FileText }] : []),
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
      { label: 'Workflow Monitor', path: '/workflows', icon: Workflow },
      ...(ENABLE_CHECKPOINT_INBOX ? [{ label: 'Checkpoint Inbox', path: '/workflows/checkpoints', icon: ShieldAlert }] : []),
      { label: 'Automation Queue', path: '/workflows/queue', icon: ListTodo },
      { label: 'Run History', path: '/workflows/history', icon: History },
      { label: 'Outcome Reconciliation', path: '/workflows/reconciliation', icon: RefreshCw },
      { label: 'Recovery Panel', path: '/workflows/recovery', icon: AlertOctagon },
      { label: 'Workers & Portals', path: '/workflows/workers', icon: Plug },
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
      ...(ENABLE_INTEGRATIONS ? [{ label: 'Integrations', path: '/admin/integrations', icon: Plug }] : []),
      { label: 'Users & Roles', path: '/admin/users', icon: Users },
      {
        label: 'Employee Management',
        path: '/admin/employee-management',
        icon: Briefcase,
      },
      {
      label: 'User Requests',
      path: '/admin/user-requests',
      icon: ClipboardList,
     },
      { label: 'Settings', path: '/admin/settings', icon: Settings },
      { label: 'Security & Retention', path: '/admin/security', icon: ShieldCheck },
      { label: 'Audit Logs', path: '/admin/audit-logs', icon: ScrollText },
    ],
  },
];

export const futureServiceIcons = { gst: Building2, incorporation: Building2 };
export const fileLockIcon = FileLock2;
