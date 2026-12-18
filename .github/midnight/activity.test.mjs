import assert from "node:assert/strict";
import test from "node:test";
import { datesFor, readCalendar, render, selectDays } from "./update.mjs";

const now = new Date("2024-03-01T02:17:00Z");
const dates = datesFor(now);
const rows = dates.map((date, i) => ({ date, contributionCount: i % 7 }));
const reply = (payload) => async () => ({
  ok: true,
  json: async () => payload,
});
const weeks = Array.from({ length: 4 }, (_, i) => ({
  contributionDays: rows.slice(i * 7, i * 7 + 7),
}));
const valid = {
  data: {
    user: { contributionsCollection: { contributionCalendar: { weeks } } },
  },
};

test("whole UTC dates across leap day and New Year", () => {
  assert.equal(dates.length, 28);
  assert.equal(dates[0], "2024-02-02");
  assert.equal(dates[27], "2024-02-29");
  const january = datesFor(new Date("2025-01-01T00:00:00Z"));
  assert.equal(january[0], "2024-12-04");
  assert.equal(january.at(-1), "2024-12-31");
});
test("GraphQL query covers the intended UTC dates", async () => {
  const days = await readCalendar(
    "test-user",
    "fixture",
    now,
    async (url, options) => {
      assert.equal(url, "https://api.github.com/graphql");
      assert.deepEqual(JSON.parse(options.body).variables, {
        login: "test-user",
        from: "2024-02-02T00:00:00Z",
        to: "2024-02-29T23:59:59Z",
      });
      return reply(valid)();
    },
  );
  assert.deepEqual(days, rows);
});
test("sorts by date and omits dates outside the range", () => {
  assert.deepEqual(
    selectDays(
      dates,
      [...rows, { date: "2024-03-01", contributionCount: 88 }].reverse(),
    ),
    rows,
  );
});
test("missing, negative and duplicate counts fail closed", () => {
  assert.throws(() => selectDays(dates, rows.slice(1)), /Missing/);
  assert.throws(() => selectDays(dates, [...rows, rows[0]]), /Invalid/);
  assert.throws(
    () =>
      selectDays(dates, [
        { date: dates[0], contributionCount: -1 },
        ...rows.slice(1),
      ]),
    /Invalid/,
  );
});
test("network and GraphQL errors cannot turn into blank days", async () => {
  await assert.rejects(
    readCalendar("user", "fixture", now, async () => ({
      ok: false,
      status: 403,
    })),
    /403/,
  );
  await assert.rejects(
    readCalendar(
      "user",
      "fixture",
      now,
      reply({ ...valid, errors: [{ message: "partial" }] }),
    ),
    /partial/,
  );
  await assert.rejects(
    readCalendar("user", "fixture", now, reply({ data: { user: null } })),
    /calendar/,
  );
});
test("two tickets, table and all four weeks agree", () => {
  const art = render(rows);
  for (const name of ["ticket.svg", "ticket-mobile.svg"]) {
    assert.match(
      art[name],
      /84 contributions on 24 days with a peak of 6 in one day/,
    );
  }
  assert.match(art["calendar.md"], /84 contributions across 24 active days/);
  const windows = [...art["train.svg"].matchAll(/class="pane p(\d)"/g)].map(
    (m) => Number(m[1]),
  );
  assert.deepEqual(windows, Array(4).fill([0, 1, 1, 2, 2, 2, 3]).flat());
  assert.deepEqual(art, render(rows));
});
test("a quiet month is valid, and every window is blue", () => {
  const art = render(dates.map((date) => ({ date, contributionCount: 0 })));
  assert.equal(art["train.svg"].match(/class="pane p0"/g).length, 28);
  assert.match(art["ticket.svg"], /0 contributions on 0 days/);
});
test("the reduced-motion image preserves every window without animation", () => {
  const art = render(rows);
  assert.doesNotMatch(art["train-still.svg"], /@keyframes/);
  assert.match(art["train.svg"], /@keyframes journey/);
  assert.equal(
    art["train.svg"].split("</style>")[1],
    art["train-still.svg"].split("</style>")[1],
  );
});
