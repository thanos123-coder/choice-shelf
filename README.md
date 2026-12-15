# Choice Shelf

Help pantry organizers divide stock across pickup sessions so late arrivals retain a choice of items.

A pantry coordinator wants later pickup sessions to retain variety. With six units of one category and expected visits of six then three, a proportional reserve sends four units to the first session and two to the second. Unrestricted early pickup could consume all six.

## Spread choices across pickup sessions

Added an alternative item mix using the same category quotas and the same number of packages of each item. Morning receives three peas and one corn, while Evening receives one of each. Both still receive four and two vegetable packages respectively.

Added counts of sessions that gain, lose or retain their range of items, plus a warning count for losses in any category.

![Choice Shelf offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `itemVariety` in Results. Read change to see where the number of different items rises or falls. Use mixedPacking for the exact packages to stage without changing category quotas.

Check varietySummary before switching packing plans. Follow sessionsLosing and losingAnyCategory to sessionChanges, then use itemVariety to locate the affected categories.

Rounding follows session order on a tie. More variety on the shelf does not guarantee every visitor sees every item. Totals count distinct item codes. A gain in one category can cancel a loss in another, and a single package counts as a choice.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**Evening visits overtake morning visits** — With seven evening visits and six morning visits, the single soap package goes to the evening under proportional allocation. Evening pickup gets three categories and ten units, compared with one category and five units under first come.

Choose **Compare examples** to load the second case and inspect `variety`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Check how many visitors could receive a unit in each category. A session with one soap package counts as offering supplies even if six visitors would go without.

## Input reference

- **`stock`** · Use one row per item code with category and units in whole individual packages. Multiple items can share a category.
  
  Headers — `item`, `category`, `units`
- **`sessions`** · Use a unique session label in opening order and visits as the expected whole visitor count. At least one session must expect visitors.
  
  Headers — `session`, `visits`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `variety` · 4 sample rows
- `allocations` · 10 sample rows
- `surplus` · 2 sample rows
- `byCategory` · 12 sample rows
- `itemVariety` · 6 sample rows
- `mixedPacking` · 7 sample rows
- `varietySummary` · 1 sample rows
- `sessionChanges` · 2 sample rows

First row of `itemVariety` from the included example

```json
{
  "session": "Morning",
  "category": "Vegetables",
  "units": 4,
  "originalItems": 1,
  "mixedItems": 2,
  "change": 1
}
```

Use allocations to stage items, variety to compare available category counts under both policies and surplus for unassigned packages. Change the late session forecast to see which categories disappear first.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv itemVariety
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace stock=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `choice-shelf --demo`. Remove it with `npm uninstall --global choice-shelf`.

## Method and limits

Assume each visitor could take one unit per category. Cap each category’s distribution at total visits. Divide available units by visitor shares, round down and give leftovers to the largest fractional shares, breaking ties in session order. Fill those quotas from items in stock order. Compare with consuming each category in session order up to each visit count.

An available category may have only one package. The model describes a staging plan. Guest preferences, individual access and actual choices remain unknown.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
