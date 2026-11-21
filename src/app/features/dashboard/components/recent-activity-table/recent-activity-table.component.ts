import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ActivityStatus, RecentActivity } from '../../models/dashboard.models';

@Component({
  selector: 'app-recent-activity-table',
  imports: [MatIconModule],
  templateUrl: './recent-activity-table.component.html',
  styleUrl: './recent-activity-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecentActivityTableComponent {
  @Input() activities: readonly RecentActivity[] = [];

  readonly statusLabels: Record<ActivityStatus, string> = {
    completed: 'Completed',
    running: 'In progress',
    attention: 'Needs attention',
  };
}
