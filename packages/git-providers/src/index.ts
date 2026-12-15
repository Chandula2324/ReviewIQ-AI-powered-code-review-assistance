export interface GitProvider {
  getPullRequest(
    repository: string,
    pullRequestNumber: number
  ): Promise<PullRequestData>;
}

export interface PullRequestData {
  id: string;
  number: number;
  title: string;
  description: string | null;
  author: string;
  baseBranch: string;
  headBranch: string;
  diff: string;
}