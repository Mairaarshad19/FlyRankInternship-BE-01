# PDF Report Generator

A complete Node.js + Express backend that:

- stores orders in SQLite;
- seeds realistic sample data safely and idempotently;
- calculates report metrics with SQL aggregation queries;
- generates an HTML report;
- converts the HTML to PDF with Puppeteer;
- keeps table headers on repeated PDF pages;
- prevents more than one automatic report per calendar day;
- supports explicit forced report generation;
- exposes report metadata and PDF download endpoints.

## Requirements

- Node.js 20+
- npm

## Install

```bash
npm install
```

## Initialize and seed the database

```bash
npm run setup
```

`npm run setup` runs:

1. `npm run init-db` — creates the SQLite schema.
2. `npm run seed` — inserts sample orders using `INSERT OR IGNORE`, so it is safe to run repeatedly.

You can also run those commands separately.

## Start the server

```bash
npm start
```

Development mode:

```bash
npm run dev
```

The API starts on `http://localhost:3000` by default.

Set a different port with:

```bash
PORT=4000 npm start
```

On Windows PowerShell:

```powershell
$env:PORT=4000
npm start
```

## API

### Health

```http
GET /health
```

Returns:

```json
{
  "status": "ok",
  "service": "pdf-report-generator"
}
```

### Generate the daily report

```http
POST /reports
```

First automatic request of the day returns `201` and creates a PDF.

Example response:

```json
{
  "reportId": "7f2c...",
  "created": true,
  "forced": false,
  "report": {
    "id": "7f2c...",
    "reportDate": "2026-08-27",
    "generatedAt": "2026-08-27T14:40:00.000Z",
    "isForced": false,
    "fileUrl": "/reports/7f2c.../file"
  }
}
```

Calling the same endpoint again on the same day returns `200` with the same `reportId` and does not generate another automatic PDF.

### Force a new report

```http
POST /reports
Content-Type: application/json

{
  "force": true
}
```

A forced request bypasses the daily duplicate check and always creates a new report ID.

It returns `201`.

### Get report metadata

```http
GET /reports/:id
```

Returns `404` when the report does not exist.

### Get the PDF

```http
GET /reports/:id/file
```

Returns the generated PDF with `Content-Type: application/pdf`.

## Example curl commands

```bash
curl http://localhost:3000/health

curl -X POST http://localhost:3000/reports

curl -X POST http://localhost:3000/reports

curl -X POST http://localhost:3000/reports \
  -H "Content-Type: application/json" \
  -d "{\"force\":true}"

curl http://localhost:3000/reports/REPORT_ID

curl http://localhost:3000/reports/REPORT_ID/file --output report.pdf
```

## Project structure

```text
pdf-report-generator/
├── data/
│   └── .gitkeep
├── reports/
│   └── .gitkeep
├── scripts/
│   ├── init-db.js
│   └── seed.js
├── src/
│   ├── app.js
│   ├── config.js
│   ├── db.js
│   ├── queries.js
│   ├── reportGenerator.js
│   ├── reportService.js
│   ├── routes/
│   │   └── reports.js
│   ├── server.js
│   └── utils/
│       └── html.js
├── tests/
│   └── reportService.test.js
├── .gitignore
├── package.json
└── README.md
```

## PDF pagination

The generated report uses print CSS:

- `thead { display: table-header-group; }` repeats table headers;
- `tr { break-inside: avoid; page-break-inside: avoid; }` prevents individual rows from being sliced;
- `table { break-inside: auto; }` allows the table itself to continue across pages.

Puppeteer uses Chromium's print-to-PDF engine to render the HTML.

## Data model

### `orders`

Stores:

- `id`
- `order_number`
- `customer_name`
- `product_name`
- `quantity`
- `unit_price`
- `order_date`
- `created_at`

`order_number` is unique, allowing the seed script to be safely re-run.

### `reports`

Stores generated report metadata and the PDF path.

### `daily_report_locks`

Contains one row per calendar day for automatic reports. Its primary key is the report date, which makes the once-per-day rule safe under concurrent requests.

Forced reports do not create a daily lock.

## Testing

Run:

```bash
npm test
```

The tests verify the daily duplicate behavior, forced generation behavior, and missing-report handling.
