import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { ticket, train } from "./art.mjs";

const query = `query Activity($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

// Always use whole UTC dates. The last window is yesterday, even on Jan 1.
export function datesFor(now) {
  const end = Date.parse(now.toISOString().slice(0, 10) + "T00:00:00Z");
  return Array.from({ length: 28 }, (_, i) =>
    new Date(end - (28 - i) * 86400000).toISOString().slice(0, 10),
  );
}

export function selectDays(dates, rows) {
  const counts = new Map();
  for (const { date, contributionCount } of rows) {
    if (!dates.includes(date)) continue; // GitHub may pad the first and last weeks
    if (
      counts.has(date) ||
      !Number.isSafeInteger(contributionCount) ||
      contributionCount < 0
    )
      throw new Error("Invalid calendar entry for " + date);
    counts.set(date, contributionCount);
  }
  return dates.map((date) => {
    if (!counts.has(date))
      throw new Error("Incomplete calendar. Missing " + date);
    return { date, contributionCount: counts.get(date) };
  });
}

export async function readCalendar(
  login,
  token,
  now = new Date(),
  request = fetch,
) {
  if (!login || !token)
    throw new Error("GITHUB_REPOSITORY_OWNER and GITHUB_TOKEN are required.");
  const dates = datesFor(now);
  const variables = {
    login,
    from: dates[0] + "T00:00:00Z",
    to: dates.at(-1) + "T23:59:59Z",
  };
  const res = await request("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      "User-Agent": "midnight-express-profile",
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error("GitHub API returned HTTP " + res.status);
  const { data, errors } = await res.json();
  if (errors?.length)
    throw new Error("GitHub GraphQL error: " + errors[0].message);
  const weeks =
    data?.user?.contributionsCollection?.contributionCalendar?.weeks;
  if (!Array.isArray(weeks))
    throw new Error("GitHub did not return a contribution calendar.");
  return selectDays(
    dates,
    weeks.flatMap((week) => week.contributionDays),
  );
}

export function render(days) {
  const values = days.map((d) => d.contributionCount);
  const stats = [
    values.reduce((a, v) => a + v, 0),
    values.filter(Boolean).length,
    Math.max(...values),
  ];
  const summary =
    stats[0] +
    " contributions across " +
    stats[1] +
    " active days. Highest daily count of " +
    stats[2] +
    ".";
  const calendar = [
    "# Midnight Express",
    "",
    days[0].date + " to " + days.at(-1).date + " · UTC",
    "",
    summary,
    "",
    "Read the four carriages from left to right, starting with the oldest day. Each carries seven days.",
    "",
    "Blue windows mark 0 contributions, amber 1–2, gold 3–5 and pale yellow 6 or more.",
    "",
    "| Date | Contributions |",
    "| --- | ---: |",
    ...days.map((d) => "| " + d.date + " | " + d.contributionCount + " |"),
    "",
    "[Back to the profile](../../README.md#github-activity)",
    "",
  ].join("\n");
  return {
    "ticket.svg": ticket(stats, days, false),
    "ticket-mobile.svg": ticket(stats, days, true),
    "train.svg": train(values),
    "train-still.svg": train(values, true),
    "calendar.md": calendar,
  };
}

export function save(
  days,
  dir = new URL("../../assets/express/", import.meta.url),
) {
  const files = render(days);
  mkdirSync(dir, { recursive: true });
  for (const [name, body] of Object.entries(files))
    writeFileSync(new URL(name, dir), body);
  console.log(
    "Rendered " + days[0].date + " through " + days.at(-1).date + " UTC.",
  );
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const days = await readCalendar(
    process.env.GITHUB_REPOSITORY_OWNER,
    process.env.GITHUB_TOKEN,
  );
  save(days);
}
