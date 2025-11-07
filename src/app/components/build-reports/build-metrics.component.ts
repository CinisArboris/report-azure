import { Component, Input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IBuildMetrics } from '../../core/interfaces/chart-data.interface';
import { IBuild } from '../../core/interfaces/azure-models.interface';
import { NumberFormatter } from '../../utils/formatters/number-formatter.util';

@Component({
  selector: 'app-build-metrics',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="build-metrics">
      <h2>Métricas de Builds</h2>
      <div class="metrics-grid">
        <div class="metric-card total">
          <div class="metric-icon">📊</div>
          <div class="metric-content">
            <div class="metric-value">{{ metrics().total }}</div>
            <div class="metric-label">Total de Builds</div>
          </div>
        </div>

        <div class="metric-card success">
          <div class="metric-icon">✅</div>
          <div class="metric-content">
            <div class="metric-value">{{ metrics().succeeded }}</div>
            <div class="metric-label">Exitosos</div>
          </div>
        </div>

        <div class="metric-card failed">
          <div class="metric-icon">❌</div>
          <div class="metric-content">
            <div class="metric-value">{{ metrics().failed }}</div>
            <div class="metric-label">Fallidos</div>
          </div>
        </div>

        <div class="metric-card canceled">
          <div class="metric-icon">⚠️</div>
          <div class="metric-content">
            <div class="metric-value">{{ metrics().canceled }}</div>
            <div class="metric-label">Cancelados</div>
          </div>
        </div>

        <div class="metric-card success-rate">
          <div class="metric-icon">📈</div>
          <div class="metric-content">
            <div class="metric-value">{{ NumberFormatter.formatPercentage(metrics().successRate) }}</div>
            <div class="metric-label">Tasa de Éxito</div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .build-metrics {
      padding: 1.5rem;
    }

    h2 {
      margin-bottom: 1.5rem;
      color: var(--color-neutral-900);
      font-size: 1.5rem;
      font-weight: 600;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1.25rem;
    }

    .metric-card {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      padding: 1.5rem;
      border-radius: 12px;
      background: var(--color-white);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      border: 1px solid var(--color-neutral-200);
      transition: all 0.2s ease;
    }

    .metric-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    }

    .metric-card.total {
      border-left: 4px solid var(--color-primary-600);
      background: linear-gradient(135deg, var(--color-white) 0%, var(--color-primary-50) 100%);
    }

    .metric-card.success {
      border-left: 4px solid var(--color-success-500);
      background: linear-gradient(135deg, var(--color-white) 0%, rgba(48, 197, 43, 0.05) 100%);
    }

    .metric-card.failed {
      border-left: 4px solid var(--color-error-500);
      background: linear-gradient(135deg, var(--color-white) 0%, rgba(254, 53, 53, 0.05) 100%);
    }

    .metric-card.canceled {
      border-left: 4px solid var(--color-warning-500);
      background: linear-gradient(135deg, var(--color-white) 0%, rgba(219, 170, 23, 0.05) 100%);
    }

    .metric-card.success-rate {
      border-left: 4px solid var(--color-blue-500);
      background: linear-gradient(135deg, var(--color-white) 0%, rgba(92, 130, 213, 0.05) 100%);
    }

    .metric-icon {
      font-size: 2.5rem;
      opacity: 0.9;
    }

    .metric-content {
      flex: 1;
    }

    .metric-value {
      font-size: 2rem;
      font-weight: 700;
      color: var(--color-neutral-900);
      margin-bottom: 0.25rem;
      line-height: 1.2;
    }

    .metric-label {
      font-size: 0.875rem;
      color: var(--color-neutral-600);
      font-weight: 500;
    }
  `]
})
export class BuildMetricsComponent {
  builds = signal<IBuild[]>([]);

  metrics = computed<IBuildMetrics>(() => {
    const builds = this.builds();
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
  });

  @Input() set buildsData(value: IBuild[]) {
    this.builds.set(value || []);
  }

  protected readonly NumberFormatter = NumberFormatter;
}

