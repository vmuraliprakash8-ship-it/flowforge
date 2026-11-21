import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormRecord, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { DynamicFormField } from '../../models/dynamic-form.models';

@Component({
  selector: 'app-dynamic-form-renderer',
  imports: [
    MatButtonModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatRadioModule,
    MatSelectModule,
    ReactiveFormsModule,
  ],
  templateUrl: './dynamic-form-renderer.component.html',
  styleUrl: './dynamic-form-renderer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DynamicFormRendererComponent implements OnChanges {
  @Input({ required: true }) fields: readonly DynamicFormField[] = [];
  @Input() submitLabel = 'Submit form';
  @Output() formSubmitted = new EventEmitter<Record<string, unknown>>();

  form = new FormRecord<FormControl<unknown>>({});

  ngOnChanges(): void {
    const controls: Record<string, FormControl<unknown>> = {};
    for (const field of this.fields) {
      const validators = field.required
        ? [field.type === 'checkbox' ? Validators.requiredTrue : Validators.required]
        : [];
      const initialValue: unknown =
        field.type === 'checkbox' ? false : field.type === 'number' || field.type === 'date' ? null : '';
      controls[field.id] = new FormControl<unknown>(initialValue, validators);
    }
    this.form = new FormRecord<FormControl<unknown>>(controls);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.formSubmitted.emit(this.form.getRawValue());
  }

  controlFor(id: string): FormControl<unknown> {
    return this.form.controls[id];
  }
}
