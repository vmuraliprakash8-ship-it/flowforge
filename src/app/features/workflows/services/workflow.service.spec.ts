import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { Workflow, WorkflowFormValue } from '../models/workflow.models';
import { WorkflowService } from './workflow.service';

describe('WorkflowService', () => {
  let service: WorkflowService;
  let http: HttpTestingController;

  const value: WorkflowFormValue = {
    name: 'Team handoff',
    description: 'Notify the next team.',
    owner: 'Sam Rivera',
    status: 'draft',
  };
  const workflow: Workflow = {
    ...value,
    id: 'workflow-1',
    updatedAt: '2026-03-19T10:00:00.000Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(WorkflowService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lists workflows and accepts an empty list', async () => {
    const result = firstValueFrom(service.listWorkflows());
    const request = http.expectOne('/api/workflows');

    expect(request.request.method).toBe('GET');
    request.flush([workflow]);
    expect(await result).toEqual([workflow]);

    const emptyResult = firstValueFrom(service.listWorkflows());
    http.expectOne('/api/workflows').flush([]);
    expect(await emptyResult).toEqual([]);
  });

  it('creates, reads, updates, and deletes through the REST endpoints', async () => {
    const createdResult = firstValueFrom(service.createWorkflow(value));
    const createRequest = http.expectOne('/api/workflows');
    expect(createRequest.request.method).toBe('POST');
    expect(createRequest.request.body).toEqual(value);
    createRequest.flush(workflow);
    expect(await createdResult).toEqual(workflow);

    const getResult = firstValueFrom(service.getWorkflow(workflow.id));
    const getRequest = http.expectOne('/api/workflows/workflow-1');
    expect(getRequest.request.method).toBe('GET');
    getRequest.flush(workflow);
    expect(await getResult).toEqual(workflow);

    const updateResult = firstValueFrom(service.updateWorkflow(workflow.id, value));
    const updateRequest = http.expectOne('/api/workflows/workflow-1');
    expect(updateRequest.request.method).toBe('PUT');
    updateRequest.flush({ ...workflow, status: 'active' });
    expect((await updateResult).status).toBe('active');

    const deleteResult = firstValueFrom(service.deleteWorkflow(workflow.id));
    const deleteRequest = http.expectOne('/api/workflows/workflow-1');
    expect(deleteRequest.request.method).toBe('DELETE');
    deleteRequest.flush(null);
    await expectAsync(deleteResult).toBeResolvedTo(undefined);
  });

  it('rejects invalid API response bodies', async () => {
    const result = firstValueFrom(service.listWorkflows());
    http.expectOne('/api/workflows').flush([{ ...workflow, status: 'unknown' }]);

    await expectAsync(result).toBeRejectedWithError(
      'The workflows API returned an invalid workflow.',
    );
  });

  it('preserves not-found errors from the API', async () => {
    const result = firstValueFrom(service.getWorkflow('missing'));
    const request = http.expectOne('/api/workflows/missing');
    request.flush(
      { message: 'Workflow "missing" was not found.' },
      { status: 404, statusText: 'Not Found' },
    );

    await expectAsync(result).toBeRejected();
  });
});
