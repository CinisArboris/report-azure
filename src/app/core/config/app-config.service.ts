import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';

export interface IAppConfig {
  azureOrganization: string;
  azureToken: string;
  defaultReportDays: number;
  cacheTimeout: number; // en milisegundos
  apiBaseUrl: string;
}

@Injectable({
  providedIn: 'root'
})
export class AppConfigService {
  private config: IAppConfig;

  constructor() {
    this.config = {
      azureOrganization: environment.azureOrganization || '',
      azureToken: environment.azureToken || '',
      defaultReportDays: environment.defaultReportDays || 7,
      cacheTimeout: (environment.cacheTimeoutMinutes || 15) * 60 * 1000,
      apiBaseUrl: environment.apiBaseUrl || 'https://dev.azure.com'
    };
  }

  getConfig(): IAppConfig {
    return { ...this.config };
  }

  getOrganization(): string {
    return this.config.azureOrganization;
  }

  getToken(): string {
    return this.config.azureToken;
  }

  getDefaultReportDays(): number {
    return this.config.defaultReportDays;
  }

  getCacheTimeout(): number {
    return this.config.cacheTimeout;
  }

  getApiBaseUrl(): string {
    return this.config.apiBaseUrl;
  }

  updateConfig(partialConfig: Partial<IAppConfig>): void {
    this.config = { ...this.config, ...partialConfig };
  }

  isConfigured(): boolean {
    return !!this.config.azureOrganization && !!this.config.azureToken;
  }
}

