import { Component, Input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IBuild } from '../../core/interfaces/azure-models.interface';
import { DateFormatter } from '../../utils/formatters/date-formatter.util';

@Component({
  selector: 'app-build-timeline',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="build-timeline">
      <h2>Timeline de Builds</h2>
      
      <div class="timeline-filters">
        <select [(ngModel)]="selectedStatus" (change)="updateFilteredBuilds()" class="filter-select">
          <option value="">Todos los estados</option>
          <option value="succeeded">Exitosos</option>
          <option value="failed">Fallidos</option>
          <option value="canceled">Cancelados</option>
          <option value="inProgress">En Progreso</option>
        </select>
      </div>

      <div class="timeline-container">
        @for (build of filteredBuilds(); track build.id) {
          <div class="timeline-item" [class]="'status-' + build.result">
            <div class="timeline-marker" [class]="'marker-' + build.result"></div>
            <div class="timeline-content">
              <div class="timeline-header">
                <span class="build-number">#{{ build.buildNumber }}</span>
                <span class="build-status" [class]="'status-' + build.result">
                  {{ getStatusLabel(build.result) }}
                </span>
              </div>
              <div class="timeline-details">
                <p><strong>Repositorio:</strong> {{ build.repository.name }}</p>
                <p><strong>Branch:</strong> {{ build.sourceBranch }}</p>
                <p><strong>Inicio:</strong> {{ DateFormatter.formatDateTime(build.startTime) }}</p>
                @if (build.finishTime) {
                  <p><strong>Duración:</strong> {{ getBuildDuration(build) }}</p>
                }
              </div>
            </div>
          </div>
        }

        @if (filteredBuilds().length === 0) {
          <div class="empty-state">
            <p>No hay builds para mostrar</p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .build-timeline {
      padding: 1.5rem;
    }

    h2 {
      margin-bottom: 1.5rem;
      color: var(--color-neutral-900);
      font-size: 1.5rem;
      font-weight: 600;
    }

    .timeline-filters {
      margin-bottom: 1.5rem;
    }

    .filter-select {
      padding: 0.625rem 1rem;
      border: 1px solid var(--color-neutral-300);
      border-radius: 8px;
      font-size: 0.9375rem;
      background: var(--color-white);
      color: var(--color-neutral-700);
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .filter-select:focus {
      outline: none;
      border-color: var(--color-primary-500);
      box-shadow: 0 0 0 3px var(--color-primary-100);
    }

    .timeline-container {
      position: relative;
      padding-left: 2.5rem;
    }

    .timeline-item {
      position: relative;
      padding: 1.25rem;
      margin-bottom: 1.25rem;
      background: var(--color-white);
      border-radius: 10px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      border-left: 4px solid var(--color-neutral-300);
      transition: all 0.2s ease;
    }

    .timeline-item:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      transform: translateX(4px);
    }

    .timeline-item.status-succeeded {
      border-left-color: var(--color-success-500);
    }

    .timeline-item.status-failed {
      border-left-color: var(--color-error-500);
    }

    .timeline-item.status-canceled {
      border-left-color: var(--color-warning-500);
    }

    .timeline-marker {
      position: absolute;
      left: -2.75rem;
      top: 1.75rem;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--color-neutral-400);
      border: 3px solid var(--color-white);
      box-shadow: 0 0 0 3px var(--color-neutral-400);
    }

    .timeline-marker.marker-succeeded {
      background: var(--color-success-500);
      box-shadow: 0 0 0 3px var(--color-success-500);
    }

    .timeline-marker.marker-failed {
      background: var(--color-error-500);
      box-shadow: 0 0 0 3px var(--color-error-500);
    }

    .timeline-marker.marker-canceled {
      background: var(--color-warning-500);
      box-shadow: 0 0 0 3px var(--color-warning-500);
    }

    .timeline-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }

    .build-number {
      font-weight: 700;
      font-size: 1.125rem;
      color: var(--color-primary-600);
    }

    .build-status {
      padding: 0.375rem 0.875rem;
      border-radius: 6px;
      font-size: 0.8125rem;
      font-weight: 600;
    }

    .build-status.status-succeeded {
      background: rgba(48, 197, 43, 0.1);
      color: var(--color-success-600);
    }

    .build-status.status-failed {
      background: rgba(254, 53, 53, 0.1);
      color: var(--color-error-600);
    }

    .build-status.status-canceled {
      background: rgba(219, 170, 23, 0.1);
      color: var(--color-warning-600);
    }

    .timeline-details {
      color: var(--color-neutral-600);
      font-size: 0.875rem;
    }

    .timeline-details p {
      margin: 0.375rem 0;
    }

    .timeline-details strong {
      color: var(--color-neutral-800);
      font-weight: 600;
    }

    .empty-state {
      text-align: center;
      padding: 2rem;
      color: var(--color-neutral-500);
    }
  `]
})
export class BuildTimelineComponent {
  builds = signal<IBuild[]>([]);
  selectedStatus = signal<string>('');
  filteredBuilds = computed<IBuild[]>(() => {
    const builds = this.builds();
    const status = this.selectedStatus();
    
    if (!status) {
      return builds;
    }
    
    return builds.filter(build => build.result === status || build.status === status);
  });

  @Input() set buildsData(value: IBuild[]) {
    this.builds.set(value || []);
  }

  updateFilteredBuilds(): void {
    // El computed se actualiza automáticamente
  }

  getStatusLabel(result: string): string {
    const labels: { [key: string]: string } = {
      'succeeded': 'Exitoso',
      'failed': 'Fallido',
      'canceled': 'Cancelado',
      'inProgress': 'En Progreso',
      'partiallySucceeded': 'Parcialmente Exitoso'
    };
    return labels[result] || result;
  }

  getBuildDuration(build: IBuild): string {
    const duration = build.finishTime.getTime() - build.startTime.getTime();
    return DateFormatter.formatDuration(duration);
  }

  protected readonly DateFormatter = DateFormatter;
}

