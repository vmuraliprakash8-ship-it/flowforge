import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Observable, finalize } from 'rxjs';
import { getApiErrorMessage } from '../../../core/api/api-error';
import { WorkflowFormDialogComponent } from '../components/workflow-form-dialog/workflow-form-dialog.component';
import { DeleteWorkflowDialogComponent } from '../components/delete-workflow-dialog/delete-workflow-dialog.component';
import { Workflow, WorkflowFormValue, WorkflowStatus } from '../models/workflow.models';
import { WorkflowService } from '../services/workflow.service';

interface WorkflowFilter {
  query: string;
  status: WorkflowStatus | 'all';
}

@Component({
  selector: 'app-workflows-page',
  imports: [
    DatePipe,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatSelectModule,
    MatTableModule,
    ReactiveFormsModule,
  ],
  templateUrl: './workflows-page.component.html',
  styleUrl: './workflows-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkflowsPageComponent implements OnInit, AfterViewInit {
  private readonly workflowService = inject(WorkflowService);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);

  @ViewChild(MatPaginator) private paginator!: MatPaginator;

  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly statusControl = new FormControl<WorkflowStatus | 'all'>('all', { nonNullable: true });
  readonly statuses: readonly WorkflowStatus[] = ['active', 'paused', 'draft'];
  readonly displayedColumns = ['workflow', 'status', 'owner', 'updatedAt', 'actions'];
  readonly dataSource = new MatTableDataSource<Workflow>([]);
  readonly statusLabels: Record<WorkflowStatus, string> = {
    active: 'Active',
    paused: 'Paused',
    draft: 'Draft',
  };
  readonly errorMessage = signal('');
  readonly isLoading = signal(true);
  readonly isSaving = signal(false);

  statusLabel(status: WorkflowStatus): string {
    return this.statusLabels[status];
  }

  constructor() {
    this.dataSource.filterPredicate = (workflow, filter) => {
      const { query, status } = JSON.parse(filter) as WorkflowFilter;
      const matchesStatus = status === 'all' || workflow.status === status;
      const searchableText =
        `${workflow.name} ${workflow.description} ${workflow.owner}`.toLocaleLowerCase();
      return matchesStatus && searchableText.includes(query);
    };
  }

  ngOnInit(): void {
    this.refreshWorkflows();

    this.searchControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.applyFilters());
    this.statusControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.applyFilters());
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  openCreateDialog(): void {
    this.openWorkflowDialog();
  }

  retryLoad(): void {
    this.refreshWorkflows();
  }

  openEditDialog(workflow: Workflow): void {
    this.openWorkflowDialog(workflow);
  }

  confirmDelete(workflow: Workflow): void {
    this.dialog
      .open(DeleteWorkflowDialogComponent, {
        width: '420px',
        data: { workflowName: workflow.name },
      })
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((confirmed: boolean | undefined) => {
        if (!confirmed) {
          return;
        }
        this.performMutation(this.workflowService.deleteWorkflow(workflow.id));
      });
  }

  private openWorkflowDialog(workflow?: Workflow): void {
    this.dialog
      .open(WorkflowFormDialogComponent, {
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
        data: { workflow },
      })
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: WorkflowFormValue | undefined) => {
        if (!value) {
          return;
        }
        const request = workflow
          ? this.workflowService.updateWorkflow(workflow.id, value)
          : this.workflowService.createWorkflow(value);
        this.performMutation(request);
      });
  }

  private applyFilters(): void {
    const filter: WorkflowFilter = {
      query: this.searchControl.value.trim().toLocaleLowerCase(),
      status: this.statusControl.value,
    };
    this.dataSource.filter = JSON.stringify(filter);
    this.paginator?.firstPage();
  }

  private refreshWorkflows(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.workflowService
      .listWorkflows()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (workflows) => (this.dataSource.data = workflows),
        error: (error: unknown) => this.showError(error),
      });
  }

  private performMutation(request: Observable<unknown>): void {
    if (this.isSaving()) {
      return;
    }
    this.isSaving.set(true);
    request
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSaving.set(false)),
      )
      .subscribe({
        next: () => this.refreshWorkflows(),
        error: (error: unknown) => this.showError(error),
      });
  }

  private showError(error: unknown): void {
    this.errorMessage.set(
      getApiErrorMessage(error, 'Something went wrong while updating workflows.'),
    );
  }
}
