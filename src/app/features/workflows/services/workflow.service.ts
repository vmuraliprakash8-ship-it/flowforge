import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  Workflow,
  WorkflowFormValue,
  isWorkflow,
} from '../models/workflow.models';

@Injectable({ providedIn: 'root' })
export class WorkflowService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/api/workflows';

  listWorkflows(): Observable<Workflow[]> {
    return this.http.get<unknown>(this.endpoint).pipe(
      map((response) => {
        if (!Array.isArray(response)) {
          throw new Error('The workflows API returned an invalid list.');
        }
        const workflows = response.filter(isWorkflow);
        if (workflows.length !== response.length) {
          throw new Error('The workflows API returned an invalid workflow.');
        }
        return workflows.map((workflow) => ({ ...workflow }));
      }),
    );
  }

  getWorkflow(id: string): Observable<Workflow> {
    return this.http
      .get<unknown>(`${this.endpoint}/${encodeURIComponent(id)}`)
      .pipe(map((response) => this.requireWorkflow(response)));
  }

  createWorkflow(value: WorkflowFormValue): Observable<Workflow> {
    return this.http
      .post<unknown>(this.endpoint, value)
      .pipe(map((response) => this.requireWorkflow(response)));
  }

  updateWorkflow(id: string, value: WorkflowFormValue): Observable<Workflow> {
    return this.http
      .put<unknown>(`${this.endpoint}/${encodeURIComponent(id)}`, value)
      .pipe(map((response) => this.requireWorkflow(response)));
  }

  deleteWorkflow(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.endpoint}/${encodeURIComponent(id)}`)
      .pipe(map(() => undefined));
  }

  private requireWorkflow(response: unknown): Workflow {
    if (!isWorkflow(response)) {
      throw new Error('The workflows API returned an invalid workflow.');
    }
    return { ...response };
  }
}
