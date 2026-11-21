import { Injectable } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Observable, delay, of, throwError } from 'rxjs';
import { MOCK_WORKFLOWS } from '../../features/workflows/data/mock-workflows';
import {
  Workflow,
  isWorkflow,
  isWorkflowFormValue,
} from '../../features/workflows/models/workflow.models';
import {
  WorkflowBuilderConfiguration,
  isWorkflowBuilderConfiguration,
} from '../../features/workflow-builder/models/workflow-builder.models';

const WORKFLOWS_STORAGE_KEY = 'flowforge.mock-api.workflows.v1';
const WORKFLOW_BUILDER_STORAGE_KEY = 'flowforge.workflow-builder.configuration.v1';

@Injectable({ providedIn: 'root' })
export class MockApiStore {
  private workflows: Workflow[] | null = null;
  private workflowConfiguration: WorkflowBuilderConfiguration | null = null;
  private workflowConfigurationLoaded = false;
  private nextWorkflowId = 0;
  private readonly responseDelayMs = 80;

  handle(request: HttpRequest<unknown>): Observable<HttpEvent<unknown>> {
    try {
      return of(this.route(request)).pipe(delay(this.responseDelayMs));
    } catch (error: unknown) {
      const response =
        error instanceof HttpErrorResponse
          ? error
          : this.apiError(500, error instanceof Error ? error.message : 'Mock API request failed.');
      return throwError(() => response);
    }
  }

  private route(request: HttpRequest<unknown>): HttpResponse<unknown> {
    const path = request.url.split('?')[0];
    if (path === '/api/workflows') {
      if (request.method === 'GET') {
        return this.response(this.getWorkflows().map((workflow) => ({ ...workflow })));
      }
      if (request.method === 'POST') {
        return this.createWorkflow(request.body);
      }
      return this.apiError(405, `Method ${request.method} is not allowed for workflows.`);
    }

    const workflowMatch = path.match(/^\/api\/workflows\/([^/]+)$/);
    if (workflowMatch) {
      const id = decodeURIComponent(workflowMatch[1]);
      if (request.method === 'GET') {
        const workflow = this.getWorkflows().find((item) => item.id === id);
        if (!workflow) {
          return this.apiError(404, `Workflow "${id}" was not found.`);
        }
        return this.response({ ...workflow });
      }
      if (request.method === 'PUT') {
        return this.updateWorkflow(id, request.body);
      }
      if (request.method === 'DELETE') {
        return this.deleteWorkflow(id);
      }
      return this.apiError(405, `Method ${request.method} is not allowed for workflows.`);
    }

    if (path === '/api/workflow-builder/configuration') {
      if (request.method === 'GET') {
        const configuration = this.getWorkflowConfiguration();
        return this.response(
          configuration
            ? {
                ...configuration,
                nodes: configuration.nodes.map((node) => ({ ...node })),
                connections: configuration.connections.map((connection) => ({ ...connection })),
              }
            : null,
        );
      }
      if (request.method === 'PUT') {
        return this.saveWorkflowConfiguration(request.body);
      }
      return this.apiError(405, `Method ${request.method} is not allowed for workflow configuration.`);
    }

    return this.apiError(404, `Mock API route "${path}" was not found.`);
  }

  private createWorkflow(body: unknown): HttpResponse<unknown> {
    if (!isWorkflowFormValue(body)) {
      return this.apiError(400, 'Workflow name, owner, and status are required.');
    }
    const workflow: Workflow = {
      ...body,
      id: this.createWorkflowId(),
      updatedAt: new Date().toISOString(),
    };
    const workflows = [workflow, ...this.getWorkflows()];
    this.persistWorkflows(workflows);
    this.workflows = workflows;
    return this.response({ ...workflow }, 201);
  }

  private updateWorkflow(id: string, body: unknown): HttpResponse<unknown> {
    if (!isWorkflowFormValue(body)) {
      return this.apiError(400, 'Workflow name, owner, and status are required.');
    }
    const workflows = this.getWorkflows();
    const index = workflows.findIndex((workflow) => workflow.id === id);
    if (index < 0) {
      return this.apiError(404, `Workflow "${id}" was not found.`);
    }
    const updatedWorkflow: Workflow = {
      ...body,
      id,
      updatedAt: new Date().toISOString(),
    };
    const updatedWorkflows = workflows.map((workflow, currentIndex) =>
      currentIndex === index ? updatedWorkflow : workflow,
    );
    this.persistWorkflows(updatedWorkflows);
    this.workflows = updatedWorkflows;
    return this.response({ ...updatedWorkflow });
  }

  private deleteWorkflow(id: string): HttpResponse<unknown> {
    const workflows = this.getWorkflows();
    if (!workflows.some((workflow) => workflow.id === id)) {
      return this.apiError(404, `Workflow "${id}" was not found.`);
    }
    const updatedWorkflows = workflows.filter((workflow) => workflow.id !== id);
    this.persistWorkflows(updatedWorkflows);
    this.workflows = updatedWorkflows;
    return this.response(null, 204);
  }

  private saveWorkflowConfiguration(body: unknown): HttpResponse<unknown> {
    if (!isWorkflowBuilderConfiguration(body)) {
      return this.apiError(400, 'Workflow configuration has an unsupported format.');
    }
    const configuration: WorkflowBuilderConfiguration = {
      version: 1,
      nodes: body.nodes.map((node) => ({ ...node })),
      connections: body.connections.map((connection) => ({ ...connection })),
    };
    this.persist(WORKFLOW_BUILDER_STORAGE_KEY, configuration, 'workflow configuration');
    this.workflowConfiguration = configuration;
    this.workflowConfigurationLoaded = true;
    return this.response(configuration);
  }

  private getWorkflows(): Workflow[] {
    if (this.workflows) {
      return this.workflows;
    }
    const stored = this.readStoredValue(WORKFLOWS_STORAGE_KEY, 'workflows');
    if (stored === null) {
      this.workflows = MOCK_WORKFLOWS.map((workflow) => ({ ...workflow }));
      return this.workflows;
    }
    if (!Array.isArray(stored) || !stored.every(isWorkflow)) {
      return this.apiError(500, 'Saved workflow data has an unsupported format.');
    }
    this.workflows = stored.map((workflow) => ({ ...workflow }));
    return this.workflows;
  }

  private getWorkflowConfiguration(): WorkflowBuilderConfiguration | null {
    if (this.workflowConfigurationLoaded) {
      return this.workflowConfiguration;
    }
    const stored = this.readStoredValue(WORKFLOW_BUILDER_STORAGE_KEY, 'workflow configuration');
    if (stored === null) {
      this.workflowConfigurationLoaded = true;
      return null;
    }
    if (!isWorkflowBuilderConfiguration(stored)) {
      return this.apiError(500, 'Saved workflow configuration has an unsupported format.');
    }
    this.workflowConfiguration = stored;
    this.workflowConfigurationLoaded = true;
    return this.workflowConfiguration;
  }

  private persistWorkflows(workflows: Workflow[]): void {
    this.persist(WORKFLOWS_STORAGE_KEY, workflows, 'workflows');
  }

  private persist(key: string, value: unknown, resource: string): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error: unknown) {
      const detail = error instanceof Error ? error.message : 'Browser storage is not available.';
      return this.apiError(500, `Could not save ${resource}: ${detail}`);
    }
  }

  private readStoredValue(key: string, resource: string): unknown | null {
    try {
      const value = localStorage.getItem(key);
      return value === null ? null : JSON.parse(value);
    } catch (error: unknown) {
      const detail = error instanceof Error ? error.message : 'Stored JSON is invalid.';
      return this.apiError(500, `Could not read ${resource}: ${detail}`);
    }
  }

  private createWorkflowId(): string {
    let id = '';
    do {
      id = `workflow-${Date.now()}-${++this.nextWorkflowId}`;
    } while (this.getWorkflows().some((workflow) => workflow.id === id));
    return id;
  }

  private response(body: unknown, status = 200): HttpResponse<unknown> {
    return new HttpResponse({ body, status });
  }

  private apiError(status: number, message: string): never {
    throw new HttpErrorResponse({
      error: { message },
      status,
      statusText: message,
    });
  }
}
