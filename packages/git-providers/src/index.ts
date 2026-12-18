
export type GitProviderType = 'github' | 'gitlab' | 'bitbucket';

export interface RepositoryData {
  id: string;
  owner: string;
  name: string;
  fullName: string;
  defaultBranch: string;
  isPrivate: boolean;
  url: string;
}

export interface PullRequestData {
  id: string;
  number: number;
  title: string;
  description: string | null;
  author: string;
  baseBranch: string;
  headBranch: string;
  state: 'open' | 'closed';
  url: string;
}

export interface GitProvider {
  getRepository(
    owner: string,
    repository: string,
  ): Promise<RepositoryData>;

  getPullRequest(
    owner: string,
    repository: string,
    pullRequestNumber: number,
  ): Promise<PullRequestData>;

  getPullRequestDiff(
    owner: string,
    repository: string,
    pullRequestNumber: number,
  ): Promise<string>;
}
