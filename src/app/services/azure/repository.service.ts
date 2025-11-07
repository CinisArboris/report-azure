import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { AzureApiService } from './azure-api.service';
import { CacheService } from '../storage/cache.service';
import { AppConfigService } from '../../core/config/app-config.service';
import { AZURE_API_ENDPOINTS } from '../../core/constants/azure-endpoints.const';
import { Repository } from '../../core/models/repository.model';
import { Project } from '../../core/models/project.model';
import { IProject } from '../../core/interfaces/azure-models.interface';

interface IRepositoriesApiResponse {
  value: any[];
  count: number;
}

@Injectable({
  providedIn: 'root'
})
export class RepositoryService {
  private azureApi = inject(AzureApiService);
  private cacheService = inject(CacheService);
  private configService = inject(AppConfigService);

  getRepositories(project: IProject): Observable<Repository[]> {
    const cacheKey = `repositories_${project.id}`;
    const cached = this.cacheService.get<Repository[]>(cacheKey);
    if (cached) {
      return of(cached);
    }

    const organization = this.configService.getOrganization();
    if (!organization) {
      return throwError(() => new Error('Organización de Azure no configurada'));
    }

    const url = AZURE_API_ENDPOINTS.REPOSITORIES(organization, project.id);

    return this.azureApi.get<IRepositoriesApiResponse>(url).pipe(
      map(response => Repository.fromArray(response.value || [], project)),
      tap(repositories => this.cacheService.set(cacheKey, repositories))
    );
  }

  getRepository(project: IProject, repositoryId: string): Observable<Repository> {
    return this.getRepositories(project).pipe(
      map(repositories => {
        const repo = repositories.find(r => r.id === repositoryId);
        if (!repo) {
          throw new Error(`Repositorio ${repositoryId} no encontrado`);
        }
        return repo;
      })
    );
  }

  clearCache(projectId?: string): void {
    if (projectId) {
      this.cacheService.delete(`repositories_${projectId}`);
    } else {
      // Limpiar todos los caches de repositorios
      this.cacheService.clearExpired();
    }
  }
}

