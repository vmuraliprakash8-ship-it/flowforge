import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  WorkflowBuilderConfiguration,
  isWorkflowBuilderConfiguration,
} from '../models/workflow-builder.models';

@Injectable({ providedIn: 'root' })
export class WorkflowBuilderApiService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/api/workflow-builder/configuration';

  getConfiguration(): Observable<WorkflowBuilderConfiguration | null> {
    return this.http.get<unknown>(this.endpoint).pipe(
      map((response) => {
        if (response === null) {
          return null;
        }
        if (!isWorkflowBuilderConfiguration(response)) {
          throw new Error('The workflow builder API returned an invalid configuration.');
        }
        return response;
      }),
    );
  }

  saveConfiguration(
    configuration: WorkflowBuilderConfiguration,
  ): Observable<WorkflowBuilderConfiguration> {
    return this.http.put<unknown>(this.endpoint, configuration).pipe(
      map((response) => {
        if (!isWorkflowBuilderConfiguration(response)) {
          throw new Error('The workflow builder API returned an invalid configuration.');
        }
        return response;
      }),
    );
  }
}
