export type WorkflowStatus = 'active' | 'paused' | 'draft';

export interface Workflow {
  id: string;
  name: string;
  description: string;
  owner: string;
  status: WorkflowStatus;
  updatedAt: string;
}

export type WorkflowFormValue = Omit<Workflow, 'id' | 'updatedAt'>;

export function isWorkflow(value: unknown): value is Workflow {
  return (
    isRecord(value) &&
    typeof value['id'] === 'string' &&
    typeof value['name'] === 'string' &&
    typeof value['description'] === 'string' &&
    typeof value['owner'] === 'string' &&
    isWorkflowStatus(value['status']) &&
    typeof value['updatedAt'] === 'string'
  );
}

export function isWorkflowFormValue(value: unknown): value is WorkflowFormValue {
  return (
    isRecord(value) &&
    typeof value['name'] === 'string' &&
    value['name'].trim().length > 0 &&
    typeof value['description'] === 'string' &&
    typeof value['owner'] === 'string' &&
    value['owner'].trim().length > 0 &&
    isWorkflowStatus(value['status'])
  );
}

function isWorkflowStatus(value: unknown): value is WorkflowStatus {
  return value === 'active' || value === 'paused' || value === 'draft';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
