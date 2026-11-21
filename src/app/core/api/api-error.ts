import { HttpErrorResponse } from '@angular/common/http';

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    const body = error.error;
    if (typeof body === 'object' && body !== null && 'message' in body) {
      const message = body['message'];
      if (typeof message === 'string' && message.length > 0) {
        return message;
      }
    }
    if (error.status === 0) {
      return 'The API could not be reached. Check the connection and try again.';
    }
    return `${fallback} (HTTP ${error.status}).`;
  }
  return error instanceof Error ? error.message : fallback;
}
