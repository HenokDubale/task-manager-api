# Task Manager API

A NestJS backend API structured around feature modules (`auth`, `users`, `tasks`, `uploads`, `mail`, and `common`) with an in-memory data store and a shared request pipeline.

## Tech Stack & Environment

- **Runtime:** Node.js 20+
- **Framework:** NestJS (`@nestjs/common`, `@nestjs/core`, `@nestjs/config`, `@nestjs/throttler`)
- **TypeScript:** `nodenext` module resolution (use `.js` extensions on relative imports in `.ts` files)
- **Security & Utilities:** `helmet`, `passport` / `@nestjs/jwt`, `bcrypt`, `multer`, `nodemailer`
- **Code Quality:** ESLint (flat config in `eslint.config.mjs`) and Prettier (`.prettierrc`)

## Project Structure

```text
src/
├── auth/            # Authentication module (register, login, JWT strategy, DTOs)
├── common/          # Shared pipeline components (guards, middleware, filters, interceptors)
├── mail/            # SMTP email service (Nodemailer)
├── tasks/           # Tasks module (ownership rules, CRUD, DTOs)
├── uploads/         # File upload handling (Multer disk storage)
├── users/           # User store and lookup helpers
├── app.controller.ts
├── app.module.ts
├── app.service.ts
└── main.ts
```

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env` and fill in your local values (never commit `.env`):

   ```bash
   cp .env.example .env
   ```

   Key variables used by the app:
   - `PORT` — HTTP server port (defaults to `3000`)
   - `JWT_SECRET` — Secret key used to sign and verify JWT tokens
   - `JWT_EXPIRES_IN` — Token expiration duration (for example, `15m`)
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` — Outgoing mail server settings
   - `THROTTLE_TTL`, `THROTTLE_LIMIT` — Rate-limiting window (ms) and request cap

3. **Run the application**

   ```bash
   # Development mode with watch
   npm run start:dev

   # Production build and run
   npm run build
   npm run start:prod
   ```

## Scripts

| Script | Description |
| --- | --- |
| `npm run start:dev` | Start NestJS in watch mode |
| `npm run build` | Compile TypeScript with Nest CLI (`nest build`) |
| `npm run format` | Format `src/**/*.ts` files using Prettier |
| `npm run lint` | Run ESLint with `--fix` across `src/**/*.ts` |