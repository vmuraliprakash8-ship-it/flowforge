import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { DynamicFormField } from '../../models/dynamic-form.models';

@Component({
  selector: 'app-form-field-editor',
  imports: [
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
  ],
  templateUrl: './form-field-editor.component.html',
  styleUrl: './form-field-editor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormFieldEditorComponent {
  @Input({ required: true }) field!: DynamicFormField;
  @Input({ required: true }) typeLabel!: string;
  @Output() fieldChange = new EventEmitter<Partial<DynamicFormField>>();
  @Output() remove = new EventEmitter<void>();

  updateLabel(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      this.fieldChange.emit({ label: target.value });
    }
  }

  updateOptions(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      const options = target.value
        .split(',')
        .map((option) => option.trim())
        .filter((option) => option.length > 0);
      this.fieldChange.emit({ options });
    }
  }
}
