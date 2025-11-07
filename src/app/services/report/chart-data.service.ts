import { Injectable } from '@angular/core';
import { IBuild } from '../../core/interfaces/azure-models.interface';
import { IBuildMetrics } from '../../core/interfaces/chart-data.interface';
import { IChartData, IChartDataset } from '../../core/interfaces/chart-data.interface';
import {
  CHART_BACKGROUND_COLORS,
  CHART_BORDER_COLORS,
  CHART_COLORS
} from '../../core/constants/chart-config.const';

@Injectable({
  providedIn: 'root'
})
export class ChartDataService {
  calculateMetrics(builds: IBuild[]): IBuildMetrics {
    const total = builds.length;
    const succeeded = builds.filter(b => b.result === 'succeeded').length;
    const failed = builds.filter(b => b.result === 'failed').length;
    const canceled = builds.filter(b => b.result === 'canceled').length;
    const successRate = total > 0 ? Math.round((succeeded / total) * 100) : 0;

    return {
      total,
      succeeded,
      failed,
      canceled,
      successRate
    };
  }

  generatePieChartData(builds: IBuild[]): IChartData {
    const metrics = this.calculateMetrics(builds);
    
    return {
      labels: ['Exitosos', 'Fallidos', 'Cancelados'],
      datasets: [{
        label: 'Distribución de Builds',
        data: [metrics.succeeded, metrics.failed, metrics.canceled],
        backgroundColor: [
          CHART_BACKGROUND_COLORS.SUCCESS,
          CHART_BACKGROUND_COLORS.FAILED,
          CHART_BACKGROUND_COLORS.CANCELED
        ],
        borderColor: [
          CHART_BORDER_COLORS.SUCCESS,
          CHART_BORDER_COLORS.FAILED,
          CHART_BORDER_COLORS.CANCELED
        ],
        borderWidth: 2
      }]
    };
  }

  generateBarChartDataByDay(builds: IBuild[]): IChartData {
    const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const buildsByDay = new Array(7).fill(0);

    builds.forEach(build => {
      const day = build.startTime.getDay();
      buildsByDay[day]++;
    });

    // Usar gradiente de colores primarios para las barras
    const primaryColors = [
      'rgba(137, 55, 255, 0.8)',  // Primary 500
      'rgba(163, 112, 255, 0.8)', // Primary 400
      'rgba(191, 164, 255, 0.8)', // Primary 300
      'rgba(218, 204, 255, 0.8)', // Primary 200
      'rgba(236, 228, 255, 0.8)', // Primary 100
      'rgba(244, 240, 255, 0.8)', // Primary 50
      'rgba(113, 0, 255, 0.8)'    // Primary 600
    ];

    return {
      labels: dayNames,
      datasets: [{
        label: 'Builds por Día',
        data: buildsByDay,
        backgroundColor: primaryColors,
        borderColor: '#8937ff',
        borderWidth: 2
      }]
    };
  }

  generateLineChartSuccessTrend(builds: IBuild[]): IChartData {
    // Agrupar por fecha
    const buildsByDate = new Map<string, { total: number; succeeded: number }>();
    
    builds.forEach(build => {
      const dateKey = build.startTime.toISOString().split('T')[0];
      const existing = buildsByDate.get(dateKey) || { total: 0, succeeded: 0 };
      existing.total++;
      if (build.result === 'succeeded') {
        existing.succeeded++;
      }
      buildsByDate.set(dateKey, existing);
    });

    // Ordenar por fecha
    const sortedDates = Array.from(buildsByDate.keys()).sort();
    const labels = sortedDates.map(date => {
      const d = new Date(date);
      return `${d.getDate()}/${d.getMonth() + 1}`;
    });

    const successRates = sortedDates.map(date => {
      const data = buildsByDate.get(date)!;
      return data.total > 0 ? Math.round((data.succeeded / data.total) * 100) : 0;
    });

    return {
      labels,
      datasets: [{
        label: 'Tasa de Éxito (%)',
        data: successRates,
        backgroundColor: CHART_BACKGROUND_COLORS.SUCCESS,
        borderColor: CHART_BORDER_COLORS.SUCCESS,
        borderWidth: 2
      }]
    };
  }

  generateStatusDistributionData(builds: IBuild[]): IChartData {
    const statusCounts = {
      succeeded: builds.filter(b => b.status === 'succeeded' || b.result === 'succeeded').length,
      failed: builds.filter(b => b.status === 'failed' || b.result === 'failed').length,
      canceled: builds.filter(b => b.status === 'canceled' || b.result === 'canceled').length,
      inProgress: builds.filter(b => b.status === 'inProgress').length
    };

    return {
      labels: ['Exitosos', 'Fallidos', 'Cancelados', 'En Progreso'],
      datasets: [{
        label: 'Distribución por Estado',
        data: [
          statusCounts.succeeded,
          statusCounts.failed,
          statusCounts.canceled,
          statusCounts.inProgress
        ],
        backgroundColor: [
          CHART_BACKGROUND_COLORS.SUCCESS,
          CHART_BACKGROUND_COLORS.FAILED,
          CHART_BACKGROUND_COLORS.CANCELED,
          CHART_BACKGROUND_COLORS.IN_PROGRESS
        ],
        borderColor: [
          CHART_BORDER_COLORS.SUCCESS,
          CHART_BORDER_COLORS.FAILED,
          CHART_BORDER_COLORS.CANCELED,
          CHART_BORDER_COLORS.IN_PROGRESS
        ],
        borderWidth: 2
      }]
    };
  }
}

