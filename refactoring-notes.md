# Assignment 6 — Refactoring Notes

GitHub: https://github.com/sobirjonqadirov/assignment6
Branch: refactor/maintenance-report

## Diagnosis

Locations refer to original commit 421071a.

| Refactor | Smell | Original location |
| --- | --- | --- |
| RF-01 | Duplicated date logic | src/format.js:2–9; src/week.js:6–13 |
| RF-02 | Long function: 81 lines, 44 statements, complexity 17 | src/report.js:28 |
| RF-03 | Hard-coded thresholds, ranks, and labels | src/report.js:4–25, 68–79; src/week.js:13 |
| RF-04 | Unclear d, n, x names and priority branching | src/report.js:33–34, 65–79 |

## RF-01 — Shared date calculation

- Change: Added elapsedHoursSince in src/time.js, reused by format.js and week.js.
- Benefit: One date calculation to maintain.
- Preserved: Age rounding, future-date clamping, invalid-date handling, and overdue rules.
- Results: 4/4 tests passed; lint warnings reduced from 9 to 7; report unchanged.
- Evidence: evidence/before/ and evidence/rf01/.

## RF-02 — Split report generation

- Change: Extracted counting, priority, sorting, and formatting helpers.
- Benefit: Smaller functions with clear responsibilities.
- Main function: 81 to 26 lines; 44 to 14 statements; complexity 17 to 4.
- Results: 4/4 tests passed; lint warnings reduced from 7 to 4; report unchanged.
- Evidence: evidence/rf02/.

## RF-03 — Centralize report policy

- Change: Moved thresholds, priority/status ranks, and display labels into src/policy.js.
- Benefit: Reporting rules and labels are maintained in one place.
- Results: 4/4 tests passed; lint warnings reduced from 4 to 0; report unchanged.
- Evidence: evidence/rf03/.

## RF-04 — Clear names and priority predicates

- Change: Replaced d/n/x/st with reportRows/totalRequests/priority/status; clarified request and age names.
- Branching: Added isHighPriority and isMediumPriority, checking HIGH first.
- Benefit: Names explain the data, and priority rules are explicit.
- Results: 4/4 tests passed; 0 lint warnings; report unchanged.
- Evidence: evidence/after/.
