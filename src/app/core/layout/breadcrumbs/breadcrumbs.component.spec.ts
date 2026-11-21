import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { BreadcrumbsComponent } from './breadcrumbs.component';

@Component({
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Default,
  template: '',
})
class TestRouteComponent {}

describe('BreadcrumbsComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BreadcrumbsComponent],
      providers: [
        provideRouter([
          { path: 'dashboard', component: TestRouteComponent, data: { breadcrumb: 'Dashboard' } },
        ]),
      ],
    }).compileComponents();
  });

  it('renders the active route breadcrumb', async () => {
    const fixture = TestBed.createComponent(BreadcrumbsComponent);
    await TestBed.inject(Router).navigateByUrl('/dashboard');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Dashboard');
  });
});
