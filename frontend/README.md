# Luxe Salon Frontend

Premium React/Next.js frontend for the Salon project. It includes animated landing, service cards, dynamic stylist loading, account actions, booking submission and an API integration layer for Spring Boot and FastAPI services.

## Stack

- Next.js App Router
- React + TypeScript
- TailwindCSS
- Framer Motion
- JWT-ready fetch client

## Run locally

Install Node.js 20+ first, then:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env.local
```

Open `http://localhost:3000`.

## Environment

```bash
NEXT_PUBLIC_SPRING_API_URL=http://localhost:8081
NEXT_PUBLIC_FASTAPI_URL=http://localhost:8000
NEXT_PUBLIC_BOOKING_ENDPOINT=/api/bookings
```

Current Spring endpoints used:

- `GET /api/stylists`
- `POST /api/user/login`
- `POST /api/user/register`

The booking form posts to `NEXT_PUBLIC_BOOKING_ENDPOINT`, defaulting to `/api/bookings`. If booking lives in FastAPI instead, either proxy it through Spring or update `lib/api.ts` to call `FASTAPI_URL`.

## JWT behavior

The client stores `token`, `accessToken` or `jwt` from login/register responses in `localStorage` as `salon.jwt`. Future authenticated calls automatically send:

```http
Authorization: Bearer <token>
```

Your current Spring `UserService` returns the user object rather than a JWT. Once the backend issues JWTs, no frontend changes are needed if the token field is named `token`, `accessToken` or `jwt`.

## Build and deploy

```bash
npm run build
npm run start
```

For Vercel or similar platforms, set the same environment variables in the deployment dashboard and use `frontend` as the project root.
