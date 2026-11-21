import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import {
  ArcElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Filler,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
  type ChartOptions,
} from 'chart.js';
import { TaskStatusStatistic, WorkflowTrendPoint } from '../../models/dashboard.models';

Chart.register(
  ArcElement,
  CategoryScale,
  DoughnutController,
  Filler,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
);

@Component({
  selector: 'app-dashboard-charts',
  imports: [MatIconModule],
  templateUrl: './dashboard-charts.component.html',
  styleUrl: './dashboard-charts.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardChartsComponent implements AfterViewInit, OnDestroy {
  @Input({ required: true }) workflowTrend: readonly WorkflowTrendPoint[] = [];
  @Input({ required: true }) taskStatus: readonly TaskStatusStatistic[] = [];

  @ViewChild('workflowCanvas') private workflowCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('taskCanvas') private taskCanvas?: ElementRef<HTMLCanvasElement>;

  private workflowChart?: Chart<'line', number[], string>;
  private taskChart?: Chart<'doughnut', number[], string>;

  get taskTotal(): number {
    return this.taskStatus.reduce((total, item) => total + item.count, 0);
  }

  ngAfterViewInit(): void {
    this.createWorkflowChart();
    this.createTaskChart();
  }

  ngOnDestroy(): void {
    this.workflowChart?.destroy();
    this.taskChart?.destroy();
  }

  private createWorkflowChart(): void {
    const canvas = this.workflowCanvas?.nativeElement;
    if (!canvas || this.workflowTrend.length === 0) {
      return;
    }

    const options: ChartOptions<'line'> = {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: 'index' },
      plugins: {
        legend: { display: false },
        tooltip: { displayColors: false },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: '#87949c', font: { size: 11 } },
        },
        y: {
          beginAtZero: true,
          border: { display: false },
          grid: { color: 'rgba(32, 60, 75, 0.07)' },
          ticks: { precision: 0, color: '#87949c', font: { size: 11 } },
        },
      },
    };

    this.workflowChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: this.workflowTrend.map((point) => point.day),
        datasets: [
          {
            label: 'Executions',
            data: this.workflowTrend.map((point) => point.executions),
            borderColor: '#267b78',
            backgroundColor: 'rgba(38, 123, 120, 0.12)',
            borderWidth: 2,
            fill: true,
            tension: 0.35,
            pointRadius: 3,
            pointHoverRadius: 5,
            pointBackgroundColor: '#267b78',
          },
        ],
      },
      options,
    });
  }

  private createTaskChart(): void {
    const canvas = this.taskCanvas?.nativeElement;
    if (!canvas || this.taskTotal === 0) {
      return;
    }

    const options: ChartOptions<'doughnut'> = {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      plugins: {
        legend: { display: false },
        tooltip: { displayColors: false },
      },
    };

    this.taskChart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: this.taskStatus.map((item) => item.label),
        datasets: [
          {
            data: this.taskStatus.map((item) => item.count),
            backgroundColor: this.taskStatus.map((item) => item.color),
            borderWidth: 0,
            hoverOffset: 4,
          },
        ],
      },
      options,
    });
  }
}
