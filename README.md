# ecommerce-store

A full-stack e-commerce application built with Next.js 15, Supabase, Prisma, and tRPC.

## Getting Started

### 1. Environment Setup

Copy `.env.example` to `.env.local` and fill in the required values:

```bash
cp .env.example .env.local
```

The following environment variables are required:

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service role key (server-side only) |
| `DATABASE_URL` | PostgreSQL connection string for Prisma |
| `NEXTAUTH_SECRET` | Secret for NextAuth sessions (`openssl rand -base64 32`) |
| `NEXTAUTH_URL` | Base URL of your app (e.g. `http://localhost:3000`) |
| `UPLOADTHING_SECRET` | UploadThing API secret |
| `UPLOADTHING_APP_ID` | UploadThing application ID |

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up the Database

Run Prisma migrations to set up your database schema:

```bash
npx prisma migrate dev
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Running Tests

This project uses [Jest](https://jestjs.io/) and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/).

```bash
# Run all tests
npm test

# Run tests in watch mode (re-runs on file changes)
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

Test files live alongside the source code in `src/__tests__/`.

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start the development server with Turbopack |
| `npm run build` | Build the application for production |
| `npm start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run the test suite |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests and generate a coverage report |

## Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org) (App Router)
- **Auth**: [Supabase Auth](https://supabase.com/docs/guides/auth)
- **Database**: [PostgreSQL](https://www.postgresql.org/) via [Prisma](https://www.prisma.io/)
- **API**: [tRPC](https://trpc.io/)
- **UI**: [Tailwind CSS](https://tailwindcss.com/), [Radix UI](https://www.radix-ui.com/)
- **File Uploads**: [UploadThing](https://uploadthing.com/)
- **Testing**: [Jest](https://jestjs.io/), [React Testing Library](https://testing-library.com/)

## Deployment

The easiest way to deploy this app is to use the [Vercel Platform](https://vercel.com/new). Make sure to configure all environment variables from `.env.example` in your Vercel project settings.

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
