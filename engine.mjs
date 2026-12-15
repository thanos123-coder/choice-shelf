function ok(test, message) {
  if (!test) throw new Error(message);
}
function label(value, field) {
  ok(
    typeof value === "string" &&
      value.trim() === value &&
      value.length > 0 &&
      value.length <= 120 &&
      !/[|\u0000-\u001f]/.test(value),
    field + " must be a nonblank label of at most 120 characters, without edge spaces or pipes",
  );
}
function whole(value, field, min = 0, max = 1000000) {
  ok(
    Number.isSafeInteger(value) && value >= min && value <= max,
    field + " must be a whole number between " + min + " and " + max,
  );
}
function rows(data, table, fields, max, min = 0) {
  ok(
    Array.isArray(data) && data.length >= min && data.length <= max,
    table + " requires " + min + " to " + max + " rows",
  );
  let seen = new Set();
  for (const line of data) {
    for (const name of fields) label(line[name], table + "." + name);
    const id = fields.map((f) => line[f]).join("|");
    ok(!seen.has(id), "Duplicate " + table + " key " + id);
    seen.add(id);
  }
}

export const example = {
  stock: [
    { item: "Peas", category: "Vegetables", units: 4 },
    { item: "Corn", category: "Vegetables", units: 2 },
    { item: "Rice", category: "Grains", units: 11 },
    { item: "Soap", category: "Supplies", units: 1 },
  ],
  sessions: [
    { session: "Morning", visits: 6 },
    { session: "Evening", visits: 3 },
  ],
};
export function analyze({ stock, sessions }) {
  rows(stock, "stock", ["item"], 500);
  rows(sessions, "sessions", ["session"], 100, 1);
  const groups = new Map();
  for (const s of stock) {
    label(s.category, "category");
    whole(s.units, "units");
    if (!groups.has(s.category)) groups.set(s.category, []);
    groups.get(s.category).push(s);
  }
  let total = 0;
  for (const s of sessions) {
    whole(s.visits, "visits");
    total += s.visits;
  }
  ok(total > 0, "Provide at least one expected visit");
  const allocations = [],
    variety = [],
    byCategory = [],
    surplus = [],
    mixedPacking = [],
    itemVariety = [];
  for (const policy of ["Proportional", "First come"]) {
    const counts = sessions.map((s) => ({ policy, ...s, categories: 0, units: 0 }));
    for (const [category, items] of groups) {
      const available = items.reduce((sum, s) => sum + s.units, 0);
      const target = Math.min(total, available);
      const quotas = sessions.map((s, i) => ({
        i,
        units: Math.floor((s.visits * target) / total),
        remainder: (s.visits * target) % total,
      }));
      if (policy === "Proportional") {
        let extras = target - quotas.reduce((n, q) => n + q.units, 0);
        for (const q of [...quotas].sort((a, b) => b.remainder - a.remainder)) {
          if (!extras) break;
          q.units++;
          extras--;
        }
      } else {
        let left = target;
        for (const q of quotas) {
          q.units = Math.min(left, sessions[q.i].visits);
          left -= q.units;
        }
      }
      const countsBefore = Array(sessions.length).fill(0);
      const bins = items.map((x) => ({ ...x }));
      let at = 0;
      for (const q of quotas) {
        const window = counts[q.i];
        if (q.units) window.categories++;
        window.units += q.units;
        byCategory.push({
          policy,
          session: window.session,
          category,
          visits: window.visits,
          units: q.units,
          visitsWithoutUnit: window.visits - q.units,
        });
        let needed = q.units;
        while (needed) {
          while (bins[at].units === 0) at++;
          const bin = bins[at],
            units = Math.min(needed, bin.units);
          allocations.push({ policy, session: window.session, category, item: bin.item, units });
          countsBefore[q.i]++;
          bin.units -= units;
          needed -= units;
        }
      }
      for (const bin of bins) if (bin.units) surplus.push({ policy, ...bin });
      if (policy === "Proportional") {
        // Use the same amount of each item as the original plan. Only change
        // how those units are spread among remaining session allowances.
        let left = target;
        const remaining = quotas.map((q) => q.units);
        const distinct = Array(sessions.length).fill(0);
        for (const [j, item] of items.entries()) {
          const take = item.units - bins[j].units;
          if (!take) continue;
          const shares = remaining.map((capacity, i) => ({
            i,
            units: Math.floor((capacity * take) / left),
            remainder: (capacity * take) % left,
          }));
          let extra = take - shares.reduce((sum, v) => sum + v.units, 0);
          for (const share of [...shares].sort((a, b) => b.remainder - a.remainder)) {
            if (!extra) break;
            share.units++;
            extra--;
          }
          for (const { i, units } of shares)
            if (units) {
              mixedPacking.push({ session: sessions[i].session, category, item: item.item, units });
              remaining[i] -= units;
              distinct[i]++;
            }
          left -= take;
        }
        for (const { i, units } of quotas)
          itemVariety.push({
            session: sessions[i].session,
            category,
            units,
            originalItems: countsBefore[i],
            mixedItems: distinct[i],
            change: distinct[i] - countsBefore[i],
          });
      }
    }
    variety.push(...counts);
  }
  // Separate net gains from losses within a particular category. A session
  // can gain one kind of choice yet lose another.
  const totals = new Map(
    sessions.map((s) => [
      s.session,
      {
        session: s.session,
        originalItems: 0,
        mixedItems: 0,
        change: 0,
        categoriesGained: 0,
        categoriesLost: 0,
      },
    ]),
  );
  for (const row of itemVariety) {
    const t = totals.get(row.session);
    t.originalItems += row.originalItems;
    t.mixedItems += row.mixedItems;
    t.change += row.change;
    if (row.change > 0) t.categoriesGained++;
    if (row.change < 0) t.categoriesLost++;
  }
  const sessionChanges = [...totals.values()];
  const varietySummary = [
    {
      sessionsGaining: sessionChanges.filter((s) => s.change > 0).length,
      sessionsLosing: sessionChanges.filter((s) => s.change < 0).length,
      sessionsUnchanged: sessionChanges.filter((s) => !s.change).length,
      losingAnyCategory: sessionChanges.filter((s) => s.categoriesLost > 0).length,
    },
  ];
  return {
    variety,
    allocations,
    surplus,
    byCategory,
    itemVariety,
    mixedPacking,
    varietySummary,
    sessionChanges,
  };
}
