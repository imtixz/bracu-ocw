# BRAC University Open Course Ware

A monorepo project with a React frontend and Express TypeScript backend.

## Project Structure

```
bracu-ocw/
├── frontend/          # Vite + React + TypeScript
├── backend/           # Express + TypeScript
├── package.json       # Root workspace configuration
└── pnpm-workspace.yaml
```

## Getting Started

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Run development servers:

   ```bash
   pnpm dev
   ```

3. Build all projects:
   ```bash
   pnpm build
   ```

## Development

- Frontend runs on `http://localhost:5173`
- Backend runs on `http://localhost:3000`

## Scripts

- `pnpm start:dev` - Start all development servers
- `pnpm build` - Build all projects
- `pnpm lint` - Lint all projects
- `pnpm type-check` - Type check all projects
