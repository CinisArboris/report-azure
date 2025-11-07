import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AppConfigService } from '../core/config/app-config.service';

export const azureConfigGuard: CanActivateFn = (route, state) => {
  const configService = inject(AppConfigService);
  const router = inject(Router);

  if (!configService.isConfigured()) {
    // Permitir acceso pero mostrar advertencia
    return true;
  }

  return true;
};

