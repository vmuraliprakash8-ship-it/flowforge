import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';

@Component({
  selector: 'app-delete-workflow-dialog',
  imports: [MatButtonModule, MatDialogModule],
  templateUrl: './delete-workflow-dialog.component.html',
  styleUrl: './delete-workflow-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeleteWorkflowDialogComponent {
  readonly workflowName = inject<{ workflowName: string }>(MAT_DIALOG_DATA).workflowName;
}
