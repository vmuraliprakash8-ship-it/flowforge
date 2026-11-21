import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { timer } from 'rxjs';
import { DashboardChartsComponent } from '../components/dashboard-charts/dashboard-charts.component';
import { DashboardMetricCardComponent } from '../components/dashboard-metric-card/dashboard-metric-card.component';
import { RecentActivityTableComponent } from '../components/recent-activity-table/recent-activity-table.component';
import { MOCK_DASHBOARD_DATA } from '../data/dashboard-mock-data';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-dashboard-page',
  imports: [
    DashboardChartsComponent,
    DashboardMetricCardComponent,
    MatIconModule,
    RecentActivityTableComponent,
  ],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPageComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly authService = inject(AuthService);

  readonly dashboard = MOCK_DASHBOARD_DATA;
  readonly firstName = computed(() => {
    const name = this.authService.user()?.fullName.trim().split(/\s+/)[0];
    return name || 'there';
  });
  readonly isLoading = signal(true);
  readonly metricSkeletons = [0, 1, 2, 3];
  readonly statisticSkeletons = [0, 1, 2, 3];

  ngOnInit(): void {
    timer(450)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.isLoading.set(false));
  }
}
