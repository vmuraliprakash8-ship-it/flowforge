import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MockApiStore } from './mock-api.store';

export const mockApiInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith('/api/')) {
    return next(request);
  }
  return inject(MockApiStore).handle(request);
};
