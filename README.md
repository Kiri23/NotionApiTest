# Notion Toolkit

A small Next.js dashboard that lets you browse the databases shared with your Notion integration and add new rows without leaving the browser.

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Duplicate the environment template and add your Notion integration secret:

   ```bash
   cp .env.example .env.local
   ```

   Update the new file with the value that starts with `secret_` from your Notion integration.

3. Share the databases you want to use with the integration inside Notion.
4. Run the development server:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000` in your browser. Use the dropdown to pick a database, then submit the form to add a row with `Name` and `Description` properties.

## Customising the payload

The API route (`src/app/api/notion/databases/route.ts`) currently maps form values to a `Name` title property and an optional `Description` rich text property. Update the payload inside `createDatabaseEntry` if your database schema differs.
