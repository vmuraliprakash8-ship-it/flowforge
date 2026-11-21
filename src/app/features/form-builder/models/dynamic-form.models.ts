export type DynamicFieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'dropdown'
  | 'checkbox'
  | 'radio'
  | 'date';

export interface DynamicFormField {
  id: string;
  type: DynamicFieldType;
  label: string;
  required: boolean;
  options?: string[];
}

export interface DynamicFormConfiguration {
  version: 1;
  title: string;
  fields: DynamicFormField[];
}

export const DYNAMIC_FIELD_TYPES: ReadonlyArray<{
  type: DynamicFieldType;
  label: string;
  icon: string;
}> = [
  { type: 'text', label: 'Text input', icon: 'short_text' },
  { type: 'textarea', label: 'Textarea', icon: 'notes' },
  { type: 'number', label: 'Number', icon: 'pin' },
  { type: 'dropdown', label: 'Dropdown', icon: 'arrow_drop_down_circle' },
  { type: 'checkbox', label: 'Checkbox', icon: 'check_box' },
  { type: 'radio', label: 'Radio', icon: 'radio_button_checked' },
  { type: 'date', label: 'Date picker', icon: 'calendar_today' },
];
