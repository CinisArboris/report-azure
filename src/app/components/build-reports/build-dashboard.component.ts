import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProjectSelectorComponent } from '../project-selector/project-selector.component';
import { RepositoryListComponent } from '../repository-list/repository-list.component';
import { BuildMetricsComponent } from './build-metrics.component';
import { BuildChartsComponent } from './build-charts.component';
import { BuildTimelineComponent } from './build-timeline.component';
import { LoadingSpinnerComponent } from '../shared/loading-spinner/loading-spinner.component';
import { ErrorMessageComponent } from '../shared/error-message/error-message.component';
import { BuildReportService } from '../../services/report/build-report.service';
import { Project } from '../../core/models/project.model';
import { Repository } from '../../core/models/repository.model';
import { IBuild } from '../../core/interfaces/azure-models.interface';
import { IBuildReportParams } from '../../core/interfaces/build-report.interface';
import { AppConfigService } from '../../core/config/app-config.service';

@Component({
  selector: 'app-build-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ProjectSelectorComponent,
    RepositoryListComponent,
    BuildMetricsComponent,
    BuildChartsComponent,
    BuildTimelineComponent,
    LoadingSpinnerComponent,
    ErrorMessageComponent
  ],
  template: `
    <div class="build-dashboard">
      <header class="dashboard-header">
        <h1>Azure DevOps Builds Report</h1>
        <div class="config-status" [class.configured]="isConfigured()">
          {{ isConfigured() ? '✓ Configurado' : '⚠ No configurado' }}
        </div>
      </header>

      @if (!isConfigured()) {
        <div class="config-warning">
          <app-error-message
            title="Configuración Requerida"
            message="Por favor, configura la organización y token de Azure DevOps en el archivo environment.ts"
          />
        </div>
      }

      <div class="dashboard-content">
        @if (!selectedProject()) {
          <app-project-selector (projectSelected)="onProjectSelected($event)" />
        } @else {
          <div class="selection-section">
            <div class="selected-project">
              <h2>Proyecto Seleccionado: {{ selectedProject()!.name }}</h2>
              <button (click)="clearSelection()" class="btn-secondary">Cambiar Proyecto</button>
            </div>

            @if (selectedRepositories().length === 0) {
              <app-repository-list 
                [selectedProject]="selectedProject()!"
                (repositoriesSelected)="onRepositoriesSelected($event)"
              />
            } @else {
              <div class="selected-repositories-compact">
                <div class="repos-header">
                  <span class="repos-count">{{ selectedRepositories().length }} Repositorio(s) Seleccionado(s)</span>
                  <button (click)="clearRepositorySelection()" class="btn-change-repos">Cambiar Repositorios</button>
                </div>
                <div class="repository-chips">
                  @for (repo of selectedRepositories(); track repo.id) {
                    <span class="repo-chip">{{ repo.name }}</span>
                  }
                </div>
              </div>

              <div class="report-controls">
                <div class="date-range-control">
                  <label>
                    Días de reporte:
                    <input 
                      type="number" 
                      [(ngModel)]="reportDays" 
                      (change)="loadReport()"
                      min="1"
                      max="365"
                      class="days-input"
                    />
                  </label>
                </div>
                <button (click)="loadReport()" class="btn-primary" [disabled]="loading()">
                  {{ loading() ? 'Cargando...' : 'Generar Reporte' }}
                </button>
              </div>

              @if (loading()) {
                <app-loading-spinner message="Cargando builds..." />
              }

              @if (error()) {
                <app-error-message
                  [title]="'Error al cargar reporte'"
                  [message]="error()!"
                  [showRetry]="true"
                  [onRetry]="loadReport.bind(this)"
                />
              }

              @if (!loading() && !error() && builds().length > 0) {
                <div class="report-sections">
                  <app-build-metrics [buildsData]="builds()" />
                  <app-build-charts [buildsData]="builds()" />
                  <app-build-timeline [buildsData]="builds()" />
                </div>
              }

              @if (!loading() && !error() && builds().length === 0 && reportLoaded()) {
                <div class="empty-state">
                  <p>No se encontraron builds para el período seleccionado</p>
                </div>
              }
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .build-dashboard {
      min-height: 100vh;
      background: var(--color-neutral-50);
    }

    .dashboard-header {
      background: var(--color-white);
      padding: 1.5rem 2rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid var(--color-primary-100);
    }

    .dashboard-header h1 {
      margin: 0;
      color: var(--color-primary-600);
      font-size: 1.75rem;
      font-weight: 600;
    }

    .config-status {
      padding: 0.5rem 1rem;
      border-radius: 6px;
      background: rgba(219, 170, 23, 0.1);
      color: var(--color-warning-600);
      font-weight: 500;
      font-size: 0.875rem;
    }

    .config-status.configured {
      background: rgba(48, 197, 43, 0.1);
      color: var(--color-success-600);
    }

    .config-warning {
      padding: 2rem;
    }

    .dashboard-content {
      padding: 2rem;
      max-width: 1400px;
      margin: 0 auto;
    }

    .selection-section {
      background: var(--color-white);
      padding: 2rem;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      border: 1px solid var(--color-neutral-200);
    }

    .selected-project,
    .selected-repositories {
      padding: 1.25rem;
      background: var(--color-primary-50);
      border-radius: 8px;
      margin-bottom: 1.5rem;
      border-left: 4px solid var(--color-primary-500);
    }

    .selected-project {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .selected-project h2 {
      margin: 0;
      color: var(--color-primary-700);
      font-size: 1.25rem;
      font-weight: 600;
    }

    .selected-repositories-compact {
      padding: 1rem;
      background: var(--color-white);
      border-radius: 8px;
      margin-bottom: 1rem;
      border: 1px solid var(--color-neutral-200);
    }

    .repos-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }

    .repos-count {
      font-weight: 600;
      color: var(--color-primary-700);
      font-size: 0.9375rem;
    }

    .btn-change-repos {
      padding: 0.5rem 1rem;
      border: 1px solid var(--color-neutral-300);
      border-radius: 6px;
      background: var(--color-white);
      color: var(--color-neutral-700);
      cursor: pointer;
      font-size: 0.875rem;
      font-weight: 500;
      transition: all 0.2s ease;
    }

    .btn-change-repos:hover {
      background: var(--color-neutral-50);
      border-color: var(--color-primary-500);
      color: var(--color-primary-700);
    }

    .repository-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .repo-chip {
      display: inline-block;
      padding: 0.375rem 0.75rem;
      background: var(--color-primary-100);
      color: var(--color-primary-700);
      border-radius: 16px;
      font-size: 0.8125rem;
      font-weight: 500;
      border: 1px solid var(--color-primary-200);
    }

    .report-controls {
      display: flex;
      gap: 1rem;
      align-items: center;
      margin-bottom: 1.5rem;
      padding: 1.25rem;
      background: var(--color-neutral-50);
      border-radius: 8px;
      border: 1px solid var(--color-neutral-200);
    }

    .date-range-control label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 500;
      color: var(--color-neutral-700);
    }

    .days-input {
      padding: 0.625rem 0.75rem;
      border: 1px solid var(--color-neutral-300);
      border-radius: 6px;
      width: 80px;
      font-size: 0.9375rem;
      transition: border-color 0.2s ease;
    }

    .days-input:focus {
      outline: none;
      border-color: var(--color-primary-500);
      box-shadow: 0 0 0 3px var(--color-primary-100);
    }

    .btn-primary,
    .btn-secondary {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.9375rem;
      font-weight: 500;
      transition: all 0.2s ease;
    }

    .btn-primary {
      background: var(--color-primary-600);
      color: var(--color-white);
    }

    .btn-primary:hover:not(:disabled) {
      background: var(--color-primary-700);
      transform: translateY(-1px);
      box-shadow: 0 4px 8px rgba(113, 0, 255, 0.2);
    }

    .btn-primary:disabled {
      background: var(--color-neutral-300);
      cursor: not-allowed;
      transform: none;
      box-shadow: none;
    }

    .btn-secondary {
      background: var(--color-neutral-600);
      color: var(--color-white);
    }

    .btn-secondary:hover {
      background: var(--color-neutral-700);
      transform: translateY(-1px);
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .report-sections {
      display: flex;
      flex-direction: column;
      gap: 2rem;
      margin-top: 2rem;
    }

    .empty-state {
      text-align: center;
      padding: 3rem;
      color: var(--color-neutral-500);
    }
  `]
})
export class BuildDashboardComponent implements OnInit {
  private buildReportService = inject(BuildReportService);
  private configService = inject(AppConfigService);

  selectedProject = signal<Project | null>(null);
  selectedRepositories = signal<Repository[]>([]);
  builds = signal<IBuild[]>([]);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  reportDays = 7;
  reportLoaded = signal<boolean>(false);

  isConfigured = computed(() => this.configService.isConfigured());

  ngOnInit(): void {
    this.reportDays = this.configService.getDefaultReportDays();
  }

  onProjectSelected(project: Project): void {
    this.selectedProject.set(project);
    this.selectedRepositories.set([]);
    this.builds.set([]);
    this.error.set(null);
    this.reportLoaded.set(false);
  }

  onRepositoriesSelected(repositories: Repository[]): void {
    this.selectedRepositories.set(repositories);
    this.builds.set([]);
    this.error.set(null);
    this.reportLoaded.set(false);
    // Auto-cargar reporte al seleccionar repositorios
    if (repositories.length > 0) {
      setTimeout(() => this.loadReport(), 100);
    }
  }

  clearSelection(): void {
    this.selectedProject.set(null);
    this.selectedRepositories.set([]);
    this.builds.set([]);
    this.error.set(null);
    this.reportLoaded.set(false);
  }

  clearRepositorySelection(): void {
    this.selectedRepositories.set([]);
    this.builds.set([]);
    this.error.set(null);
    this.reportLoaded.set(false);
  }

  loadReport(): void {
    const project = this.selectedProject();
    const repositories = this.selectedRepositories();

    if (!project) {
      this.error.set('No hay proyecto seleccionado');
      return;
    }

    if (!repositories || repositories.length === 0) {
      this.error.set('No hay repositorios seleccionados');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const params: IBuildReportParams = {
      projectId: project.id,
      repositoryIds: repositories.map(r => r.id),
      days: this.reportDays
    };

    this.buildReportService.generateReport(params).subscribe({
      next: (report) => {
        this.builds.set(report.builds);
        this.loading.set(false);
        this.reportLoaded.set(true);
      },
      error: (err) => {
        this.error.set(err.message || 'Error al generar el reporte');
        this.loading.set(false);
        this.reportLoaded.set(true);
      }
    });
  }
}

