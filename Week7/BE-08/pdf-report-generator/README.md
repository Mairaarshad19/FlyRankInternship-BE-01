# PDF report generator

FlyRank Internship — Backend Track · W4 · A8

Query the data with SQL, render it into a real PDF, serve it from the API by link.

**Dataset:** Option A — the little shop (seeded orders).

## Stack

- Node.js 22 + Express
- SQLite via the built-in `node:sqlite` module (no install)
- Playwright (`page.pdf()`) for HTML → PDF rendering

## How to run

```bash
npm install
npx playwright install chromium   # one-time browser download

npm run seed     # fills report.db with ~200 seeded orders (safe to run twice)
npm start         # starts the API on http://localhost:3000
```

Health check:

```bash
curl -i http://localhost:3000/health
# {"status":"ok"}
```

Generate a report:

```bash
curl -i -X POST http://localhost:3000/reports
# 201 { "id": 1, "file": "/reports/1/file" }

curl -o my-report.pdf http://localhost:3000/reports/1/file
```

## API

| Route | Method | Behavior |
|---|---|---|
| `/health` | GET | `{ "status": "ok" }` |
| `/reports` | POST | Runs the pipeline (query → render → store), returns `201` + `id` + file link. If a report already exists for today, returns the same `id` with `200` instead (see Idempotency). Pass `{ "force": true }` to generate a fresh one anyway. |
| `/reports/:id` | GET | Report metadata + file link. `404` if unknown. |
| `/reports/:id/file` | GET | Serves the PDF bytes from disk. |

## Aggregation SQL

```sql
-- total orders
SELECT COUNT(*) AS totalOrders FROM orders;

-- total revenue
SELECT SUM(amount) AS totalRevenue FROM orders;

-- top 5 products by revenue
SELECT product, SUM(amount) AS revenue
FROM orders
GROUP BY product
ORDER BY revenue DESC
LIMIT 5;

-- orders per day, last 7 days
SELECT date(created_at) AS day, COUNT(*) AS count
FROM orders
WHERE date(created_at) >= date('now', '-6 days')
GROUP BY day
ORDER BY day ASC;
```

## Download proof

```
$ curl -i -X POST http://localhost:3000/reports
HTTP/1.1 201 Created
{"id":1,"file":"/reports/1/file"}

$ curl -o my-report.pdf http://localhost:3000/reports/1/file
$ file my-report.pdf
my-report.pdf: PDF document, version 1.4
```

## Stage 4 — the wait

The whole pipeline (query → render → store) runs inside the `POST /reports` handler, so the
response takes a few seconds while Chromium renders the PDF. For one user clicking one button
that's fine. I'd move this into a background job (A7-style) once report generation needs to
scale past a single synchronous user — e.g. once reports get big enough that the request risks
timing out, or once more than a handful of people can trigger a generation at the same time.

## Stage 5 — idempotency

`POST /reports` checks for a report already generated today before making a new one; a repeat
request returns the same `id` and link instead of rendering again. This protects against a
double-clicked "Generate report" button turning into two files (and, in a real system, two
emails or two charges). The workshop's example — never emailing a customer twice — is the same
rule with higher stakes: an idempotency check here is what stops "the button felt slow so I
clicked it again" from silently generating (and possibly sending) a duplicate report.

## Screenshot

_Add a screenshot of page 1 of a generated PDF here before submitting._

## AI vs me

_Fill in after Stage 7 (the bonus AI rematch): your prompt, what the AI got right/wrong, and
what your prompt forgot to specify._

## Notes

- `reports/` and `report.db` are gitignored — generated artifacts and databases don't belong in
  git; `seed.js` is their recipe.
- Run `npm run seed` twice — the script deletes all rows first, so the row count doesn't double.
