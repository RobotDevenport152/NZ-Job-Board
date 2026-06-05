# Prompt 00 — Project Scaffold

## Objective

Bootstrap the full monorepo from zero. After this prompt completes, `docker compose up`
must bring up a working stack: MongoDB, Express API returning `{ ok: true }` on
`GET /api/v1/health`, and Vite dev server serving a React root.

---

## Task List

Execute in order. Do not skip a step. After each step, verify it succeeds before continuing.

### Step 1 — Initialise monorepo root

```bash
mkdir nz-job-board && cd nz-job-board
git init
echo "node_modules\ndist\n.env\n*.log\n.DS_Store" > .gitignore
```

### Step 2 — Server scaffold

```bash
mkdir -p server/src/{routes,controllers,services,models,middleware,validators}
cd server
npm init -y
npm install express mongoose jsonwebtoken bcryptjs zod cors dotenv
npm install -D typescript @types/express @types/node @types/jsonwebtoken \
  @types/bcryptjs ts-node-dev jest @types/jest ts-jest supertest @types/supertest \
  eslint @typescript-eslint/eslint-plugin @typescript-eslint/parser prettier
```

Create `server/tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

Create `server/src/index.ts` — minimal Express app:
- Import express, cors, dotenv
- Mount a health route: `GET /api/v1/health` returns `{ ok: true, ts: Date.now() }`
- Listen on `process.env.PORT || 5000`
- Export `app` (not just server) so Supertest can import it

Create `server/package.json` scripts:
```json
{
  "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
  "build": "tsc",
  "start": "node dist/index.js",
  "test": "jest --coverage",
  "lint": "eslint src --ext .ts"
}
```

Create `server/jest.config.ts`:
```typescript
export default {
  preset: 'ts-jest',
  testEnvironment: 'node',
  collectCoverageFrom: ['src/**/*.ts', '!src/index.ts'],
  coverageThreshold: { global: { lines: 70, branches: 70 } },
};
```

Create `server/.eslintrc.json` with `@typescript-eslint/recommended` rules.

### Step 3 — Client scaffold

```bash
cd ..
npm create vite@latest client -- --template react-ts
cd client
npm install axios react-router-dom
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Configure `tailwind.config.ts` to scan `./src/**/*.{ts,tsx}`.
Add Tailwind directives to `src/index.css`.

Create `client/.env`:
```
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Create `client/src/api/client.ts` — Axios instance with `baseURL` from env,
and a response interceptor that extracts `data.data` from the envelope.

Clean out the Vite boilerplate in `App.tsx`. Replace with:
```tsx
export default function App() {
  return <div className="p-8 text-2xl font-bold">NZ Job Board — coming soon</div>;
}
```

### Step 4 — Docker Compose

Create `docker-compose.yml` at monorepo root:

```yaml
version: '3.9'
services:
  mongo:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db

  server:
    build:
      context: ./server
      target: dev
    ports:
      - "5000:5000"
    environment:
      - MONGODB_URI=mongodb://mongo:27017/nz-job-board
      - JWT_SECRET=dev_secret_change_in_prod
      - JWT_EXPIRES_IN=7d
      - NODE_ENV=development
    volumes:
      - ./server/src:/app/src
    depends_on:
      - mongo
    command: npm run dev

  client:
    image: node:20-alpine
    working_dir: /app
    ports:
      - "5173:5173"
    volumes:
      - ./client:/app
    environment:
      - VITE_API_BASE_URL=http://localhost:5000/api/v1
    command: sh -c "npm install && npm run dev -- --host"

volumes:
  mongo-data:
```

Create `server/Dockerfile` — multi-stage:
```dockerfile
FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM base AS dev
COPY . .
CMD ["npm", "run", "dev"]

FROM base AS build
COPY . .
RUN npm run build

FROM node:20-alpine AS production
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY --from=build /app/package*.json ./
RUN npm ci --omit=dev
CMD ["node", "dist/index.js"]
```

### Step 5 — GitHub Actions CI

Create `.github/workflows/ci.yml`:

```yaml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  server:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: server
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
          cache-dependency-path: server/package-lock.json
      - run: npm ci
      - run: npm run lint
      - run: npm test -- --ci --coverage
      - run: npm run build

  docker:
    runs-on: ubuntu-latest
    needs: server
    steps:
      - uses: actions/checkout@v4
      - name: Build production image
        run: docker build --target production -t nz-job-board-server ./server
```

### Step 6 — Verification

Run the following and confirm each passes:

```bash
# From monorepo root
docker compose up -d

# Health check
curl http://localhost:5000/api/v1/health
# Expected: { "ok": true, "ts": <number> }

# Server tests
cd server && npm test
# Expected: 1 test suite, coverage report printed

# Client build
cd ../client && npm run build
# Expected: vite build success, no TypeScript errors

# Server lint
cd ../server && npm run lint
# Expected: 0 errors
```

All four must pass before committing. Commit message: `feat(scaffold): initialise monorepo with Docker, CI, and health endpoint`
