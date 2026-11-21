import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { WorkflowBuilderConfiguration } from '../models/workflow-builder.models';
import { WorkflowBuilderApiService } from './workflow-builder-api.service';

describe('WorkflowBuilderApiService', () => {
  let service: WorkflowBuilderApiService;
  let http: HttpTestingController;

  const configuration: WorkflowBuilderConfiguration = {
    version: 1,
    nodes: [
      {
        id: 'start-1',
        type: 'start',
        label: 'Start',
        x: 32,
        y: 32,
        description: '',
        assignee: '',
        condition: '',
      },
    ],
    connections: [],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(WorkflowBuilderApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads an empty configuration when none has been saved', async () => {
    const result = firstValueFrom(service.getConfiguration());
    const request = http.expectOne('/api/workflow-builder/configuration');

    expect(request.request.method).toBe('GET');
    request.flush(null);
    expect(await result).toBeNull();
  });

  it('saves and validates a configuration', async () => {
    const result = firstValueFrom(service.saveConfiguration(configuration));
    const request = http.expectOne('/api/workflow-builder/configuration');

    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(configuration);
    request.flush(configuration);
    expect(await result).toEqual(configuration);
  });
});
