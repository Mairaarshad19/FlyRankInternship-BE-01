# AI vs Me

## Original Prompt

# PROMPT.md

## PDF Report Generator

Build a complete Node.js backend service that generates PDF reports from an SQLite orders database.

### Requirements

Create an SQLite database containing an `orders` table and provide a seed script that inserts realistic sample order data. The seed script must be safe to run multiple times without creating duplicate orders.

The application should provide the following report functionality:

1. **Aggregation queries**
   * Calculate total revenue.
   * Calculate total number of orders.
   * Calculate average order value.
   * Return the top 5 products by revenue.
   * These values should be calculated from the SQLite orders data using real SQL aggregation queries.

2. **HTML-to-PDF generation**
   * Generate an HTML report from the aggregated data.
   * Convert the HTML report into a PDF.
   * Format the PDF as a readable report.
   * Tables must handle page breaks cleanly.
   * Table headers should repeat when a table continues onto another page.
   * Individual table rows should not be split across pages.

3. **Report API**

   Implement:

   `POST /reports`

   This endpoint generates a report and returns its report ID.

   `GET /reports/:id`

   This endpoint returns information about a generated report.

   `GET /reports/:id/file`

   This endpoint serves the generated PDF file.

4. **Once-per-day duplicate prevention**

   When `POST /reports` is called, the application should check whether a report has already been generated for the current day.

   If a report already exists for that day, return the existing report instead of generating another PDF.

   The duplicate request should return the same report ID.

   There should also be a way to explicitly force generation of a new report when requested, bypassing the once-per-day duplicate check.

5. **Error handling**

   Return appropriate HTTP status codes for successful requests, duplicate report requests, and requests for reports that do not exist.

6. **Project structure**

   Keep the implementation organized into sensible files/modules for the server, database setup, seed data, queries, report generation, and routes.

7. **Health check**

   Include a basic health endpoint so the application can be checked to confirm that the server is running.

### Expected behavior

The application should be runnable locally with standard npm commands.

The database should contain seeded orders after running the seed script.

Calling `POST /reports` for the first time on a day should generate a PDF and return its ID. Calling the same endpoint again on the same day should return the existing report ID rather than generating another report.

A forced request should generate a new report with a different ID.

The generated PDF should be accessible through `GET /reports/:id/file` and should have clean table pagination without sliced rows.

Generate the complete implementation, including all required source files, package configuration, database setup, seed script, and instructions for running the application.

## What the AI Did Better

The AI was better at quickly creating the overall project structure and implementing the repetitive backend components. It separated the application into modules for the database, SQL queries, report generation, routes, configuration, and seed data instead of putting everything into one file.

The AI also implemented the PDF pagination requirements using print CSS. The generated report included the requested summary metrics and the top five products by revenue. The first report showed total revenue of $5,800.48, 27 total orders, an average order value of $214.83, and the top five products by revenue. fileciteturn0file0L2-L16

I understand the main implementation choices. In particular, I understand that the SQL aggregation is responsible for calculating the report data, while the report generation module turns those results into HTML and then into a PDF. I also understand why print CSS is needed for PDF pagination and why repeated table headers and avoiding row breaks are important when a table spans multiple pages.

## What the AI Got Wrong or Ignored

The first implementation contained a SQL error in `src/queries.js`. The outer query attempted to use `quantity` and `unit_price` even though those columns were not available at that level of the query. This caused the API to fail with:

`SqliteError: no such column: quantity`

I found this by actually running `POST /reports` rather than assuming that the generated code was correct. I then corrected the aggregation query so that the inner query calculated each order's total and the outer query calculated the overall revenue, order count, and average order value.

There was also an issue during testing when I requested `/reports/1/file`, even though the application generated UUID report IDs. The correct endpoint needed the actual UUID returned by `POST /reports`.

The AI therefore produced a strong initial implementation, but it did not eliminate the need for human testing and debugging.

## What My Prompt Forgot to Specify

The original prompt did not clearly define how average order value should be calculated. It only said to calculate the average order value. A better specification is:

`average order value = total revenue / total number of distinct orders`

The prompt also did not explicitly require automated tests. It described expected behavior, but it did not require tests for the API endpoints, duplicate prevention, forced generation, or PDF retrieval.

The prompt also did not specify the exact JSON response format for each endpoint. This left some API response details to the AI's interpretation.

Finally, the prompt did not require enough seed data to guarantee that the PDF would span multiple pages. Because the first generated report contained only 27 orders and fit on one page, the pagination requirement was not strongly demonstrated. A later report containing 200 orders showed a seven page report with repeated table headers, making the pagination behavior much easier to verify. fileciteturn0file1L2-L24 fileciteturn0file1L36-L47

## My Conclusion

The AI was effective at generating the initial architecture and most of the implementation, but running and testing the application was necessary to identify the SQL error and verify the actual API behavior. The main lesson was that a detailed prompt can still leave important implementation and testing requirements unspecified.

