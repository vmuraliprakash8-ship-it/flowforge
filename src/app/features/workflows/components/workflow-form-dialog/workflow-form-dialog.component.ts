import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Workflow, WorkflowFormValue, WorkflowStatus } from '../../models/workflow.models';

export interface WorkflowFormDialogData {
  workflow?: Workflow;
}

@Component({
  selector: 'app-workflow-form-dialog',
  imports: [
    TitleCasePipe,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    ReactiveFormsModule,
  ],
  templateUrl: './workflow-form-dialog.component.html',
  styleUrl: './workflow-form-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkflowFormDialogComponent {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly dialogRef =
    inject<MatDialogRef<WorkflowFormDialogComponent, WorkflowFormValue | undefined>>(MatDialogRef);
  readonly data = inject<WorkflowFormDialogData>(MAT_DIALOG_DATA);
  readonly statuses: readonly WorkflowStatus[] = ['active', 'paused', 'draft'];
  readonly form = this.formBuilder.group({
    name: [
      this.data.workflow?.name ?? '',
      [Validators.required, Validators.pattern(/\S/), Validators.minLength(3), Validators.maxLength(60)],
    ],
    description: [this.data.workflow?.description ?? '', Validators.maxLength(240)],
    owner: [
      this.data.workflow?.owner ?? '',
      [Validators.required, Validators.pattern(/\S/), Validators.maxLength(50)],
    ],
    status: [this.data.workflow?.status ?? ('draft' as WorkflowStatus)],
  });

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.dialogRef.close(this.form.getRawValue());
  }
}
