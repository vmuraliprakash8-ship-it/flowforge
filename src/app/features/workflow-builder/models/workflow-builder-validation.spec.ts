import { WorkflowBuilderNode, WorkflowConnection, validateWorkflow } from './workflow-builder.models';

describe('validateWorkflow', () => {
  const nodes: WorkflowBuilderNode[] = [
    { id: 'start', type: 'start', label: 'Start', x: 0, y: 0, description: '', assignee: '', condition: '' },
    { id: 'task', type: 'task', label: 'Review request', x: 240, y: 0, description: '', assignee: 'Alex', condition: '' },
    { id: 'end', type: 'end', label: 'End', x: 480, y: 0, description: '', assignee: '', condition: '' },
  ];
  const connections: WorkflowConnection[] = [
    { id: 'edge-1', sourceId: 'start', targetId: 'task' },
    { id: 'edge-2', sourceId: 'task', targetId: 'end' },
  ];

  it('accepts a connected start, task, and end path', () => {
    expect(validateWorkflow(nodes, connections)).toEqual([]);
  });

  it('reports unreachable nodes and missing paths to an end', () => {
    const errors = validateWorkflow([...nodes, {
      id: 'orphan',
      type: 'approval',
      label: 'Orphan approval',
      x: 0,
      y: 180,
      description: '',
      assignee: '',
      condition: '',
    }], connections);

    expect(errors).toContain('Node "Orphan approval" is not reachable from Start.');
    expect(errors).toContain('Node "Orphan approval" has no path to an End node.');
  });

  it('requires both condition branches to be connected', () => {
    const conditionNodes: WorkflowBuilderNode[] = [
      nodes[0],
      { id: 'condition', type: 'condition', label: 'Is approved?', x: 200, y: 0, description: '', assignee: '', condition: 'approved' },
      nodes[1],
      nodes[2],
    ];
    const conditionConnections: WorkflowConnection[] = [
      { id: 'edge-1', sourceId: 'start', targetId: 'condition' },
      { id: 'edge-2', sourceId: 'condition', targetId: 'task', branch: 'Yes' },
      { id: 'edge-3', sourceId: 'task', targetId: 'end' },
    ];

    expect(validateWorkflow(conditionNodes, conditionConnections)).toContain(
      'Condition "Is approved?" must have exactly two outgoing branches.',
    );
  });
});
