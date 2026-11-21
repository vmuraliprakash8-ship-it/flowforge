import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { getApiErrorMessage } from '../../../core/api/api-error';
import { WorkflowCanvasComponent } from '../components/workflow-canvas/workflow-canvas.component';
import { WorkflowNodeInspectorComponent } from '../components/workflow-node-inspector/workflow-node-inspector.component';
import { WorkflowBuilderApiService } from '../services/workflow-builder-api.service';
import {
  ConditionBranch,
  WorkflowBuilderConfiguration,
  WorkflowBuilderNode,
  WorkflowConnection,
  WorkflowNodeType,
  WORKFLOW_NODE_TYPES,
  validateWorkflow,
} from '../models/workflow-builder.models';

@Component({
  selector: 'app-workflow-builder-page',
  imports: [
    DragDropModule,
    MatButtonModule,
    MatIconModule,
    WorkflowCanvasComponent,
    WorkflowNodeInspectorComponent,
  ],
  templateUrl: './workflow-builder-page.component.html',
  styleUrl: './workflow-builder-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkflowBuilderPageComponent implements OnInit {
  private readonly workflowBuilderApi = inject(WorkflowBuilderApiService);
  private readonly destroyRef = inject(DestroyRef);
  private nextNodeId = 0;
  private nextConnectionId = 0;

  readonly nodeTypes = WORKFLOW_NODE_TYPES;
  readonly paletteData = WORKFLOW_NODE_TYPES.map(({ type }) => type);
  readonly paletteDropListIds = ['workflow-canvas'];
  readonly nodes = signal<WorkflowBuilderNode[]>([]);
  readonly connections = signal<WorkflowConnection[]>([]);
  readonly selectedNodeId = signal<string | null>(null);
  readonly pendingConnectionSourceId = signal<string | null>(null);
  readonly hasSavedConfiguration = signal(false);
  readonly isLoading = signal(true);
  readonly isSaving = signal(false);
  readonly message = signal('');
  readonly messageIsError = signal(false);
  readonly selectedNode = computed(
    () => this.nodes().find((node) => node.id === this.selectedNodeId()) ?? null,
  );
  readonly validationErrors = computed(() => validateWorkflow(this.nodes(), this.connections()));

  ngOnInit(): void {
    this.workflowBuilderApi
      .getConfiguration()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (configuration) => this.hasSavedConfiguration.set(configuration !== null),
        error: (error: unknown) => {
          this.hasSavedConfiguration.set(false);
          this.announce(
            getApiErrorMessage(error, 'Could not check for a saved workflow.'),
            true,
          );
        },
      });
  }

  canAddNode(type: WorkflowNodeType): boolean {
    return type !== 'start' || !this.nodes().some((node) => node.type === 'start');
  }

  addNode(type: WorkflowNodeType, position?: { x: number; y: number }): void {
    if (!this.canAddNode(type)) {
      this.announce('A workflow can have only one Start node.', true);
      return;
    }
    const typeLabel = this.nodeTypeLabel(type);
    const sameTypeCount = this.nodes().filter((node) => node.type === type).length;
    const nextPosition = position ?? this.defaultPosition();
    const node: WorkflowBuilderNode = {
      id: `workflow-node-${Date.now()}-${++this.nextNodeId}`,
      type,
      label: `${typeLabel}${sameTypeCount ? ` ${sameTypeCount + 1}` : ''}`,
      x: nextPosition.x,
      y: nextPosition.y,
      description: '',
      assignee: '',
      condition: '',
    };
    this.nodes.update((nodes) => [...nodes, node]);
    this.selectedNodeId.set(node.id);
    this.announce(`${typeLabel} node added.`);
  }

  updateNodePosition(position: { id: string; x: number; y: number }): void {
    this.nodes.update((nodes) =>
      nodes.map((node) =>
        node.id === position.id ? { ...node, x: position.x, y: position.y } : node,
      ),
    );
  }

  activateNode(nodeId: string): void {
    const sourceId = this.pendingConnectionSourceId();
    if (!sourceId) {
      this.selectedNodeId.set(nodeId);
      this.message.set('');
      return;
    }
    if (sourceId === nodeId) {
      this.pendingConnectionSourceId.set(null);
      this.announce('Connection cancelled.');
      return;
    }
    this.connectNodes(sourceId, nodeId);
  }

  beginConnection(nodeId: string): void {
    const node = this.nodes().find((candidate) => candidate.id === nodeId);
    if (!node || !this.canConnectFrom(node)) {
      this.announce('This node has no available outgoing connections.', true);
      return;
    }
    this.selectedNodeId.set(nodeId);
    this.pendingConnectionSourceId.set(nodeId);
    this.announce(
      node.type === 'condition'
        ? 'Select the next node for the Yes branch, then select another node for No.'
        : 'Select a target node on the canvas.',
    );
  }

  canConnectFrom(node: WorkflowBuilderNode): boolean {
    if (node.type === 'end') {
      return false;
    }
    const outgoingCount = this.connections().filter(
      (connection) => connection.sourceId === node.id,
    ).length;
    const maximum = node.type === 'condition' ? 2 : 1;
    return outgoingCount < maximum;
  }

  updateNode(updatedNode: WorkflowBuilderNode): void {
    this.nodes.update((nodes) =>
      nodes.map((node) => (node.id === updatedNode.id ? updatedNode : node)),
    );
  }

  removeNode(nodeId: string): void {
    const node = this.nodes().find((candidate) => candidate.id === nodeId);
    this.nodes.update((nodes) => nodes.filter((candidate) => candidate.id !== nodeId));
    this.connections.update((connections) =>
      connections.filter(
        (connection) => connection.sourceId !== nodeId && connection.targetId !== nodeId,
      ),
    );
    if (this.selectedNodeId() === nodeId) {
      this.selectedNodeId.set(null);
    }
    if (this.pendingConnectionSourceId() === nodeId) {
      this.pendingConnectionSourceId.set(null);
    }
    this.announce(node ? `${node.label} removed.` : 'Node removed.');
  }

  removeConnection(connectionId: string): void {
    this.connections.update((connections) =>
      connections.filter((connection) => connection.id !== connectionId),
    );
    this.announce('Connection removed.');
  }

  saveConfiguration(): void {
    if (this.isSaving() || this.isLoading()) {
      return;
    }
    const configuration: WorkflowBuilderConfiguration = {
      version: 1,
      nodes: this.nodes().map((node) => ({ ...node })),
      connections: this.connections().map((connection) => ({ ...connection })),
    };
    this.isSaving.set(true);
    this.workflowBuilderApi
      .saveConfiguration(configuration)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSaving.set(false)),
      )
      .subscribe({
        next: () => {
          this.hasSavedConfiguration.set(true);
          const issueCount = this.validationErrors().length;
          this.announce(
            issueCount
              ? `Draft saved with ${issueCount} validation issue${issueCount === 1 ? '' : 's'}.`
              : 'Valid workflow saved.',
          );
        },
        error: (error: unknown) =>
          this.announce(
            getApiErrorMessage(error, 'Could not save the workflow configuration.'),
            true,
          ),
      });
  }

  loadConfiguration(): void {
    if (this.isLoading() || this.isSaving()) {
      return;
    }
    this.isLoading.set(true);
    this.workflowBuilderApi
      .getConfiguration()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (configuration) => {
          if (!configuration) {
            this.hasSavedConfiguration.set(false);
            this.announce('No saved workflow configuration was found.', true);
            return;
          }
          this.nodes.set(configuration.nodes.map((node) => ({ ...node })));
          this.connections.set(configuration.connections.map((connection) => ({ ...connection })));
          this.selectedNodeId.set(null);
          this.pendingConnectionSourceId.set(null);
          this.announce('Workflow configuration loaded.');
        },
        error: (error: unknown) =>
          this.announce(
            getApiErrorMessage(error, 'Could not load the saved workflow configuration.'),
            true,
          ),
      });
  }

  nodeTypeLabel(type: WorkflowNodeType): string {
    return this.nodeTypes.find((metadata) => metadata.type === type)?.label ?? type;
  }

  private connectNodes(sourceId: string, targetId: string): void {
    const source = this.nodes().find((node) => node.id === sourceId);
    const target = this.nodes().find((node) => node.id === targetId);
    if (!source || !target) {
      this.pendingConnectionSourceId.set(null);
      this.announce('Could not connect nodes because one is no longer on the canvas.', true);
      return;
    }
    if (source.type === 'end' || target.type === 'start') {
      this.announce('Connections must flow out of Start and into End nodes.', true);
      return;
    }
    if (
      this.connections().some(
        (connection) => connection.sourceId === sourceId && connection.targetId === targetId,
      )
    ) {
      this.announce('These nodes are already connected.', true);
      return;
    }
    if (!this.canConnectFrom(source)) {
      this.announce(
        source.type === 'condition'
          ? 'A condition can have only two outgoing branches.'
          : `${this.nodeTypeLabel(source.type)} nodes can have only one outgoing connection.`,
        true,
      );
      return;
    }

    const usedBranches = this.connections()
      .filter((connection) => connection.sourceId === sourceId)
      .map((connection) => connection.branch);
    const branch: ConditionBranch | undefined =
      source.type === 'condition'
        ? usedBranches.includes('Yes')
          ? 'No'
          : 'Yes'
        : undefined;
    const connection: WorkflowConnection = {
      id: `workflow-connection-${Date.now()}-${++this.nextConnectionId}`,
      sourceId,
      targetId,
      ...(branch ? { branch } : {}),
    };
    this.connections.update((connections) => [...connections, connection]);
    this.pendingConnectionSourceId.set(null);
    this.selectedNodeId.set(targetId);
    this.announce(
      `Connected ${source.label} to ${target.label}${branch ? ` (${branch})` : ''}.`,
    );
  }

  private defaultPosition(): { x: number; y: number } {
    const column = this.nodes().length % 2;
    const row = Math.floor(this.nodes().length / 2);
    return { x: 32 + column * 250, y: 32 + row * 168 };
  }

  private announce(message: string, isError = false): void {
    this.message.set(message);
    this.messageIsError.set(isError);
  }

}
