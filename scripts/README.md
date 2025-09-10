# Database Scripts

This folder contains utility scripts for database operations.

## Environment Setup

All scripts automatically load environment variables using Next.js's `loadEnvConfig` to ensure they use the same database as your Next.js app.

## Available Scripts

### Property Management
- `update-property-addresses.ts` - Updates property addresses from Excel file
- `check-location-ids.ts` - Analyzes location_id matching between DB and Excel

### Running Scripts

**Option 1: Using npm scripts (recommended)**
```bash
pnpm run script:update-addresses
pnpm run script:check-location-ids
```

**Option 2: Direct execution**
```bash
pnpm tsx scripts/update-property-addresses.ts
pnpm tsx scripts/check-location-ids.ts
```

**Option 3: With explicit DATABASE_URL (if needed)**
```bash
DATABASE_URL="your-database-url" pnpm tsx scripts/update-property-addresses.ts
```

## Creating New Scripts

1. Copy `script-template.ts` as your starting point
2. The template includes proper environment loading
3. Add your script to `package.json` scripts section
4. Follow the established patterns for error handling and logging

## Environment Files Priority

Scripts will load environment variables in this order:
1. `.env.local` (highest priority)
2. `.env.development.local`
3. `.env.development`
4. `.env.local`
5. `.env`

This matches Next.js behavior exactly.

## Troubleshooting

If you see database connection issues:
1. Check that your `.env.local` file has the correct `DATABASE_URL`
2. Verify the database is accessible
3. Use the explicit DATABASE_URL option as a fallback
