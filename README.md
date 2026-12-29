# Ship Check

[Open Ship Check](https://coolcode.ca/shipcheck/) · [Browse the data](web/data/)

Explore cruise ship sanitation inspections, compare two CDC reports and find 2027 calls in Vancouver and Victoria.

<!-- coolcode:guide -->
Choose After a 100 and open Carnival Breeze. The January 17, 2026 score was 100 and the May 14 score was 86, still satisfactory under the US threshold. Choose Anthem of the Seas for scheduled Vancouver visits. A score describes an inspection date and cannot predict future conditions.
Try May 7, 2027 for a day with seven calls across the two ports. Six have an exact name match. Check the unmatched seventh before drawing conclusions from the scores.
<!-- /coolcode:guide -->

## Find a ship

Type part of a name to filter immediately. Words can be out of order. A single match opens its dated record in place. Tap **Find**, select a result or press Enter to jump to its inspection and any scheduled calls. A shared ship link puts the record above the phone list. Try [Celebrity Xcel](https://coolcode.ca/shipcheck/#ship=Celebrity+Xcel) to open a score and its underlying findings. Expand **2027 BC visits & filters** for dates, reports, ports and sorting. Open the comparison on a record for the full score distribution. Keep the lookup and dated result ahead of the illustrated story on future editions.

## Date search

Select a local visit date or open [May 7, 2027](https://coolcode.ca/shipcheck/#date=2027-05-07&port=BC). Date totals include every port entry before text and report filters. The CSV contains only the matching selection. The score marker shows the last published US inspection in this edition, never a forecast for the selected visit.

## Data and methods

U.S. CDC Green Sheet and rolling 100 report captured December 22, 2026, with BC calls from the Port Window snapshot for 2027. This is a fixed edition. Source pages can change independently.

Match the [Green Sheet](https://wwwn.cdc.gov/inspectionquerytool/InspectionGreenSheetRpt.aspx) ship name to the [rolling 100 report](https://wwwn.cdc.gov/inspectionquerytool/inspectionwith100score.aspx) ignoring case. The 207 Green Sheet entries include all 45 rolling-report names. Compare dates before calling a result later. The 30 same-date entries show one visible inspection each. These two reports cannot measure the chance of keeping a perfect score after reinspection. The separate [Celebrity Xcel report](https://wwwn.cdc.gov/InspectionQueryTool/InspectionDetailReport.aspx?ColI=MjM2ODA1MDE%3D-MG8u8VzCf%2Bs%3D) lists 11 findings on April 22, 2026.

In [ships.json](web/data/ships.json), each row retains the ship name, score, latest date, rolling 100 date if present and local port dates. The [Port Window](https://github.com/jsdyer/portwindow) capture supplied the 2027 Vancouver and Victoria schedules. The two PDF URLs are included under ports. Exact names link 572 of 689 entries. Keep the remaining 117 entries under orphan until aliases are checked. Add rows or port dates in this same format. Preserve ISO dates and case-insensitive name uniqueness.

## Using a shared link

Copy link to selection preserves the public record without search text. The standard CoolCode header provides site search, aggregate visit counts by tool ID and the report form. No search text or account information is required. This edition has no scheduled downloads. Updates follow editorial review.

## Expand or customize

Edit the data under `web/data/` and check each source against its original record. Retain the prior edition in Git. For a new edition, revise `config/edition.json`, the visible dates and examples, the scope in `tool.json` and the evidence checks. Update counts only after reconciling changes. Searches run locally in the tab. No account or API key is required. Opening source links contacts the named provider.

Run the following from the repository root with Python 3.12+ and Node 24+. Building uses only local files.

```sh
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000/ for a local preview. For the browser tests install `python3 -m pip install -r tests/browser-requirements.txt`, then `python3 -m playwright install chromium` and run `python3 tests/browser_smoke.py`. Set CHROMIUM_PATH to use an existing Chromium binary. Pull requests run checks. After review, a push to main runs the tests and publishes the static build through GitHub Pages. Forks need their own Pages configuration and site metadata.
