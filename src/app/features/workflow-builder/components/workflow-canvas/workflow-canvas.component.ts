import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, ViewChild, ElementRef } from '@angular/core';
import { CdkDragDrop, CdkDragEnd, DragDropModule } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  WorkflowBuilderNode,
  WorkflowConnection,
  WorkflowNodeType,
  WORKFLOW_NODE_TYPES,
  isWorkflowNodeType,
} from '../../models/workflow-builder.models';

type WorkflowDragData = WorkflowNodeType | string;

const NODE_WIDTH = 228;
const NODE_HEIGHT = 132;

@Component({
  selector: 'app-workflow-canvas',
  imports: [DragDropModule, MatButtonModule, MatIconModule],
  templateUrl: './workflow-canvas.component.html',
  styleUrl: './workflow-canvas.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkflowCanvasComponent {
  @ViewChild('workflowCanvas') private workflowCanvas?: ElementRef<HTMLElement>;

  @Input() nodes: WorkflowBuilderNode[] = [];
  @Input() connections: WorkflowConnection[] = [];
  @Input() selectedNodeId: string | null = null;
  @Input() pendingConnectionSourceId: string | null = null;

  @Output() nodeDropped = new EventEmitter<{
    type: WorkflowNodeType;
    position: { x: number; y: number };
  }>();
  @Output() nodePositionChanged = new EventEmitter<{ id: string; x: number; y: number }>();
  @Output() nodeActivated = new EventEmitter<string>();
  @Output() connectRequested = new EventEmitter<string>();
  @Output() connectionRemoved = new EventEmitter<string>();
  @Output() connectCancelled = new EventEmitter<string>();

  readonly canvasDropListIds = ['workflow-palette'];

  get canvasHeight(): number {
    const lowestNode = this.nodes.reduce(
      (lowest, node) => Math.max(lowest, node.y + NODE_HEIGHT + 32),
      680,
    );
    return lowestNode;
  }

  dropNode(
    event: CdkDragDrop<WorkflowBuilderNode[], WorkflowNodeType[], WorkflowDragData>,
  ): void {
    if (
      event.container.id !== 'workflow-canvas' ||
      event.previousContainer.id !== 'workflow-palette'
    ) {
      return;
    }
    if (!isWorkflowNodeType(event.item.data)) {
      return;
    }

    const canvas = this.workflowCanvas?.nativeElement;
    if (!canvas) {
      return;
    }
    const bounds = canvas.getBoundingClientRect();
    const pointer = this.pointerPosition(event.event);
    this.nodeDropped.emit({
      type: event.item.data,
      position: this.clampPosition(
        pointer.x - bounds.left - NODE_WIDTH / 2,
        pointer.y - bounds.top - NODE_HEIGHT / 2,
        canvas,
      ),
    });
  }

  finishNodeDrag(node: WorkflowBuilderNode, event: CdkDragEnd<WorkflowDragData>): void {
    const canvas = this.workflowCanvas?.nativeElement;
    if (!canvas) {
      return;
    }
    const dragPosition = event.source.getFreeDragPosition();
    const position = this.clampPosition(node.x + dragPosition.x, node.y + dragPosition.y, canvas);
    this.nodePositionChanged.emit({ id: node.id, ...position });
    event.source.reset();
  }

  connectorPath(connection: WorkflowConnection): string {
    const source = this.nodes.find((node) => node.id === connection.sourceId);
    const target = this.nodes.find((node) => node.id === connection.targetId);
    if (!source || !target) {
      return '';
    }
    if (target.x >= source.x + NODE_WIDTH) {
      const startX = source.x + NODE_WIDTH;
      const endX = target.x;
      const curve = Math.max(48, (endX - startX) / 2);
      return `M ${startX} ${source.y + NODE_HEIGHT / 2} C ${startX + curve} ${source.y + NODE_HEIGHT / 2}, ${endX - curve} ${target.y + NODE_HEIGHT / 2}, ${endX} ${target.y + NODE_HEIGHT / 2}`;
    }
    if (target.x + NODE_WIDTH <= source.x) {
      const startX = source.x;
      const endX = target.x + NODE_WIDTH;
      const curve = Math.max(48, (startX - endX) / 2);
      return `M ${startX} ${source.y + NODE_HEIGHT / 2} C ${startX - curve} ${source.y + NODE_HEIGHT / 2}, ${endX + curve} ${target.y + NODE_HEIGHT / 2}, ${endX} ${target.y + NODE_HEIGHT / 2}`;
    }
    const sourceCenterX = source.x + NODE_WIDTH / 2;
    const targetCenterX = target.x + NODE_WIDTH / 2;
    if (target.y >= source.y + NODE_HEIGHT) {
      const startY = source.y + NODE_HEIGHT;
      const endY = target.y;
      const curve = Math.max(48, (endY - startY) / 2);
      return `M ${sourceCenterX} ${startY} C ${sourceCenterX} ${startY + curve}, ${targetCenterX} ${endY - curve}, ${targetCenterX} ${endY}`;
    }
    const startY = source.y;
    const endY = target.y + NODE_HEIGHT;
    const curve = Math.max(48, (startY - endY) / 2);
    return `M ${sourceCenterX} ${startY} C ${sourceCenterX} ${startY - curve}, ${targetCenterX} ${endY + curve}, ${targetCenterX} ${endY}`;
  }

  connectorLabelPosition(connection: WorkflowConnection): { x: number; y: number } {
    const source = this.nodes.find((node) => node.id === connection.sourceId);
    const target = this.nodes.find((node) => node.id === connection.targetId);
    if (!source || !target) {
      return { x: 0, y: 0 };
    }
    const overlapsHorizontally =
      source.x < target.x + NODE_WIDTH && target.x < source.x + NODE_WIDTH;
    return overlapsHorizontally
      ? {
          x: (source.x + target.x + NODE_WIDTH) / 2,
          y: (source.y + target.y + NODE_HEIGHT) / 2,
        }
      : {
          x: (source.x + NODE_WIDTH / 2 + target.x + NODE_WIDTH / 2) / 2,
          y: (source.y + target.y + NODE_HEIGHT) / 2 - 8,
        };
  }

  connectionDescription(connection: WorkflowConnection): string {
    const source = this.nodes.find((node) => node.id === connection.sourceId);
    const target = this.nodes.find((node) => node.id === connection.targetId);
    return `Remove connection from ${source?.label ?? 'node'} to ${target?.label ?? 'node'}`;
  }

  nodeTypeLabel(type: WorkflowNodeType): string {
    return WORKFLOW_NODE_TYPES.find((metadata) => metadata.type === type)?.label ?? type;
  }

  nodeTypeIcon(type: WorkflowNodeType): string {
    return WORKFLOW_NODE_TYPES.find((metadata) => metadata.type === type)?.icon ?? 'circle';
  }

  nodeSummary(node: WorkflowBuilderNode): string {
    switch (node.type) {
      case 'start':
        return node.description || 'Workflow entry point';
      case 'approval':
        return node.assignee
          ? `Approver: ${node.assignee}`
          : node.description || 'Approval required';
      case 'condition':
        return node.condition || 'Evaluate condition';
      case 'task':
        return node.description || (node.assignee ? `Assigned to ${node.assignee}` : 'Task action');
      case 'end':
        return node.description || 'Workflow complete';
    }
  }

  outgoingCount(nodeId: string): number {
    return this.connections.filter((connection) => connection.sourceId === nodeId).length;
  }

  private clampPosition(
    x: number,
    y: number,
    canvas: HTMLElement,
  ): { x: number; y: number } {
    return {
      x: Math.max(12, Math.min(x, Math.max(12, canvas.clientWidth - NODE_WIDTH - 12))),
      y: Math.max(12, Math.min(y, Math.max(12, canvas.clientHeight - NODE_HEIGHT - 12))),
    };
  }

  private pointerPosition(event: MouseEvent | TouchEvent): { x: number; y: number } {
    if ('changedTouches' in event) {
      const touch = event.changedTouches.item(0);
      return touch ? { x: touch.clientX, y: touch.clientY } : { x: 0, y: 0 };
    }
    return { x: event.clientX, y: event.clientY };
  }
}
