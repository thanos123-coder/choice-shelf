# Choice Shelf

Community operations · Product report · Version 0.2.0 · 15 December 2026

**Help pantry organizers divide stock across pickup sessions so late arrivals retain a choice of items.**

## Who would open it

A pantry coordinator wants later pickup sessions to retain variety. With six units of one category and expected visits of six then three, a proportional reserve sends four units to the first session and two to the second. Unrestricted early pickup could consume all six.

## Spread choices across pickup sessions

The pantry sets aside four vegetable packages for Morning and two for Evening. The supplied stock order sends all the peas to Morning and all the corn to Evening. Both windows count Vegetables as present, even though neither offers a choice between the two foods.

Added an alternative item mix using the same category quotas and the same number of packages of each item.

Select `itemVariety` in **Results**. Read change to see where the number of different items rises or falls. Use mixedPacking for the exact packages to stage without changing category quotas.

**Worked example** — Morning receives three peas and one corn, while Evening receives one of each. Both still receive four and two vegetable packages respectively.

## Research and comparison

* [Central Pennsylvania Food Bank · Choice pantry toolkit](https://www.centralpafoodbank.org/wp-content/uploads/2025/02/Choice-Pantry-Toolkit_2024.pdf#page=23) — The ordering example groups several products such as rice and bread under a grain allowance. A category total and the actual items available within it answer different questions.

* [LSU AgCenter · Client-choice food pantry guide](https://www.lsuagcenter.com/~/media/system/3/a/3/c/3a3c8cb8c7be49b1751b2cc8a68de1e7/p3788_clientchoicefoodpantryguidenew_ai0221llosaviopdf.pdf#page=3) — The category model lets guests select individual items under a category allowance. A useful staging plan can preserve that allowance while making the item mix visible.

The current largest-remainder policy sets whole-package quotas by visit share. It then fills those quotas in stock order. A second distribution within each category can spread products between sessions while preserving every original quota and the total quantity drawn from each item.

## Design and verification for version 0.2

Add an alternative packing list by item and session. Alongside it, report the number of distinct stocked items before and after the change for each session and category so organizers can see where choice improves or narrows.

Use the same item quantities as the proportional plan. For each item apportion its packages according to each window’s remaining category allowance. Round down, distribute leftovers by fractional remainder and session order, then reduce the allowances before placing the next item. Processing counts instead of individual packages keeps work bounded even for large deliveries.

**Check this case** — Four peas and two corn become three peas plus one corn in Morning and one of each in Evening. The quotas remain four and two, and both windows now display two items. A single soap package can appear in only one session, and zero-visit windows must remain empty.

This is an inventory allocation heuristic. It cannot guarantee the best possible variety, forecast guest preferences or ensure every visitor sees every item.

**Implementation limits** — Rounding follows session order on a tie. More variety on the shelf does not guarantee every visitor sees every item.

## Follow-up review

Added counts of sessions that gain, lose or retain their range of items, plus a warning count for losses in any category.

Check varietySummary before switching packing plans. Follow sessionsLosing and losingAnyCategory to sessionChanges, then use itemVariety to locate the affected categories.

**Regression case** — Three deliveries of one, four and one fruit packages across quotas of two, three and one produce one session gaining variety, one losing and one unchanged.

Totals count distinct item codes. A gain in one category can cancel a loss in another, and a single package counts as a choice.

## Alternate example · Evening visits overtake morning visits

With seven evening visits and six morning visits, the single soap package goes to the evening under proportional allocation. Evening pickup gets three categories and ten units, compared with one category and five units under first come.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `variety` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Check how many visitors could receive a unit in each category. A session with one soap package counts as offering supplies even if six visitors would go without.

## Why build a separate tool

Allocate whole units by expected visits across time windows, compare against first-come depletion and expose each session’s remaining category variety without collecting client identities.

Try that task with [chromagic-development/OpenPantry](https://github.com/chromagic-development/OpenPantry) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`food pantry allocation stars:>=1000`](https://github.com/search?type=repositories&q=food+pantry+allocation+stars%3A%3E%3D1000) returned 0 of up to 12 leads. [`food pantry allocation in:name,description,topics stars:1..999`](https://github.com/search?type=repositories&q=food+pantry+allocation+in%3Aname%2Cdescription%2Ctopics+stars%3A1..999) returned 0 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`stock`** — Use one row per item code with category and units in whole individual packages. Multiple items can share a category.

* **`sessions`** — Use a unique session label in opening order and visits as the expected whole visitor count. At least one session must expect visitors.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Assume each visitor could take one unit per category. Cap each category’s distribution at total visits. Divide available units by visitor shares, round down and give leftovers to the largest fractional shares, breaking ties in session order. Fill those quotas from items in stock order. Compare with consuming each category in session order up to each visit count.

## What to do with the result

Use allocations to stage items, variety to compare available category counts under both policies and surplus for unassigned packages. Change the late session forecast to see which categories disappear first.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`stock`** — `item` (string), `category` (string), `units` (number)

* **`sessions`** — `session` (string), `visits` (number)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`variety`** · 4 → 4 rows. `policy`, `session`, `visits`, `categories`, `units`.

* **`allocations`** · 10 → 11 rows. `policy`, `session`, `category`, `item`, `units`.

* **`surplus`** · 2 → 0 rows. `policy`, `item`, `category`, `units`.

* **`byCategory`** · 12 → 12 rows. `policy`, `session`, `category`, `visits`, `units`, `visitsWithoutUnit`.

* **`itemVariety`** · 6 → 6 rows. `session`, `category`, `units`, `originalItems`, `mixedItems`, `change`.

* **`mixedPacking`** · 7 → 7 rows. `session`, `category`, `item`, `units`.

* **`varietySummary`** · 1 → 1 rows. `sessionsGaining`, `sessionsLosing`, `sessionsUnchanged`, `losingAnyCategory`.

* **`sessionChanges`** · 2 → 2 rows. `session`, `originalItems`, `mixedItems`, `change`, `categoriesGained`, `categoriesLost`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

An available category may have only one package. The model describes a staging plan. Guest preferences, individual access and actual choices remain unknown.

## Acceptance cases

Six units across six and three visits split four and two. A zero-visit session receives nothing. More units than total visits leave a positive surplus.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Reserve a four and two split and keep an extra category in the evening
* Zero expected visits receive nothing
* Tied remainder goes to earlier session
* Empty forecasts cannot be apportioned
* Replaying an exported workspace preserves the original rows and result
* A stocked category can still fall short for most visitors
* Spread peas and corn across both windows while retaining four and two units
* A single package stays intact and a no-visit session receives no items
* Both item totals and session quotas survive rounding with sparse and surplus stock
* Redistribution can leave a session with fewer choices at an unchanged quota

## Pilot before broader release

For one pickup day, compare categories present at each opening, later stockouts and remaining packages with the usual arrangement.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
