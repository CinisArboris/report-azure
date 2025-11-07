import { IRepository, IProject } from '../interfaces/azure-models.interface';
import { Project } from './project.model';

export class Repository implements IRepository {
  constructor(
    public id: string,
    public name: string,
    public url: string,
    public project: IProject,
    public defaultBranch: string
  ) {}

  static fromApiResponse(data: any, project?: IProject): Repository {
    return new Repository(
      data.id,
      data.name,
      data.url || data.remoteUrl || '',
      project || Project.fromApiResponse(data.project || {}),
      data.defaultBranch || 'main'
    );
  }

  static fromArray(data: any[], project?: IProject): Repository[] {
    return data.map(item => Repository.fromApiResponse(item, project));
  }
}

