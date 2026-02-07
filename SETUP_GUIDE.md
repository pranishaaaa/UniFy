# UniFy - University Discovery Platform Setup

## Features Implemented

✅ **Dynamic University Listing Page**

- Fetches universities from backend API
- Displays university cards with all data
- Search functionality by name, city, or country
- Filter by country and major/tags
- Responsive grid layout
- Smooth animations and hover effects
- Pagination controls
- View toggle (grid/list)

✅ **University Card Components**

- University image with fallback
- Name and location
- Type badge (Public/Private)
- Tag badges (Engineering, Research, etc.)
- QS World Ranking
- Description preview
- View Details button

✅ **Enhanced Database Schema**

- Added fields: country, city, description, imageUrl, type, tags, qsRank
- Updated validators and types
- Sample seed data for 6 universities

## Prerequisites

Before running this project, ensure you have:

- Node.js (v18 or higher)
- PostgreSQL database
- Docker (optional, for containerized setup)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

The `.env` file has been created with default values:

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=unify
PG_PORT=5432
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/unify?schema=public"

APP_PORT=3000
NODE_ENV=development
```

**Update these values** based on your PostgreSQL setup.

### 3. Start Database

#### Option A: Using Docker (Recommended)

```bash
# Start PostgreSQL container
docker compose up db -d
```

#### Option B: Using Local PostgreSQL

Make sure PostgreSQL is installed and running on your machine. Update the `DATABASE_URL` in `.env` with your credentials.

### 4. Run Database Migration

```bash
# Generate Prisma client
npx prisma generate

# Run migrations to create tables
npx prisma migrate dev --name add_university_fields
```

### 5. Seed Sample Data

```bash
# Seed the database with sample universities
npx prisma db seed
```

Or manually run:

```bash
npx tsx prisma/seed.ts
```

### 6. Start Development Server

```bash
npm run dev
```

Visit: `http://localhost:3000/discover`

## Project Structure

```
src/
├── app/
│   ├── discover/
│   │   └── page.tsx              # Main university listing page
│   └── api/
│       └── universities/
│           └── route.ts          # Universities API endpoint
├── lib/
│   └── validators/
│       └── university.validator.ts  # Zod schemas
└── repositories/
    └── university.repository.ts   # Database operations

prisma/
├── schema.prisma                 # Database schema
└── seed.ts                      # Sample data
```

## API Endpoints

### Get All Universities

```
GET /api/universities
Response: University[]
```

### Create University

```
POST /api/universities
Body: {
  name: string
  address: string
  country?: string
  city?: string
  description?: string
  imageUrl?: string
  type?: string
  tags?: string[]
  qsRank?: number
  courses?: string[]
  reviews?: string[]
  photos?: string[]
}
```

## University Schema

```typescript
interface University {
  id: number;
  name: string;
  address: string;
  country?: string;
  city?: string;
  description?: string;
  imageUrl?: string;
  type?: string; // "Public" or "Private"
  tags?: string[]; // ["Engineering", "Research", etc.]
  qsRank?: number;
  courses?: string[];
  reviews?: string[];
  photos?: string[];
  createdAt: Date;
  updatedAt?: Date;
}
```

## Features to Implement

- [ ] University details page (`/universities/[id]`)
- [ ] Favorites functionality
- [ ] User authentication
- [ ] Advanced filtering (tuition range)
- [ ] Pagination logic (currently UI only)
- [ ] List view toggle
- [ ] Real image uploads
- [ ] Reviews and ratings system

## Troubleshooting

### Database Connection Issues

If you get authentication errors:

1. Check your PostgreSQL is running
2. Verify credentials in `.env`
3. Ensure database `unify` exists

### Migration Errors

```bash
# Reset database and migrations
npx prisma migrate reset

# Then run migrations again
npx prisma migrate dev
```

### Module Not Found

```bash
# Regenerate Prisma client
npx prisma generate

# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Sample Data

The seed file includes 6 universities:

1. Stanford University (USA) - Rank #5
2. Harvard University (USA) - Rank #4
3. MIT (USA) - Rank #1
4. University of Oxford (UK) - Rank #3
5. ETH Zurich (Switzerland) - Rank #7
6. University of Tokyo (Japan) - Rank #28

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Styling**: Tailwind CSS
- **Validation**: Zod
- **Image Handling**: Next.js Image

## Notes

- The design matches the provided mockup with dark theme
- All data is dynamically fetched from the backend
- Images use placeholder URLs (replace with actual images)
- Filters are functional but can be enhanced
- Responsive design for mobile/tablet/desktop
