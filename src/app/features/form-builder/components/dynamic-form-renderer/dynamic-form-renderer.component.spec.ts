import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNativeDateAdapter } from '@angular/material/core';
import { DynamicFormField } from '../../models/dynamic-form.models';
import { DynamicFormRendererComponent } from './dynamic-form-renderer.component';

describe('DynamicFormRendererComponent', () => {
  let fixture: ComponentFixture<DynamicFormRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DynamicFormRendererComponent],
      providers: [provideNativeDateAdapter()],
    }).compileComponents();

    fixture = TestBed.createComponent(DynamicFormRendererComponent);
    const fields: DynamicFormField[] = [
      { id: 'name', type: 'text', label: 'Your name', required: true },
      { id: 'consent', type: 'checkbox', label: 'I agree', required: true },
    ];
    fixture.componentRef.setInput('fields', fields);
    fixture.detectChanges();
  });

  it('renders configured fields and blocks invalid required submissions', () => {
    const component = fixture.componentInstance;
    const submitSpy = spyOn(component.formSubmitted, 'emit');

    expect(fixture.nativeElement.textContent).toContain('Your name');
    expect(fixture.nativeElement.textContent).toContain('I agree');

    component.submit();

    expect(component.form.invalid).toBeTrue();
    expect(submitSpy).not.toHaveBeenCalled();
  });

  it('emits values after all required fields are valid', () => {
    const component = fixture.componentInstance;
    const submitSpy = spyOn(component.formSubmitted, 'emit');
    component.form.controls['name'].setValue('Morgan');
    component.form.controls['consent'].setValue(true);

    component.submit();

    expect(submitSpy).toHaveBeenCalledWith({ name: 'Morgan', consent: true });
  });
});
