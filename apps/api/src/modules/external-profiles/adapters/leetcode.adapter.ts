// The ONLY file that talks to LeetCode's endpoint, per ARCHITECTURE.md §12.1.
// LeetCode has no official public API (spec §15.7) — this hits the same
// undocumented GraphQL endpoint community stat-tracker sites use. Best-effort:
// a breaking change upstream surfaces as a sync failure, never fake data.
export class LeetcodeSyncError extends Error {}

export interface LeetcodeDifficultyStat {
  solved: number;
  total: number;
}

export interface LeetcodeSubmissionDay {
  date: string; // YYYY-MM-DD
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface LeetcodeStatistics {
  ranking: number | null;
  totalSolved: number;
  totalQuestions: number;
  easy: LeetcodeDifficultyStat;
  medium: LeetcodeDifficultyStat;
  hard: LeetcodeDifficultyStat;
  consistency: {
    totalSubmissions: number;
    activeDays: number;
    currentStreak: number;
    longestStreak: number;
    calendar: LeetcodeSubmissionDay[];
  };
}

const QUERY = `
  query userProblemsSolved($username: String!, $yearCurrent: Int!, $yearPrev: Int!) {
    matchedUser(username: $username) {
      submitStatsGlobal { acSubmissionNum { difficulty count } }
      profile { ranking }
      calendarCurrent: userCalendar(year: $yearCurrent) { submissionCalendar }
      calendarPrev: userCalendar(year: $yearPrev) { submissionCalendar }
    }
    allQuestionsCount { difficulty count }
  }
`;

const DAY_SECONDS = 86400;
const WINDOW_DAYS = 365;

function levelFor(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count <= 1) return 1;
  if (count <= 3) return 2;
  if (count <= 6) return 3;
  return 4;
}

// LeetCode's own `userCalendar(year)` only covers one Jan-Dec calendar
// year, not a rolling window — merge the current + previous year and slice
// the trailing 365 days, matching the rolling heatmap on leetcode.com/u/*.
function buildConsistency(
  calendarCurrent: { submissionCalendar: string } | null,
  calendarPrev: { submissionCalendar: string } | null,
): LeetcodeStatistics["consistency"] {
  const merged: Record<string, number> = {
    ...JSON.parse(calendarPrev?.submissionCalendar ?? "{}"),
    ...JSON.parse(calendarCurrent?.submissionCalendar ?? "{}"),
  };

  const todayStart = Math.floor(Date.now() / 1000 / DAY_SECONDS) * DAY_SECONDS;
  const windowStart = todayStart - (WINDOW_DAYS - 1) * DAY_SECONDS;

  const calendar: LeetcodeSubmissionDay[] = [];
  for (let ts = windowStart; ts <= todayStart; ts += DAY_SECONDS) {
    const count = merged[String(ts)] ?? 0;
    calendar.push({ date: new Date(ts * 1000).toISOString().slice(0, 10), count, level: levelFor(count) });
  }

  let totalSubmissions = 0;
  let activeDays = 0;
  let longestStreak = 0;
  let running = 0;
  for (const day of calendar) {
    totalSubmissions += day.count;
    if (day.count > 0) {
      activeDays += 1;
      running += 1;
      longestStreak = Math.max(longestStreak, running);
    } else {
      running = 0;
    }
  }

  let currentStreak = 0;
  for (let i = calendar.length - 1; i >= 0; i--) {
    if (calendar[i].count > 0) currentStreak += 1;
    else break;
  }

  return { totalSubmissions, activeDays, currentStreak, longestStreak, calendar };
}

function byDifficulty(list: Array<{ difficulty: string; count: number }>): Record<string, number> {
  return Object.fromEntries(list.map((x) => [x.difficulty, x.count]));
}

export async function fetchLeetcodeStatistics(username: string): Promise<LeetcodeStatistics> {
  const now = new Date();
  const res = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json", Referer: "https://leetcode.com", "User-Agent": "placivo-app" },
    body: JSON.stringify({
      query: QUERY,
      variables: { username, yearCurrent: now.getUTCFullYear(), yearPrev: now.getUTCFullYear() - 1 },
    }),
  });
  if (!res.ok) throw new LeetcodeSyncError(`LeetCode API error: ${res.status}`);

  const json = (await res.json()) as {
    errors?: Array<{ message: string }>;
    data?: {
      matchedUser: {
        submitStatsGlobal: { acSubmissionNum: Array<{ difficulty: string; count: number }> };
        profile: { ranking: number | null };
        calendarCurrent: { submissionCalendar: string } | null;
        calendarPrev: { submissionCalendar: string } | null;
      } | null;
      allQuestionsCount: Array<{ difficulty: string; count: number }>;
    };
  };
  if (json.errors?.length) throw new LeetcodeSyncError(json.errors[0].message);
  if (!json.data?.matchedUser) throw new LeetcodeSyncError(`LeetCode user "${username}" not found`);

  const solved = byDifficulty(json.data.matchedUser.submitStatsGlobal.acSubmissionNum);
  const totals = byDifficulty(json.data.allQuestionsCount);

  return {
    ranking: json.data.matchedUser.profile?.ranking ?? null,
    totalSolved: solved.All ?? 0,
    totalQuestions: totals.All ?? 0,
    easy: { solved: solved.Easy ?? 0, total: totals.Easy ?? 0 },
    medium: { solved: solved.Medium ?? 0, total: totals.Medium ?? 0 },
    hard: { solved: solved.Hard ?? 0, total: totals.Hard ?? 0 },
    consistency: buildConsistency(json.data.matchedUser.calendarCurrent, json.data.matchedUser.calendarPrev),
  };
}
