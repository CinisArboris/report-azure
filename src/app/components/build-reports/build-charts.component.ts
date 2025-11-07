import { Component, Input, signal, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType, Chart, registerables } from 'chart.js';
import { IBuild } from '../../core/interfaces/azure-models.interface';
import { ChartDataService } from '../../services/report/chart-data.service';
import { PIE_CHART_OPTIONS, BAR_CHART_OPTIONS, LINE_CHART_OPTIONS } from '../../core/constants/chart-config.const';

// Registrar todos los componentes de Chart.js
Chart.register(...registerables);

@Component({
  selector: 'app-build-charts',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  template: `
    <div class="build-charts">
      <h2>Gráficos de Builds</h2>
      
      <div class="charts-grid">
        <div class="chart-container">
          <h3>Distribución de Resultados</h3>
          <canvas 
            baseChart
            [data]="pieChartData"
            [type]="pieChartType"
            [options]="pieChartOptions"
          ></canvas>
        </div>

        <div class="chart-container bar-chart-container">
          <h3>Builds por Día de la Semana</h3>
          <canvas 
            baseChart
            [data]="barChartData"
            [type]="barChartType"
            [options]="barChartOptions"
          ></canvas>
        </div>

        <div class="chart-container full-width">
          <h3>Tendencia de Éxito</h3>
          <canvas 
            baseChart
            [data]="lineChartData"
            [type]="lineChartType"
            [options]="lineChartOptions"
          ></canvas>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .build-charts {
      padding: 1.5rem;
    }

    h2 {
      margin-bottom: 1.5rem;
      color: var(--color-neutral-900);
      font-size: 1.5rem;
      font-weight: 600;
    }

    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(450px, 1fr));
      gap: 1.5rem;
    }

    .chart-container {
      background: var(--color-white);
      padding: 1.75rem;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      border: 1px solid var(--color-neutral-200);
      transition: box-shadow 0.2s ease;
    }

    .chart-container:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    }

    .chart-container.full-width {
      grid-column: 1 / -1;
    }

    .chart-container h3 {
      margin: 0 0 1.25rem 0;
      color: var(--color-neutral-900);
      font-size: 1.125rem;
      font-weight: 600;
      padding-bottom: 0.75rem;
      border-bottom: 2px solid var(--color-neutral-100);
    }

    .chart-container canvas {
      max-height: 600px;
    }

    /* Estilo especial para el gráfico de barras - más largo */
    .bar-chart-container {
      min-height: 400px;
    }

    .bar-chart-container canvas {
      min-height: 350px;
    }
  `]
})
export class BuildChartsComponent implements OnInit, OnChanges {
  private chartDataService = new ChartDataService();

  builds = signal<IBuild[]>([]);

  pieChartData: ChartConfiguration['data'] = {
    labels: [],
    datasets: []
  };
  pieChartType: ChartType = 'pie';
  pieChartOptions = PIE_CHART_OPTIONS;

  barChartData: ChartConfiguration['data'] = {
    labels: [],
    datasets: []
  };
  barChartType: ChartType = 'bar';
  barChartOptions = BAR_CHART_OPTIONS;

  lineChartData: ChartConfiguration['data'] = {
    labels: [],
    datasets: []
  };
  lineChartType: ChartType = 'line';
  lineChartOptions = LINE_CHART_OPTIONS;

  @Input() set buildsData(value: IBuild[]) {
    this.builds.set(value || []);
    this.updateCharts();
  }

  ngOnInit(): void {
    this.updateCharts();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['buildsData']) {
      this.updateCharts();
    }
  }

  private updateCharts(): void {
    const builds = this.builds();
    
    if (builds.length === 0) {
      return;
    }

    // Pie Chart - Distribución de resultados
    const pieData = this.chartDataService.generatePieChartData(builds);
    this.pieChartData = {
      labels: pieData.labels,
      datasets: pieData.datasets.map(ds => ({
        label: ds.label,
        data: ds.data,
        backgroundColor: ds.backgroundColor,
        borderColor: ds.borderColor,
        borderWidth: ds.borderWidth
      }))
    };

    // Bar Chart - Builds por día
    const barData = this.chartDataService.generateBarChartDataByDay(builds);
    this.barChartData = {
      labels: barData.labels,
      datasets: barData.datasets.map(ds => ({
        label: ds.label,
        data: ds.data,
        backgroundColor: ds.backgroundColor,
        borderColor: ds.borderColor,
        borderWidth: ds.borderWidth
      }))
    };

    // Line Chart - Tendencia de éxito
    const lineData = this.chartDataService.generateLineChartSuccessTrend(builds);
    this.lineChartData = {
      labels: lineData.labels,
      datasets: lineData.datasets.map(ds => ({
        ...ds,
        fill: false,
        tension: 0.4
      } as ChartConfiguration['data']['datasets'][0]))
    };
  }
}

