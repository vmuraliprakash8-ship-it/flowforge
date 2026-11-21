import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DashboardMetric } from '../../models/dashboard.models';

export type DashboardMetricCardVariant = 'summary' | 'compact';

@Component({
  selector: 'app-dashboard-metric-card',
  imports: [MatIconModule],
  templateUrl: './dashboard-metric-card.component.html',
  styleUrl: './dashboard-metric-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardMetricCardComponent {
  readonly metric = input.required<DashboardMetric>();
  readonly variant = input<DashboardMetricCardVariant>('summary');
}
