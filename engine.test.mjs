import { test } from "node:test";
import assert from "node:assert/strict";
import { example, analyze } from "./engine.mjs";

test("reserve a four and two split and keep an extra category in the evening", () => {
  const r = analyze(example);
  assert.deepEqual(
    r.allocations
      .filter((a) => a.category === "Vegetables" && a.policy === "Proportional")
      .map((a) => a.units),
    [4, 2],
  );
  assert.equal(r.variety[1].categories, 2);
  assert.equal(r.variety[3].categories, 1);
  assert.equal(r.surplus[0].units, 2);
});
test("zero expected visits receive nothing", () => {
  const x = structuredClone(example);
  x.sessions[0].visits = 0;
  assert.equal(analyze(x).variety[0].units, 0);
});
test("tied remainder goes to earlier session", () => {
  const x = structuredClone(example);
  x.sessions[0].visits = 3;
  assert.equal(analyze(x).allocations.find((a) => a.item === "Soap").session, "Morning");
});
test("empty forecasts cannot be apportioned", () =>
  assert.throws(() => analyze({ ...example, sessions: [{ session: "Late", visits: 0 }] }), /expected visit/));

test("replaying an exported workspace preserves the original rows and result", () => {
  const copy = structuredClone(example);
  const first = analyze(copy);
  assert.deepEqual(copy, example);
  assert.deepEqual(analyze(JSON.parse(JSON.stringify(copy))), JSON.parse(JSON.stringify(first)));
});

test("A stocked category can still fall short for most visitors", () => {
  const x = structuredClone(example);
  x.sessions[1].visits = 7;
  const { byCategory } = analyze(x);
  const supplies = byCategory.filter((v) => v.category === "Supplies" && v.policy === "Proportional");
  assert.deepEqual(
    supplies.map((v) => [v.units, v.visitsWithoutUnit]),
    [
      [0, 6],
      [1, 6],
    ],
  );
});

test("Spread peas and corn across both windows while retaining four and two units", () => {
  const r = analyze(example);
  assert.deepEqual(
    r.mixedPacking.filter((x) => x.category === "Vegetables").map((x) => [x.item, x.session, x.units]),
    [
      ["Peas", "Morning", 3],
      ["Peas", "Evening", 1],
      ["Corn", "Morning", 1],
      ["Corn", "Evening", 1],
    ],
  );
  assert.deepEqual(
    r.itemVariety.filter((x) => x.category === "Vegetables").map((x) => x.change),
    [1, 1],
  );
});
test("A single package stays intact and a no-visit session receives no items", () => {
  const x = structuredClone(example);
  x.sessions.push({ session: "Closed", visits: 0 });
  const r = analyze(x);
  assert.deepEqual(
    r.mixedPacking.filter((a) => a.item === "Soap").map((a) => a.units),
    [1],
  );
  assert.ok(!r.mixedPacking.some((a) => a.session === "Closed"));
});
test("Both item totals and session quotas survive rounding with sparse and surplus stock", () => {
  for (const units of [0, 1, 3, 7, 18, 1000000]) {
    const x = structuredClone(example);
    x.stock[0].units = units;
    x.sessions.push({ session: "Late", visits: 7 });
    const r = analyze(x);
    const sum = (rows) => rows.reduce((n, a) => n + a.units, 0);
    for (const s of x.stock)
      assert.equal(
        sum(r.mixedPacking.filter((a) => a.item === s.item)),
        sum(r.allocations.filter((a) => a.policy === "Proportional" && a.item === s.item)),
      );
    for (const v of r.itemVariety)
      assert.equal(
        sum(r.mixedPacking.filter((a) => a.category === v.category && a.session === v.session)),
        v.units,
      );
  }
});

test("Redistribution can leave a session with fewer choices at an unchanged quota", () => {
  const stock = [1, 4, 1].map((units, i) => ({ item: "Fruit " + i, category: "Fruit", units }));
  const sessions = [2, 3, 1].map((visits, i) => ({ session: "S" + i, visits }));
  const r = analyze({ stock, sessions });
  assert.deepEqual(r.varietySummary, [
    { sessionsGaining: 1, sessionsLosing: 1, sessionsUnchanged: 1, losingAnyCategory: 1 },
  ]);
  assert.deepEqual(
    r.sessionChanges.map((s) => s.change),
    [-1, 2, 0],
  );
  assert.deepEqual(
    r.itemVariety.map((t) => t.units),
    [2, 3, 1],
  );
  assert.equal(analyze({ stock: [], sessions }).varietySummary[0].sessionsUnchanged, 3);
});
