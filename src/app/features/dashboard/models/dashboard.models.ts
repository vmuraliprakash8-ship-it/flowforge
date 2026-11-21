export type MetricTone = 'teal' | 'blue' | 'violet' | 'amber' | 'green' | 'red';

export type MetricChangeDirection = 'positive' | 'negative' | 'neutral';

export interface MetricChange {
  readonly value: string;
  readonly description: string;
  readonly direction: MetricChangeDirection;
}

export interface DashboardMetric {
  readonly label: string;
  readonly value: string;
  readonly icon: string;
  readonly tone: MetricTone;
  readonly description?: string;
  readonly change?: MetricChange;
}

export interface WorkflowTrendPoint {
  readonly day: string;
  readonly executions: number;
}

export interface TaskStatusStatistic {
  readonly label: string;
  readonly count: number;
  readonly color: string;
}

export type ActivityStatus = 'completed' | 'running' | 'attention';

export interface RecentActivity {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly workflow: string;
  readonly actor: string;
  readonly time: string;
  readonly status: ActivityStatus;
}

export interface DashboardData {
  readonly summary: readonly DashboardMetric[];
  readonly workflowStats: readonly DashboardMetric[];
  readonly taskStats: readonly DashboardMetric[];
  readonly workflowTrend: readonly WorkflowTrendPoint[];
  readonly taskStatus: readonly TaskStatusStatistic[];
  readonly recentActivity: readonly RecentActivity[];
}
