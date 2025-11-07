import { Component, OnInit, inject, output, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../services/azure/project.service';
import { Project } from '../../core/models/project.model';
import { LoadingSpinnerComponent } from '../shared/loading-spinner/loading-spinner.component';
import { ErrorMessageComponent } from '../shared/error-message/error-message.component';

@Component({
  selector: 'app-project-selector',
  standalone: true,
  imports: [CommonModule, FormsModule, LoadingSpinnerComponent, ErrorMessageComponent],
  template: `
    <div class="project-selector">
      <h2>Seleccionar Proyecto</h2>
      
      <div class="search-box">
        <input 
          type="text" 
          [(ngModel)]="searchTerm"
          (input)="onSearch()"
          placeholder="Buscar proyecto..."
          class="search-input"
        />
      </div>

      @if (loading()) {
        <app-loading-spinner message="Cargando proyectos..." />
      }

      @if (error()) {
        <app-error-message 
          [title]="'Error al cargar proyectos'"
          [message]="error()!"
          [showRetry]="true"
          [onRetry]="loadProjects.bind(this)"
        />
      }

      @if (!loading() && !error() && filteredProjects().length > 0) {
        <div class="project-list">
          @for (project of filteredProjects(); track project.id) {
            <div 
              class="project-item"
              [class.selected]="selectedProject()?.id === project.id"
              (click)="selectProject(project)"
            >
              <div class="project-info">
                <h3>{{ project.name }}</h3>
                <p>{{ project.description || 'Sin descripción' }}</p>
                <small>Última actualización: {{ formatDate(project.lastUpdateTime) }}</small>
              </div>
            </div>
          }
        </div>
      }

      @if (!loading() && !error() && filteredProjects().length === 0 && projects().length === 0) {
        <div class="empty-state">
          <p>No se encontraron proyectos</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .project-selector {
      padding: 1.5rem;
    }

    h2 {
      margin-bottom: 1.5rem;
      color: var(--color-neutral-900);
      font-size: 1.5rem;
      font-weight: 600;
    }

    .search-box {
      margin-bottom: 1.5rem;
    }

    .search-input {
      width: 100%;
      padding: 0.875rem 1rem;
      border: 1px solid var(--color-neutral-300);
      border-radius: 8px;
      font-size: 0.9375rem;
      transition: all 0.2s ease;
      background: var(--color-white);
    }

    .search-input:focus {
      outline: none;
      border-color: var(--color-primary-500);
      box-shadow: 0 0 0 3px var(--color-primary-100);
    }

    .project-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .project-item {
      padding: 1.25rem;
      border: 2px solid var(--color-neutral-200);
      border-radius: 10px;
      cursor: pointer;
      transition: all 0.2s ease;
      background: var(--color-white);
    }

    .project-item:hover {
      border-color: var(--color-primary-400);
      background-color: var(--color-primary-50);
      transform: translateX(4px);
    }

    .project-item.selected {
      border-color: var(--color-primary-600);
      background: linear-gradient(135deg, var(--color-primary-50) 0%, var(--color-primary-100) 100%);
      box-shadow: 0 2px 8px rgba(113, 0, 255, 0.15);
    }

    .project-info h3 {
      margin: 0 0 0.5rem 0;
      color: var(--color-primary-700);
      font-size: 1.125rem;
      font-weight: 600;
    }

    .project-info p {
      margin: 0 0 0.5rem 0;
      color: var(--color-neutral-600);
      font-size: 0.9375rem;
    }

    .project-info small {
      color: var(--color-neutral-500);
      font-size: 0.8125rem;
    }

    .empty-state {
      text-align: center;
      padding: 2rem;
      color: var(--color-neutral-500);
    }
  `]
})
export class ProjectSelectorComponent implements OnInit {
  private projectService = inject(ProjectService);

  projects = signal<Project[]>([]);
  filteredProjects = signal<Project[]>([]);
  selectedProject = signal<Project | null>(null);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  searchTerm = '';

  projectSelected = output<Project>();

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.loading.set(true);
    this.error.set(null);

    this.projectService.getProjects().subscribe({
      next: (projects) => {
        this.projects.set(projects);
        this.filteredProjects.set(projects);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.message || 'Error al cargar proyectos');
        this.loading.set(false);
      }
    });
  }

  onSearch(): void {
    if (!this.searchTerm.trim()) {
      this.filteredProjects.set(this.projects());
      return;
    }

    this.projectService.searchProjects(this.searchTerm).subscribe({
      next: (projects) => {
        this.filteredProjects.set(projects);
      },
      error: (err) => {
        this.error.set(err.message || 'Error al buscar proyectos');
      }
    });
  }

  selectProject(project: Project): void {
    this.selectedProject.set(project);
    this.projectSelected.emit(project);
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('es-ES');
  }
}

