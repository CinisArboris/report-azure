import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { AzureApiService } from './azure-api.service';
import { CacheService } from '../storage/cache.service';
import { AppConfigService } from '../../core/config/app-config.service';
import { AZURE_API_ENDPOINTS } from '../../core/constants/azure-endpoints.const';
import { Build } from '../../core/models/build.model';
import { IBuild } from '../../core/interfaces/azure-models.interface';
import { IRepository } from '../../core/interfaces/azure-models.interface';
import { IBuildReportParams } from '../../core/interfaces/build-report.interface';

interface IBuildsApiResponse {
  value: any[];
  count: number;
}

@Injectable({
  providedIn: 'root'
})
export class BuildService {
  private azureApi = inject(AzureApiService);
  private cacheService = inject(CacheService);
  private configService = inject(AppConfigService);

  getBuilds(params: IBuildReportParams, repositories?: IRepository[]): Observable<Build[]> {
    const organization = this.configService.getOrganization();
    if (!organization || !params.projectId) {
      return throwError(() => new Error('Configuración incompleta'));
    }

    const queryParams = this.buildQueryParams(params);
    const url = AZURE_API_ENDPOINTS.BUILDS(organization, params.projectId, queryParams);
    
    // Crear mapa de repositorios para lookup rápido
    const repositoryMap = new Map<string, IRepository>();
    if (repositories) {
      repositories.forEach(repo => repositoryMap.set(repo.id, repo));
    }
    
    // Solo usar cache si no hay filtros específicos de fecha
    const repositoryIdsKey = params.repositoryIds ? params.repositoryIds.sort().join(',') : 'all';
    const cacheKey = params.startDate || params.endDate 
      ? null 
      : `builds_${params.projectId}_${repositoryIdsKey}_${params.days || 7}`;
    
    if (cacheKey) {
      const cached = this.cacheService.get<Build[]>(cacheKey);
      if (cached) {
        return of(cached);
      }
    }

    return this.azureApi.get<IBuildsApiResponse>(url).pipe(
      map(response => {
        const buildsData = response.value || [];
        
        // Convertir builds y asignar repositorios correctos
        let builds = buildsData.map(buildData => {
          // Buscar el repositorio en el mapa si está disponible
          const buildRepoId = buildData.repository?.id || buildData.sourceRepository?.id;
          let repository: IRepository | undefined;
          
          if (buildRepoId && repositoryMap.size > 0) {
            repository = repositoryMap.get(buildRepoId);
          }
          
          // Si no encontramos en el mapa, crear uno básico desde los datos del build
          if (!repository && buildData.repository) {
            repository = {
              id: buildData.repository.id || buildRepoId || '',
              name: buildData.repository.name || 'Unknown',
              url: buildData.repository.url || '',
              project: buildData.repository.project || { id: params.projectId!, name: '', description: '', lastUpdateTime: new Date() },
              defaultBranch: buildData.repository.defaultBranch || 'main'
            };
          }
          
          // Si aún no hay repositorio, usar uno por defecto
          if (!repository) {
            repository = {
              id: buildRepoId || 'unknown',
              name: 'Unknown Repository',
              url: '',
              project: { id: params.projectId!, name: '', description: '', lastUpdateTime: new Date() },
              defaultBranch: 'main'
            };
          }
          
          return Build.fromApiResponse(buildData, repository);
        });
        
        // Filtrar por repositorios si es necesario (filtrar en el cliente)
        if (params.repositoryIds && params.repositoryIds.length > 0) {
          builds = builds.filter(b => {
            const buildRepoId = b.repository?.id;
            return buildRepoId && params.repositoryIds!.includes(buildRepoId);
          });
        }
        
        // Filtrar por fecha si es necesario
        if (params.startDate || params.endDate) {
          builds = this.filterByDateRange(builds, params.startDate, params.endDate);
        }
        
        // Filtrar por status
        if (params.status) {
          builds = builds.filter(b => b.status === params.status);
        }
        
        // Filtrar por result
        if (params.result) {
          builds = builds.filter(b => b.result === params.result);
        }
        
        return builds;
      }),
      tap(builds => {
        if (cacheKey) {
          this.cacheService.set(cacheKey, builds);
        }
      })
    );
  }

  private buildQueryParams(params: IBuildReportParams): string {
    const queryParams: string[] = [];
    
    // NOTA: Azure DevOps API NO acepta repositoryId como query parameter
    // Debemos filtrar por repositoryId en el cliente después de obtener los builds
    
    if (params.days && !params.startDate && !params.endDate) {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - params.days);
      queryParams.push(`minTime=${startDate.toISOString()}`);
      queryParams.push(`maxTime=${endDate.toISOString()}`);
    } else if (params.startDate) {
      queryParams.push(`minTime=${params.startDate.toISOString()}`);
    } else if (params.endDate) {
      queryParams.push(`maxTime=${params.endDate.toISOString()}`);
    }
    
    if (params.status) {
      queryParams.push(`statusFilter=${params.status}`);
    }
    
    if (params.result) {
      queryParams.push(`resultFilter=${params.result}`);
    }
    
    queryParams.push('$top=1000'); // Limitar resultados
    
    return queryParams.join('&');
  }

  private filterByDateRange(builds: Build[], startDate?: Date, endDate?: Date): Build[] {
    return builds.filter(build => {
      const buildDate = build.startTime;
      if (startDate && buildDate < startDate) {
        return false;
      }
      if (endDate && buildDate > endDate) {
        return false;
      }
      return true;
    });
  }

  getBuild(projectId: string, buildId: string): Observable<Build> {
    const organization = this.configService.getOrganization();
    if (!organization) {
      return throwError(() => new Error('Organización de Azure no configurada'));
    }

    const url = AZURE_API_ENDPOINTS.BUILD(organization, projectId, buildId);

    return this.azureApi.get<any>(url).pipe(
      map(data => Build.fromApiResponse(data))
    );
  }

  clearCache(projectId?: string): void {
    if (projectId) {
      // Limpiar todos los caches relacionados con el proyecto
      this.cacheService.clearExpired();
    }
  }
}

