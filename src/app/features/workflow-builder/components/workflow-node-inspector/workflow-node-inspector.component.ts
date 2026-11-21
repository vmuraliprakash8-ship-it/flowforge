import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { WorkflowBuilderNode } from '../../models/workflow-builder.models';

type EditableNodeProperty = 'label' | 'description' | 'assignee' | 'condition';

@Component({
  selector: 'app-workflow-node-inspector',
  imports: [MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule],
  templateUrl: './workflow-node-inspector.component.html',
  styleUrl: './workflow-node-inspector.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkflowNodeInspectorComponent {
  @Input() node: WorkflowBuilderNode | null = null;
  @Output() nodeChange = new EventEmitter<WorkflowBuilderNode>();
  @Output() removeNode = new EventEmitter<string>();

  updateProperty(property: EditableNodeProperty, event: Event): void {
    const target = event.target;
    if (!this.node || !(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) {
      return;
    }
    this.nodeChange.emit({ ...this.node, [property]: target.value });
  }
}
