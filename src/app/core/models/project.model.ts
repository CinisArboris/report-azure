import { IProject } from '../interfaces/azure-models.interface';

export class Project implements IProject {
  constructor(
    public id: string,
    public name: string,
    public description: string,
    public lastUpdateTime: Date
  ) {}

  static fromApiResponse(data: any): Project {
    return new Project(
      data.id,
      data.name,
      data.description || '',
      new Date(data.lastUpdateTime || Date.now())
    );
  }

  static fromArray(data: any[]): Project[] {
    return data.map(item => Project.fromApiResponse(item));
  }
}

