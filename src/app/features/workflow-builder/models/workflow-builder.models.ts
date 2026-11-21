export type WorkflowNodeType = 'start' | 'approval' | 'condition' | 'task' | 'end';
export type ConditionBranch = 'Yes' | 'No';

export interface WorkflowBuilderNode {
  id: string;
  type: WorkflowNodeType;
  label: string;
  x: number;
  y: number;
  description: string;
  assignee: string;
  condition: string;
}

export interface WorkflowConnection {
  id: string;
  sourceId: string;
  targetId: string;
  branch?: ConditionBranch;
}

export interface WorkflowBuilderConfiguration {
  version: 1;
  nodes: WorkflowBuilderNode[];
  connections: WorkflowConnection[];
}

export const WORKFLOW_NODE_TYPES: ReadonlyArray<{
  type: WorkflowNodeType;
  label: string;
  icon: string;
  description: string;
}> = [
  { type: 'start', label: 'Start', icon: 'play_circle', description: 'Workflow entry point' },
  { type: 'approval', label: 'Approval', icon: 'how_to_reg', description: 'Request a decision' },
  { type: 'condition', label: 'Condition', icon: 'alt_route', description: 'Branch on a rule' },
  { type: 'task', label: 'Task', icon: 'task_alt', description: 'Perform an action' },
  { type: 'end', label: 'End', icon: 'stop_circle', description: 'Workflow exit point' },
];

const WORKFLOW_NODE_TYPE_SET: ReadonlySet<string> = new Set(
  WORKFLOW_NODE_TYPES.map(({ type }) => type),
);

export function isWorkflowNodeType(value: unknown): value is WorkflowNodeType {
  return typeof value === 'string' && WORKFLOW_NODE_TYPE_SET.has(value);
}

export function isWorkflowBuilderConfiguration(
  value: unknown,
): value is WorkflowBuilderConfiguration {
  if (!isRecord(value) || value['version'] !== 1) {
    return false;
  }
  const nodes = value['nodes'];
  const connections = value['connections'];
  return (
    Array.isArray(nodes) &&
    nodes.every(isWorkflowBuilderNode) &&
    Array.isArray(connections) &&
    connections.every(isWorkflowConnection)
  );
}

export function validateWorkflow(
  nodes: readonly WorkflowBuilderNode[],
  connections: readonly WorkflowConnection[],
): string[] {
  const errors: string[] = [];
  const nodeIds = new Set<string>();
  const nodeById = new Map<string, WorkflowBuilderNode>();

  if (!nodes.length) {
    return ['Add a Start node and an End node to define the workflow.'];
  }

  for (const node of nodes) {
    if (nodeIds.has(node.id)) {
      errors.push(`Node id "${node.id}" is used more than once.`);
    }
    nodeIds.add(node.id);
    nodeById.set(node.id, node);
  }

  const starts = nodes.filter((node) => node.type === 'start');
  const ends = nodes.filter((node) => node.type === 'end');
  if (starts.length !== 1) {
    errors.push(`A workflow must have exactly one Start node (found ${starts.length}).`);
  }
  if (!ends.length) {
    errors.push('Add at least one End node.');
  }

  const outgoing = new Map<string, WorkflowConnection[]>();
  const incoming = new Map<string, WorkflowConnection[]>();
  const connectionKeys = new Set<string>();

  for (const connection of connections) {
    const source = nodeById.get(connection.sourceId);
    const target = nodeById.get(connection.targetId);
    if (!source || !target) {
      errors.push(`Connection "${connection.id}" refers to a missing node.`);
      continue;
    }
    if (source.id === target.id) {
      errors.push(`Node "${source.label}" cannot connect to itself.`);
      continue;
    }
    const connectionKey = `${connection.sourceId}->${connection.targetId}`;
    if (connectionKeys.has(connectionKey)) {
      errors.push(`Duplicate connection from "${source.label}" to "${target.label}".`);
      continue;
    }
    connectionKeys.add(connectionKey);

    if (source.type === 'end') {
      errors.push(`End node "${source.label}" cannot have outgoing connections.`);
    }
    if (target.type === 'start') {
      errors.push(`Start node "${target.label}" cannot have incoming connections.`);
    }
    outgoing.set(source.id, [...(outgoing.get(source.id) ?? []), connection]);
    incoming.set(target.id, [...(incoming.get(target.id) ?? []), connection]);
  }

  for (const node of nodes) {
    const outgoingCount = outgoing.get(node.id)?.length ?? 0;
    if (!node.label.trim()) {
      errors.push(`${node.type} node needs a name.`);
    }
    if (node.type === 'start' && outgoingCount !== 1) {
      errors.push(`Start node "${node.label}" must have exactly one outgoing connection.`);
    }
    if ((node.type === 'approval' || node.type === 'task') && outgoingCount !== 1) {
      const nodeTypeLabel = node.type === 'approval' ? 'Approval' : 'Task';
      errors.push(`${nodeTypeLabel} "${node.label}" must have exactly one outgoing connection.`);
    }
    if (node.type === 'condition' && outgoingCount !== 2) {
      errors.push(`Condition "${node.label}" must have exactly two outgoing branches.`);
    }
    if (node.type === 'condition' && outgoingCount === 2) {
      const branches = (outgoing.get(node.id) ?? []).map((connection) => connection.branch);
      if (!branches.includes('Yes') || !branches.includes('No')) {
        errors.push(`Condition "${node.label}" must have one Yes branch and one No branch.`);
      }
    }
  }

  if (starts.length === 1) {
    const reachable = traverse(starts[0].id, outgoing, 'targetId');
    for (const node of nodes) {
      if (!reachable.has(node.id)) {
        errors.push(`Node "${node.label}" is not reachable from Start.`);
      }
    }
  }

  if (ends.length) {
    const canReachEnd = traverse(
      ends.map((node) => node.id),
      incoming,
      'sourceId',
    );
    for (const node of nodes) {
      if (!canReachEnd.has(node.id)) {
        errors.push(`Node "${node.label}" has no path to an End node.`);
      }
    }
  }

  return errors;
}

function traverse(
  initialIds: string | string[],
  edgesByNode: ReadonlyMap<string, readonly WorkflowConnection[]>,
  nextId: 'sourceId' | 'targetId',
): Set<string> {
  const visited = new Set<string>();
  const pending = Array.isArray(initialIds) ? [...initialIds] : [initialIds];
  while (pending.length) {
    const currentId = pending.pop();
    if (!currentId || visited.has(currentId)) {
      continue;
    }
    visited.add(currentId);
    for (const edge of edgesByNode.get(currentId) ?? []) {
      pending.push(edge[nextId]);
    }
  }
  return visited;
}

function isWorkflowBuilderNode(value: unknown): value is WorkflowBuilderNode {
  return (
    isRecord(value) &&
    typeof value['id'] === 'string' &&
    isWorkflowNodeType(value['type']) &&
    typeof value['label'] === 'string' &&
    typeof value['x'] === 'number' &&
    Number.isFinite(value['x']) &&
    typeof value['y'] === 'number' &&
    Number.isFinite(value['y']) &&
    typeof value['description'] === 'string' &&
    typeof value['assignee'] === 'string' &&
    typeof value['condition'] === 'string'
  );
}

function isWorkflowConnection(value: unknown): value is WorkflowConnection {
  return (
    isRecord(value) &&
    typeof value['id'] === 'string' &&
    typeof value['sourceId'] === 'string' &&
    typeof value['targetId'] === 'string' &&
    (value['branch'] === undefined || value['branch'] === 'Yes' || value['branch'] === 'No')
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
