import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { Chart, registerables } from 'chart.js';
import * as ChartDataLabels from 'chartjs-plugin-datalabels';

// Registrar todos los componentes de Chart.js (controladores, escalas, elementos, etc.)
Chart.register(...registerables);
// Registrar el plugin de data labels
Chart.register(ChartDataLabels.default || ChartDataLabels);

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
