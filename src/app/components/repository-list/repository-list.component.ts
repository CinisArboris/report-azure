import { Component, Input, OnInit, inject, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RepositoryService } from '../../services/azure/repository.service';
import { Repository } from '../../core/models/repository.model';
import { IProject } from '../../core/interfaces/azure-models.interface';
import { LoadingSpinnerComponent } from '../shared/loading-spinner/loading-spinner.component';
import { ErrorMessageComponent } from '../shared/error-message/error-message.component';

@Component({
  selector: 'app-repository-list',
  standalone: true,
  imports: [CommonModule, FormsModule, LoadingSpinnerComponent, ErrorMessageComponent],
  template: `
    @if (project()) {
      <div class="repository-list">
        <h2>Repositorios - {{ project()!.name }}</h2>
        
        <div class="search-box">
          <input 
            type="text" 
            [(ngModel)]="searchTerm"
            (input)="onSearch()"
            placeholder="Buscar repositorio..."
            class="search-input"
          />
        </div>

        @if (loading()) {
          <app-loading-spinner message="Cargando repositorios..." />
        }

        @if (error()) {
          <app-error-message 
            [title]="'Error al cargar repositorios'"
            [message]="error()!"
            [showRetry]="true"
            [onRetry]="loadRepositories.bind(this)"
          />
        }

        @if (!loading() && !error() && filteredRepositories().length > 0) {
          <div class="repository-selection-controls">
            <button (click)="selectAll()" class="btn-select-all">Seleccionar Todos</button>
            <button (click)="deselectAll()" class="btn-deselect-all">Deseleccionar Todos</button>
            <span class="selection-count">{{ selectedRepositoryIds().size }} de {{ repositories().length }} seleccionados</span>
          </div>
          
          <div class="repository-grid">
            @for (repository of filteredRepositories(); track repository.id) {
              <div 
                class="repository-item"
                [class.selected]="isSelected(repository.id)"
              >
                <div class="repository-checkbox">
                  <input 
                    type="checkbox" 
                    [checked]="isSelected(repository.id)"
                    (change)="toggleRepository(repository)"
                    (click)="$event.stopPropagation()"
                  />
                </div>
                <div class="repository-info" (click)="toggleRepository(repository)">
                  <h3>{{ repository.name }}</h3>
                  <p class="branch">Branch: {{ repository.defaultBranch }}</p>
                  @if (repository.url) {
                    <a [href]="repository.url" target="_blank" class="repository-link" (click)="$event.stopPropagation()">
                      Ver en Azure DevOps →
                    </a>
                  }
                </div>
              </div>
            }
          </div>
          
          <div class="repository-actions">
            <button 
              (click)="generateReport()" 
              class="btn-generate-report"
              [disabled]="selectedRepositoryIds().size === 0"
            >
              Generar Reporte ({{ selectedRepositoryIds().size }} repositorios)
            </button>
          </div>
        }

        @if (!loading() && !error() && filteredRepositories().length === 0 && repositories().length === 0) {
          <div class="empty-state">
            <p>No se encontraron repositorios</p>
          </div>
        }
      </div>
    }
  `,
  styles: [`
    .repository-list {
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

    .repository-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1rem;
    }

    .repository-selection-controls {
      display: flex;
      gap: 1rem;
      align-items: center;
      margin-bottom: 1.25rem;
      padding: 1rem 1.25rem;
      background: var(--color-neutral-50);
      border-radius: 8px;
      border: 1px solid var(--color-neutral-200);
    }

    .btn-select-all,
    .btn-deselect-all {
      padding: 0.625rem 1rem;
      border: 1px solid var(--color-neutral-300);
      border-radius: 6px;
      background: var(--color-white);
      cursor: pointer;
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--color-neutral-700);
      transition: all 0.2s ease;
    }

    .btn-select-all:hover,
    .btn-deselect-all:hover {
      background: var(--color-neutral-100);
      border-color: var(--color-primary-300);
      color: var(--color-primary-700);
    }

    .selection-count {
      margin-left: auto;
      font-weight: 600;
      color: var(--color-primary-600);
      font-size: 0.9375rem;
    }

    .repository-item {
      display: flex;
      gap: 1rem;
      padding: 1.25rem;
      border: 2px solid var(--color-neutral-200);
      border-radius: 10px;
      cursor: pointer;
      transition: all 0.2s ease;
      background: var(--color-white);
    }

    .repository-item:hover {
      border-color: var(--color-primary-400);
      background-color: var(--color-primary-50);
      transform: translateX(4px);
    }

    .repository-item.selected {
      border-color: var(--color-primary-600);
      background: linear-gradient(135deg, var(--color-primary-50) 0%, var(--color-primary-100) 100%);
      box-shadow: 0 2px 8px rgba(113, 0, 255, 0.15);
    }

    .repository-checkbox {
      display: flex;
      align-items: center;
    }

    .repository-checkbox input[type="checkbox"] {
      width: 20px;
      height: 20px;
      cursor: pointer;
      accent-color: var(--color-primary-600);
    }

    .repository-info {
      flex: 1;
    }

    .repository-info h3 {
      margin: 0 0 0.5rem 0;
      color: var(--color-primary-700);
      font-size: 1.0625rem;
      font-weight: 600;
    }

    .repository-info .branch {
      margin: 0 0 0.5rem 0;
      color: var(--color-neutral-600);
      font-size: 0.875rem;
    }

    .repository-link {
      display: inline-block;
      margin-top: 0.5rem;
      color: var(--color-primary-600);
      text-decoration: none;
      font-size: 0.8125rem;
      font-weight: 500;
      transition: color 0.2s ease;
    }

    .repository-link:hover {
      color: var(--color-primary-700);
      text-decoration: underline;
    }

    .empty-state {
      text-align: center;
      padding: 2rem;
      color: var(--color-neutral-500);
    }

    .repository-actions {
      margin-top: 1.5rem;
      padding-top: 1.5rem;
      border-top: 1px solid var(--color-neutral-200);
    }

    .btn-generate-report {
      width: 100%;
      padding: 1rem 1.5rem;
      background: var(--color-primary-600);
      color: var(--color-white);
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn-generate-report:hover:not(:disabled) {
      background: var(--color-primary-700);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(113, 0, 255, 0.3);
    }

    .btn-generate-report:disabled {
      background: var(--color-neutral-300);
      cursor: not-allowed;
      transform: none;
      box-shadow: none;
    }
  `]
})
export class RepositoryListComponent implements OnInit {
  private repositoryService = inject(RepositoryService);

  project = signal<IProject | null>(null);
  repositories = signal<Repository[]>([]);
  filteredRepositories = signal<Repository[]>([]);
  selectedRepositoryIds = signal<Set<string>>(new Set());
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  searchTerm = '';

  repositoriesSelected = output<Repository[]>();

  @Input() set selectedProject(value: IProject | null) {
    if (value) {
      this.project.set(value);
      this.loadRepositories();
    }
  }

  ngOnInit(): void {
    if (this.project()) {
      this.loadRepositories();
    }
  }

  loadRepositories(): void {
    const currentProject = this.project();
    if (!currentProject) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.repositoryService.getRepositories(currentProject).subscribe({
      next: (repositories) => {
        this.repositories.set(repositories);
        this.filteredRepositories.set(repositories);
        // Por defecto, seleccionar TODOS los repositorios
        const allIds = new Set(repositories.map(r => r.id));
        this.selectedRepositoryIds.set(allIds);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.message || 'Error al cargar repositorios');
        this.loading.set(false);
      }
    });
  }

  onSearch(): void {
    if (!this.searchTerm.trim()) {
      this.filteredRepositories.set(this.repositories());
      return;
    }

    const term = this.searchTerm.toLowerCase();
    const filtered = this.repositories().filter(repo => 
      repo.name.toLowerCase().includes(term)
    );
    this.filteredRepositories.set(filtered);
  }

  isSelected(repositoryId: string): boolean {
    return this.selectedRepositoryIds().has(repositoryId);
  }

  toggleRepository(repository: Repository): void {
    const current = new Set(this.selectedRepositoryIds());
    if (current.has(repository.id)) {
      current.delete(repository.id);
    } else {
      current.add(repository.id);
    }
    this.selectedRepositoryIds.set(current);
  }

  selectAll(): void {
    const allIds = new Set(this.repositories().map(r => r.id));
    this.selectedRepositoryIds.set(allIds);
  }

  deselectAll(): void {
    this.selectedRepositoryIds.set(new Set());
  }

  generateReport(): void {
    const selected = this.repositories().filter(r => this.selectedRepositoryIds().has(r.id));
    if (selected.length > 0) {
      this.repositoriesSelected.emit(selected);
    }
  }
}

