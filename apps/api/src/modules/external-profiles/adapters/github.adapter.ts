import { config } from "../../../shared/config";

const GITHUB_API = "https://api.github.com";

// The ONLY file that talks to GitHub's API, per ARCHITECTURE.md §12.1 ("any
// module importing a third-party provider SDK... outside adapters/").
export class GithubSyncError extends Error {}

export interface GithubRepo {
  name: string;
  description: string | null;
  url: string;
  language: string | null;
  stars: number;
  forks: number;
}

export interface GithubContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GithubStatistics {
  avatarUrl: string | null;
  bio: string | null;
  publicRepos: number;
  followers: number;
  topRepos: GithubRepo[];
  contributions: {
    total: number;
    calendar: GithubContributionDay[];
  };
}

const CONTRIBUTION_LEVEL: Record<string, 0 | 1 | 2 | 3 | 4> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

export async function fetchGithubStatistics(username: string): Promise<GithubStatistics> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "placivo-app",
  };
  if (config.githubToken) headers.Authorization = `Bearer ${config.githubToken}`;

  const profileRes = await fetch(`${GITHUB_API}/users/${encodeURIComponent(username)}`, { headers });
  if (profileRes.status === 404) throw new GithubSyncError(`GitHub user "${username}" not found`);
  if (!profileRes.ok) throw new GithubSyncError(`GitHub API error: ${profileRes.status}`);
  const profile = (await profileRes.json()) as {
    avatar_url?: string;
    bio?: string | null;
    public_repos?: number;
    followers?: number;
  };

  const reposRes = await fetch(
    `${GITHUB_API}/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=100&type=owner`,
    { headers },
  );
  if (!reposRes.ok) throw new GithubSyncError(`GitHub API error fetching repos: ${reposRes.status}`);
  const repos = (await reposRes.json()) as Array<{
    name: string;
    description: string | null;
    html_url: string;
    language: string | null;
    stargazers_count: number;
    forks_count: number;
    fork: boolean;
  }>;

  const topRepos: GithubRepo[] = repos
    .filter((r) => !r.fork)
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 6)
    .map((r) => ({
      name: r.name,
      description: r.description,
      url: r.html_url,
      language: r.language,
      stars: r.stargazers_count,
      forks: r.forks_count,
    }));

  const contributions = config.githubToken
    ? await fetchContributionCalendar(username, headers)
    : { total: 0, calendar: [] };

  return {
    avatarUrl: profile.avatar_url ?? null,
    bio: profile.bio ?? null,
    publicRepos: profile.public_repos ?? 0,
    followers: profile.followers ?? 0,
    topRepos,
    contributions,
  };
}

async function fetchContributionCalendar(
  username: string,
  headers: Record<string, string>,
): Promise<GithubStatistics["contributions"]> {
  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays { date contributionCount contributionLevel }
            }
          }
        }
      }
    }
  `;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { login: username } }),
  });
  if (!res.ok) throw new GithubSyncError(`GitHub GraphQL error: ${res.status}`);
  const json = (await res.json()) as {
    errors?: Array<{ message: string }>;
    data?: {
      user: {
        contributionsCollection: {
          contributionCalendar: {
            totalContributions: number;
            weeks: Array<{ contributionDays: Array<{ date: string; contributionCount: number; contributionLevel: string }> }>;
          };
        };
      } | null;
    };
  };
  if (json.errors?.length) throw new GithubSyncError(json.errors[0].message);
  if (!json.data?.user) throw new GithubSyncError(`GitHub user "${username}" not found`);

  const calendar = json.data.user.contributionsCollection.contributionCalendar;
  const days: GithubContributionDay[] = calendar.weeks.flatMap((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      level: CONTRIBUTION_LEVEL[day.contributionLevel] ?? 0,
    })),
  );

  return { total: calendar.totalContributions, calendar: days };
}
