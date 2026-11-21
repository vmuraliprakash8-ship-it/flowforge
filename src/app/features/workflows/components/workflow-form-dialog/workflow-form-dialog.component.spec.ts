import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { WorkflowFormDialogComponent } from './workflow-form-dialog.component';

describe('WorkflowFormDialogComponent', () => {
  let fixture: ComponentFixture<WorkflowFormDialogComponent>;
  let close: jasmine.Spy;

  beforeEach(async () => {
    close = jasmine.createSpy('close');
    await TestBed.configureTestingModule({
      imports: [WorkflowFormDialogComponent],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: {} },
        { provide: MatDialogRef, useValue: { close } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkflowFormDialogComponent);
    fixture.detectChanges();
  });

  it('rejects whitespace-only workflow names and owners', () => {
    const component = fixture.componentInstance;
    component.form.controls.name.setValue('   ');
    component.form.controls.owner.setValue('  ');

    component.save();
    fixture.detectChanges();

    expect(component.form.controls.name.hasError('pattern')).toBeTrue();
    expect(component.form.controls.owner.hasError('pattern')).toBeTrue();
    expect(fixture.nativeElement.textContent).toContain('A workflow name cannot be blank.');
    expect(fixture.nativeElement.textContent).toContain('An owner cannot be blank.');
    expect(close).not.toHaveBeenCalled();
  });
});
