import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RecentActivityTableComponent } from './recent-activity-table.component';

describe('RecentActivityTableComponent', () => {
  let fixture: ComponentFixture<RecentActivityTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecentActivityTableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RecentActivityTableComponent);
  });

  it('shows an empty state when there are no activities', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No recent activity');
    expect(fixture.nativeElement.querySelector('table')).toBeNull();
  });

  it('renders a typed activity row and its status', () => {
    fixture.componentInstance.activities = [
      {
        id: 'activity-test',
        title: 'Invoice approval started',
        description: 'Waiting for finance review',
        workflow: 'Invoice processing',
        actor: 'Jordan Kim',
        time: '14 min ago',
        status: 'running',
      },
    ];
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('In progress');
  });
});
