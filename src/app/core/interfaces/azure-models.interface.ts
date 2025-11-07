export interface IProject {
  id: string;
  name: string;
  description: string;
  lastUpdateTime: Date;
}

export interface IRepository {
  id: string;
  name: string;
  url: string;
  project: IProject;
  defaultBranch: string;
}

export interface IBuild {
  id: string;
  buildNumber: string;
  status: 'succeeded' | 'failed' | 'canceled' | 'inProgress';
  result: 'succeeded' | 'failed' | 'canceled' | 'partiallySucceeded';
  startTime: Date;
  finishTime: Date;
  repository: IRepository;
  sourceBranch: string;
}

