import { Badge } from '../../../components/ui';
import type { TaskPriority, TaskStatus } from '../types/tasks';

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To do',
  in_progress: 'In progress',
  blocked: 'Blocked',
  done: 'Done',
  cancelled: 'Cancelled',
};

const STATUS_VARIANTS: Record<TaskStatus, 'neutral' | 'info' | 'warning' | 'success' | 'error'> = {
  todo: 'neutral',
  in_progress: 'info',
  blocked: 'warning',
  done: 'success',
  cancelled: 'error',
};

const PRIORITY_VARIANTS: Record<TaskPriority, 'neutral' | 'info' | 'warning' | 'error'> = {
  low: 'neutral',
  medium: 'info',
  high: 'warning',
  urgent: 'error',
};

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return <Badge variant={STATUS_VARIANTS[status]} size="sm">{STATUS_LABELS[status]}</Badge>;
}

export function TaskPriorityBadge({ priority }: { priority: TaskPriority }) {
  return <Badge variant={PRIORITY_VARIANTS[priority]} size="sm">{priority[0].toUpperCase() + priority.slice(1)}</Badge>;
}
