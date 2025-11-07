import { IBuild, IRepository } from '../interfaces/azure-models.interface';
import { Repository } from './repository.model';

export class Build implements IBuild {
  constructor(
    public id: string,
    public buildNumber: string,
    public status: 'succeeded' | 'failed' | 'canceled' | 'inProgress',
    public result: 'succeeded' | 'failed' | 'canceled' | 'partiallySucceeded',
    public startTime: Date,
    public finishTime: Date,
    public repository: IRepository,
    public sourceBranch: string
  ) {}

  static fromApiResponse(data: any, repository?: IRepository): Build {
    return new Build(
      data.id,
      data.buildNumber,
      data.status?.toLowerCase() || 'inProgress',
      data.result?.toLowerCase() || 'partiallySucceeded',
      new Date(data.startTime || Date.now()),
      data.finishTime ? new Date(data.finishTime) : new Date(),
      repository || Repository.fromApiResponse(data.repository || {}),
      data.sourceBranch || data.sourceVersion?.replace('refs/heads/', '') || 'unknown'
    );
  }

  static fromArray(data: any[], repository?: IRepository): Build[] {
    return data.map(item => Build.fromApiResponse(item, repository));
  }

  get duration(): number {
    return this.finishTime.getTime() - this.startTime.getTime();
  }

  get durationInMinutes(): number {
    return Math.round(this.duration / (1000 * 60));
  }

  isSuccessful(): boolean {
    return this.result === 'succeeded';
  }
}

