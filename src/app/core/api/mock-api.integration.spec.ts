import { HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { mockApiInterceptor } from './mock-api.interceptor';
import { WorkflowBuilderConfiguration } from '../../features/workflow-builder/models/workflow-builder.models';
import { WorkflowBuilderApiService } from '../../features/workflow-builder/services/workflow-builder-api.service';
import { WorkflowFormValue } from '../../features/workflows/models/workflow.models';
import { WorkflowService } from '../../features/workflows/services/workflow.service';

describe('Mock API integration', () => {
  const workflowsKey = 'flowforge.mock-api.workflows.v1';
  const configurationKey = 'flowforge.workflow-builder.configuration.v1';

  beforeEach(() => {
    localStorage.removeItem(workflowsKey);
    localStorage.removeItem(configurationKey);
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([mockApiInterceptor]))],
    });
  });

  afterEach(() => {
    localStorage.removeItem(workflowsKey);
    localStorage.removeItem(configurationKey);
  });

  it('persists workflow CRUD through the mock REST endpoints', async () => {
    const service = TestBed.inject(WorkflowService);
    const initial = await firstValueFrom(service.listWorkflows());
    const value: WorkflowFormValue = {
      name: 'API-backed handoff',
      description: 'Move work between teams.',
      owner: 'Sam Rivera',
      status: 'draft',
    };

    const created = await firstValueFrom(service.createWorkflow(value));
    expect(created.name).toBe(value.name);
    expect((await firstValueFrom(service.listWorkflows())).length).toBe(initial.length + 1);

    const updated = await firstValueFrom(
      service.updateWorkflow(created.id, { ...value, status: 'active' }),
    );
    expect(updated.status).toBe('active');

    await firstValueFrom(service.deleteWorkflow(created.id));
    expect((await firstValueFrom(service.listWorkflows())).length).toBe(initial.length);
  });

  it('returns an empty list and a typed not-found error', async () => {
    localStorage.setItem(workflowsKey, '[]');
    const service = TestBed.inject(WorkflowService);

    expect(await firstValueFrom(service.listWorkflows())).toEqual([]);
    const error = await firstValueFrom(service.getWorkflow('missing')).then(
      () => null,
      (reason: unknown) => reason,
    );
    expect(error instanceof HttpErrorResponse).toBeTrue();
    if (error instanceof HttpErrorResponse) {
      expect(error.status).toBe(404);
      expect(error.error.message).toBe('Workflow "missing" was not found.');
    }
  });

  it('saves and reloads workflow-builder configuration', async () => {
    const service = TestBed.inject(WorkflowBuilderApiService);
    const configuration: WorkflowBuilderConfiguration = {
      version: 1,
      nodes: [],
      connections: [],
    };

    expect(await firstValueFrom(service.getConfiguration())).toBeNull();
    await firstValueFrom(service.saveConfiguration(configuration));
    expect(await firstValueFrom(service.getConfiguration())).toEqual(configuration);
  });
});
