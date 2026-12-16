### Team members
Sven Beitenger  
Aldwin Cunanan  
August Evergreen  

## Local Setup

### Prerequisites

- **Node.js 24** and **npm**
- **PostgreSQL** running locally or a hosted development database. Docker Compose is an option for running PostgreSQL locally.
- A **Clerk** development application with **Email** and **Username** enabled under **User & authentication**. [Clerk sign-up settings](https://clerk.com/docs/guides/configure/auth-strategies/sign-up-sign-in-options)

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/AldwinCunanan/full-stack-sprint-group-7.git
cd full-stack-sprint-group-7
npm install
```

### 2. Environment

Create an `.env` file in each application directory. Use the publishable and secret keys from the same Clerk development application. Keep your Clerk secret key and database password private and out of Git.

#### Backend `apps/backend/.env`

```dotenv
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/f1_db"
FRONTEND_URL="http://localhost:5173"
PORT=3000
CLERK_PUBLISHABLE_KEY="pk_test_your_clerk_publishable_key"
CLERK_SECRET_KEY="sk_test_your_clerk_secret_key"
```

Update `DATABASE_URL` with your PostgreSQL credentials and database name. `FRONTEND_URL` must match the URL where you open the frontend.

#### Frontend `apps/frontend/.env`

```dotenv
VITE_CLERK_PUBLISHABLE_KEY="pk_test_your_clerk_publishable_key"
VITE_API_BASE_URL="http://localhost:3000"
```

### 3. Set Up the Database

Start PostgreSQL and make sure your development database exists. If you use Docker Compose, create an additional `.env` in the repository root with these values:

```dotenv
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password
POSTGRES_DB=f1_db
```

Run `docker compose up -d postgres` from the repository root and use port **5433** in the backend's `DATABASE_URL`. The example above uses port **5432** for a direct PostgreSQL installation.

Two migrations on `dev` both add `User.clerkId`. Until the migration history is reconciled, use `db push` to create the schema in a **fresh development database**. [Prisma db push](https://www.prisma.io/docs/cli/v7/db/push)

```bash
cd apps/backend
npx prisma db push --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
npx tsx prisma/seedUser.ts
npx tsx prisma/racesSeed.ts
npx tsx prisma/racerseed.ts
cd ../..
```

Run the seed scripts separately on Windows so all three execute. On macOS and Linux, `npx prisma db seed --config prisma7.config.ts` runs them together. The scripts replace users, transactions, and races with sample data, so use a disposable development database.

Once the migration history is reconciled, new databases can use `npx prisma migrate dev --config prisma7.config.ts` in place of `db push`.

### 4. Start the App

Run this from the repository root to start both applications:

```bash
npm run dev
```

Open the frontend at [localhost:5173](http://localhost:5173). The backend API runs at `http://localhost:3000`.

