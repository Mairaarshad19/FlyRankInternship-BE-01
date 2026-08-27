# One Rematch

## Improved Prompt

# PROMPT.md

## PDF Report Generator Rematch

Build a complete Node.js backend service that generates PDF reports from an SQLite orders database.

The implementation must be runnable locally with standard npm commands and must include source code, database setup, seed data, automated tests, and documentation.

## Database

Create an SQLite database containing an `orders` table.

Each order should contain at least:

`id`

`order_number`

`customer_name`

`product_name`

`quantity`

`unit_price`

`order_date`

`order_number` must be unique.

Create a seed script that inserts at least 100 realistic sample orders so that the generated detailed report is large enough to demonstrate multi page PDF pagination.

The seed script must be idempotent. Running it multiple times must not create duplicate orders.

## SQL Report Aggregations

All report metrics must be calculated using real SQL aggregation queries against the SQLite database.

The report must calculate:

1. Total revenue
2. Total number of distinct orders
3. Average order value
4. Top 5 products by revenue

Define average order value explicitly as:

`average order value = total revenue / total number of distinct orders`

If an order can contain multiple rows, calculate the total for each order first and then calculate the average across orders.

The top products query must group by product and calculate revenue using:

`SUM(quantity * unit_price)`

The products must be sorted by revenue descending and limited to the top 5.

## HTML to PDF Generation

Generate an HTML report from the SQL aggregation results.

Convert the HTML report to a PDF using a headless browser such as Puppeteer.

The PDF must:

1. Be readable
2. Contain the report date
3. Contain the summary metrics
4. Contain the top 5 products by revenue
5. Contain a detailed orders table
6. Contain enough rows for the detailed table to span multiple PDF pages
7. Repeat the table header on every page where the table continues
8. Prevent individual table rows from being split across pages
9. Use clean A4 pagination

Use appropriate print CSS such as:

`thead { display: table-header-group; }`

and:

`break-inside: avoid;`

where appropriate.

## Report API

Implement:

`GET /health`

Return HTTP `200` and a JSON health response.

`POST /reports`

Generate a report and return its report ID.

The first automatic report request of the day must return HTTP `201 Created`.

Example:

```json
{
  "reportId": "uuid",
  "created": true,
  "forced": false
}
```

`GET /reports/:id`

Return HTTP `200` and report metadata when the report exists.

Return HTTP `404` with a JSON error when the report does not exist.

`GET /reports/:id/file`

Return HTTP `200` and the actual generated PDF.

The response must use:

`Content-Type: application/pdf`

Return HTTP `404` if the report or its PDF file does not exist.

## Once Per Day Duplicate Prevention

When `POST /reports` is called without force mode:

1. Determine the current calendar date.
2. Check whether an automatic report has already been generated for that date.
3. If one exists, do not generate another PDF.
4. Return HTTP `200`.
5. Return exactly the same report ID.

Example:

```json
{
  "reportId": "existing-uuid",
  "created": false,
  "forced": false
}
```

The duplicate prevention mechanism must remain safe if two requests arrive concurrently.

## Forced Generation

Support:

```json
{
  "force": true
}
```

When `force` is true:

1. Bypass the once per day duplicate check.
2. Generate a new PDF.
3. Create a new report ID.
4. Return HTTP `201`.
5. Do not replace the existing automatic daily report.

The forced report ID must be different from the existing daily report ID.

## Error Handling

Implement centralized error handling.

Return appropriate HTTP status codes for:

1. Successful report creation: `201`
2. Duplicate daily report: `200`
3. Successful report retrieval: `200`
4. Successful PDF retrieval: `200`
5. Missing report: `404`
6. Missing PDF file: `404`
7. Unexpected server errors: `500`

Error responses must be JSON.

## Automated Tests

Include automated tests.

The tests must verify:

1. Database initialization
2. Idempotent seed behavior
3. SQL aggregation results
4. First `POST /reports` returns `201`
5. Second non forced `POST /reports` on the same day returns `200`
6. The second request returns exactly the same report ID
7. Forced generation returns `201`
8. The forced report has a different ID
9. `GET /reports/:id` returns report metadata
10. `GET /reports/non existent id` returns `404`
11. `GET /reports/:id/file` returns HTTP `200`
12. The PDF endpoint returns `Content-Type: application/pdf`
13. The downloaded PDF is a valid PDF file

Tests must use an isolated test database and temporary report directory.

## Project Structure

Organize the implementation into sensible modules.

Include separate modules for:

1. Server and application setup
2. Database initialization
3. Seed data
4. SQL queries
5. Report generation
6. Report service and business logic
7. Report routes
8. Configuration
9. Automated tests

## Documentation

Create a README containing:

1. Project overview
2. Requirements
3. Installation instructions
4. Database setup
5. Seed instructions
6. Server startup
7. API examples
8. Daily duplicate behavior
9. Forced generation behavior
10. Testing instructions
11. Project structure
12. PDF pagination behavior

## End to End Validation

Before considering the implementation complete, verify the following workflow:

```bash
npm install
npm run setup
npm test
npm start
```

Then verify:

```bash
curl http://localhost:3000/health
```

Generate the first report:

```bash
curl -X POST http://localhost:3000/reports
```

Call the endpoint again:

```bash
curl -X POST http://localhost:3000/reports
```

The second request must return the same report ID.

Then force a new report:

```bash
curl -X POST http://localhost:3000/reports \
  -H "Content-Type: application/json" \
  -d "{\"force\":true}"
```

The forced request must return a different report ID.

Finally download the PDF:

```bash
curl -o report.pdf http://localhost:3000/reports/<REPORT_ID>/file
```

The resulting file must begin with a valid PDF signature such as `%PDF` and must open successfully in a PDF viewer.

## What Changed in the Rematch

I improved the prompt by explicitly defining the average order value calculation, requiring automated tests, requiring at least 100 seeded orders to demonstrate multi page pagination, specifying exact HTTP response behavior, and requiring validation that the PDF endpoint returns a valid PDF. As a result, the rematched output is more comprehensive and provides stronger evidence that the pagination and API requirements are actually being tested.
