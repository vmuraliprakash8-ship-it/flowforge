import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { DynamicFormRendererComponent } from '../components/dynamic-form-renderer/dynamic-form-renderer.component';
import { FormFieldEditorComponent } from '../components/form-field-editor/form-field-editor.component';
import {
  DYNAMIC_FIELD_TYPES,
  DynamicFieldType,
  DynamicFormConfiguration,
  DynamicFormField,
} from '../models/dynamic-form.models';

@Component({
  selector: 'app-form-builder-page',
  imports: [
    DynamicFormRendererComponent,
    FormFieldEditorComponent,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
  ],
  templateUrl: './form-builder-page.component.html',
  styleUrl: './form-builder-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormBuilderPageComponent {
  private nextFieldId = 0;

  readonly fieldTypes = DYNAMIC_FIELD_TYPES;
  readonly fields = signal<DynamicFormField[]>([]);
  readonly formTitle = signal('Untitled form');
  readonly isPreview = signal(false);
  readonly submittedValues = signal<string | null>(null);
  readonly exportMessage = signal('');
  readonly exportMessageIsError = signal(false);

  addField(type: DynamicFieldType): void {
    const typeLabel = this.fieldTypes.find((fieldType) => fieldType.type === type)?.label ?? 'Field';
    const field: DynamicFormField = {
      id: `field-${Date.now()}-${++this.nextFieldId}`,
      type,
      label: `${typeLabel} ${this.fields().length + 1}`,
      required: false,
      ...(type === 'dropdown' || type === 'radio' ? { options: ['Option 1', 'Option 2'] } : {}),
    };
    this.fields.update((fields) => [...fields, field]);
    this.markConfigurationChanged();
  }

  updateField(id: string, changes: Partial<DynamicFormField>): void {
    this.fields.update((fields) =>
      fields.map((field) => (field.id === id ? { ...field, ...changes } : field)),
    );
    this.markConfigurationChanged();
  }

  removeField(id: string): void {
    this.fields.update((fields) => fields.filter((field) => field.id !== id));
    this.markConfigurationChanged();
  }

  updateTitle(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      this.formTitle.set(target.value);
      this.markConfigurationChanged();
    }
  }

  togglePreview(): void {
    this.isPreview.update((preview) => !preview);
    this.submittedValues.set(null);
  }

  saveConfiguration(): void {
    const configuration: DynamicFormConfiguration = {
      version: 1,
      title: this.formTitle().trim() || 'Untitled form',
      fields: this.fields().map((field) => ({ ...field, options: field.options?.slice() })),
    };
    try {
      const contents = JSON.stringify(configuration, null, 2);
      const blob = new Blob([contents], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${this.fileName(configuration.title)}.json`;
      link.style.display = 'none';

      try {
        document.body.append(link);
        link.click();
        this.exportMessageIsError.set(false);
        this.exportMessage.set(`Download started: ${link.download}`);
      } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (error: unknown) {
      this.exportMessageIsError.set(true);
      const detail = error instanceof Error ? error.message : 'Browser download is unavailable.';
      this.exportMessage.set(`Could not export the form configuration. ${detail}`);
    }
  }

  showSubmittedValues(values: Record<string, unknown>): void {
    this.submittedValues.set(JSON.stringify(values, null, 2));
  }

  fieldTypeLabel(type: DynamicFieldType): string {
    return this.fieldTypes.find((fieldType) => fieldType.type === type)?.label ?? 'Field';
  }

  private fileName(title: string): string {
    const fileName = title
      .toLocaleLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    return fileName || 'form-configuration';
  }

  private markConfigurationChanged(): void {
    this.submittedValues.set(null);
    this.exportMessage.set('');
    this.exportMessageIsError.set(false);
  }
}
