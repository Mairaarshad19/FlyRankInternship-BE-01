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

   These values should be calculated from the SQLite orders data using real SQL aggregation queries.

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
