import { Injectable, inject } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { BuildService } from '../azure/build.service';
import { RepositoryService } from '../azure/repository.service';
import { IBuildReport, IBuildReportParams } from '../../core/interfaces/build-report.interface';
import { IBuild } from '../../core/interfaces/azure-models.interface';
import { AppConfigService } from '../../core/config/app-config.service';

@Injectable({
  providedIn: 'root'
})
export class BuildReportService {
  private buildService = inject(BuildService);
  private repositoryService = inject(RepositoryService);
  private configService = inject(AppConfigService);

  generateReport(params: IBuildReportParams): Observable<IBuildReport> {
    if (!params.projectId) {
      throw new Error('Project ID es requerido');
    }

    // Obtener todos los repositorios del proyecto primero
    return this.repositoryService.getRepositories({ 
      id: params.projectId, 
      name: '', 
      description: '', 
      lastUpdateTime: new Date() 
    } as any).pipe(
      switchMap(repositories => {
        // Si hay repositoryIds específicos, filtrar los repositorios
        let selectedRepositories = repositories;
        if (params.repositoryIds && params.repositoryIds.length > 0) {
          selectedRepositories = repositories.filter(r => params.repositoryIds!.includes(r.id));
        }

        // Obtener builds con los repositorios seleccionados
        return this.buildService.getBuilds(params, selectedRepositories).pipe(
          map(builds => this.createReport(builds, params))
        );
      })
    );
  }

  private createReport(builds: IBuild[], params: IBuildReportParams): IBuildReport {
    const days = params.days || this.configService.getDefaultReportDays();
    const endDate = params.endDate || new Date();
    const startDate = params.startDate || (() => {
      const date = new Date();
      date.setDate(date.getDate() - days);
      return date;
    })();

    return {
      builds,
      dateRange: {
        startDate,
        endDate
      },
      filters: {
        repositoryIds: params.repositoryIds,
        status: params.status,
        result: params.result
      }
    };
  }
}

