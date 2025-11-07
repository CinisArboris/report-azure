import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { AzureApiService } from './azure-api.service';
import { CacheService } from '../storage/cache.service';
import { AppConfigService } from '../../core/config/app-config.service';
import { AZURE_API_ENDPOINTS } from '../../core/constants/azure-endpoints.const';
import { Project } from '../../core/models/project.model';
import { IProject } from '../../core/interfaces/azure-models.interface';

interface IProjectsApiResponse {
  value: any[];
  count: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private azureApi = inject(AzureApiService);
  private cacheService = inject(CacheService);
  private configService = inject(AppConfigService);

  private readonly CACHE_KEY = 'projects_list';

  getProjects(): Observable<Project[]> {
    const cached = this.cacheService.get<Project[]>(this.CACHE_KEY);
    if (cached) {
      return of(cached);
    }

    const organization = this.configService.getOrganization();
    if (!organization) {
      return throwError(() => new Error('Organización de Azure no configurada'));
    }

    const url = AZURE_API_ENDPOINTS.PROJECTS(organization);

    return this.azureApi.get<IProjectsApiResponse>(url).pipe(
      map(response => Project.fromArray(response.value || [])),
      tap(projects => this.cacheService.set(this.CACHE_KEY, projects))
    );
  }

  getProject(projectId: string): Observable<Project> {
    const cacheKey = `project_${projectId}`;
    const cached = this.cacheService.get<Project>(cacheKey);
    if (cached) {
      return of(cached);
    }

    const organization = this.configService.getOrganization();
    if (!organization) {
      return throwError(() => new Error('Organización de Azure no configurada'));
    }

    const url = AZURE_API_ENDPOINTS.PROJECT(organization, projectId);

    return this.azureApi.get<any>(url).pipe(
      map(data => Project.fromApiResponse(data)),
      tap(project => this.cacheService.set(cacheKey, project))
    );
  }

  searchProjects(searchTerm: string): Observable<Project[]> {
    return this.getProjects().pipe(
      map(projects => 
        projects.filter(project => 
          project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          project.description.toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    );
  }

  clearCache(): void {
    this.cacheService.delete(this.CACHE_KEY);
  }
}

