import { TaxlaApiError } from '@/services/api/types';

export function getTeamApiError(error: unknown, fallback: string): string {
  if (!(error instanceof TaxlaApiError)) {
    return error instanceof Error ? error.message : fallback;
  }

  switch (error.statusCode) {
    case 0:
      return 'Unable to connect to TAXLA. Check your connection and try again.';
    case 401:
      return 'Your session has expired. Sign in again to continue.';
    case 403:
      return error.message || 'You do not have permission to perform this action.';
    case 404:
      return 'This record no longer exists or is not available to your account.';
    case 409:
      return error.message || 'This change conflicts with existing assignments. Resolve them and retry.';
    case 422:
      return error.message || 'Some submitted information is invalid. Review the form and try again.';
    default:
      return error.statusCode >= 500
        ? 'The service is temporarily unavailable. Please try again later.'
        : error.message || fallback;
  }
}
