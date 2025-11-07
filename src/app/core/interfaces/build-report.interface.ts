import { IBuild } from './azure-models.interface';

export interface IBuildReport {
  builds: IBuild[];
  dateRange: {
    startDate: Date;
    endDate: Date;
  };
  filters?: {
    repositoryIds?: string[];
    status?: IBuild['status'];
    result?: IBuild['result'];
  };
}

export interface IBuildReportParams {
  repositoryIds?: string[]; // Array de IDs de repositorios
  projectId?: string;
  days?: number;
  startDate?: Date;
  endDate?: Date;
  status?: IBuild['status'];
  result?: IBuild['result'];
}

