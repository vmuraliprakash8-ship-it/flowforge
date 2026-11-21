import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNativeDateAdapter } from '@angular/material/core';
import { FormBuilderPageComponent } from './form-builder-page.component';

describe('FormBuilderPageComponent', () => {
  let fixture: ComponentFixture<FormBuilderPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormBuilderPageComponent],
      providers: [provideNativeDateAdapter()],
    }).compileComponents();

    fixture = TestBed.createComponent(FormBuilderPageComponent);
    fixture.detectChanges();
  });

  it('starts a JSON download and removes its temporary anchor', () => {
    spyOn(URL, 'createObjectURL').and.returnValue('blob:form-configuration');
    const click = spyOn(HTMLAnchorElement.prototype, 'click');
    const component = fixture.componentInstance;

    component.saveConfiguration();

    expect(click).toHaveBeenCalled();
    expect(document.querySelector('a[download="untitled-form.json"]')).toBeNull();
    expect(component.exportMessage()).toBe('Download started: untitled-form.json');
    expect(component.exportMessageIsError()).toBeFalse();
  });

  it('surfaces browser download setup errors', () => {
    spyOn(URL, 'createObjectURL').and.throwError('Downloads are unavailable.');
    const component = fixture.componentInstance;

    component.saveConfiguration();

    expect(component.exportMessageIsError()).toBeTrue();
    expect(component.exportMessage()).toContain('Could not export the form configuration.');
  });
});
