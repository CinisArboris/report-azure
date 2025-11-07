import { Routes } from '@angular/router';
import { azureConfigGuard } from './guards/azure-config.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/build-reports/build-dashboard.component').then(m => m.BuildDashboardComponent),
    canActivate: [azureConfigGuard]
  },
  {
    path: 'dashboard',
    redirectTo: '',
    pathMatch: 'full'
  }
];
