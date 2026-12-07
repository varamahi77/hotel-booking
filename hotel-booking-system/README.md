# Aurelia Stay — Hotel Booking System

Full-stack hotel reservation platform built with **Java 21**, **Spring Boot 3.x**, **Spring Security + JWT**, **Spring Data JPA**, **Flyway**, **PostgreSQL**, **React 19**, **TypeScript**, **Vite**, **Tailwind CSS**, **Axios**, and **Docker Compose**.

---

## Features

### Customer Experience
- Account registration and JWT authentication (BCrypt password hashing, `CUSTOMER` default role)
- Multi-criteria hotel search (destination, check-in/check-out dates, guests, price range, star rating, amenities)
- Date-based room availability checks with pessimistic locking and overlap prevention (`existingCheckIn < requestedCheckOut AND existingCheckOut > requestedCheckIn`)
- Multi-room checkout with server-side pricing, taxes, and promotional code validation
- Simulated payment workflow (Credit Card, Debit Card, UPI, Net Banking) with duplicate-payment protection
- Optional SMTP confirmation emails (reports cleanly if SMTP is unconfigured)
- Booking history, detailed receipts, cancellation of eligible stays, one-click rebooking, and profile updates

### Administrator Experience
- First-run admin setup via environment variables (`ADMIN_BOOTSTRAP_EMAIL` / `ADMIN_BOOTSTRAP_PASSWORD`) or the one-time UI setup prompt when zero admins exist
- Operations dashboard with confirmed revenue, booking status breakdown, and counts
- Full CRUD for Hotels, Room Categories, Rooms, Amenities, and Promotional Codes
- Booking status management and Customer directory activation/suspension

---

## Technology Stack

- **Backend**: Java 21, Spring Boot 3.3.5, Maven, Spring Web, Spring Data JPA, Hibernate (`ddl-auto: validate`), Spring Security, JJWT, Flyway, Springdoc OpenAPI / Swagger UI, JUnit 5 & Mockito
- **Frontend**: React 19, TypeScript, Vite, React Router DOM, Axios, Tailwind CSS v4, Lucide React
- **Database**: PostgreSQL 16
- **Containers**: Docker & Docker Compose

---

## Project Structure

```text
hotel-booking-system/
├── hotel-booking-backend/
│   ├── src/main/java/com/hotelbooking/
│   │   ├── controller/
│   │   ├── entity/
│   │   ├── repository/
│   │   ├── service/
│   │   ├── dto/
│   │   │   ├── request/
│   │   │   └── response/
│   │   ├── config/
│   │   ├── security/
│   │   ├── exception/
│   │   ├── mapper/
│   │   └── enums/
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   └── db/migration/ (V1__create_users.sql .. V7__create_promotions.sql)
│   ├── src/test/java/com/hotelbooking/
│   ├── pom.xml
│   └── Dockerfile
├── hotel-booking-frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── services/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── types/
│   │   ├── utils/
│   │   └── routes/
│   ├── package.json
│   ├── vite.config.ts
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## Prerequisites (Windows Local Development)

1. **Java 21 (JDK 21)** — Eclipse Temurin / Adoptium (`java -version`)
2. **Apache Maven 3.9+** (`mvn -version`)
3. **Node.js 20+ & npm** (`node -v`, `npm -v`)
4. **PostgreSQL 16** (or **Docker Desktop for Windows**)

---

## Environment Variables

Copy `.env.example` to `.env` inside `hotel-booking-system/` and update secrets before starting:

```powershell
Copy-Item .env.example .env
```

Key variables:
- `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_HOST`, `POSTGRES_PORT`
- `JWT_SECRET` (minimum 32 characters)
- `CORS_ALLOWED_ORIGINS` (`http://localhost:5173,http://localhost:3000`)
- `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD` (optional; or use the first-run setup flow on `/login`)
- `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM` (optional SMTP)

---

## Option A: Run Everything with Docker Compose (Windows PowerShell)

```powershell
cd hotel-booking-system
Copy-Item .env.example .env
# Edit .env to set strong POSTGRES_PASSWORD and JWT_SECRET
docker compose up --build
```

Services started:
- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:8080`
- **Swagger UI**: `http://localhost:8080/swagger-ui.html`
- **PostgreSQL**: `localhost:5432`

To stop:
```powershell
docker compose down
```

---

## Option B: Run Locally Without Docker (Windows PowerShell)

### 1. Create PostgreSQL Database
Open `psql` or pgAdmin and run:
```sql
CREATE DATABASE hotel_booking_db;
CREATE USER hotel_admin WITH ENCRYPTED PASSWORD 'your_strong_password';
GRANT ALL PRIVILEGES ON DATABASE hotel_booking_db TO hotel_admin;
\c hotel_booking_db
GRANT ALL ON SCHEMA public TO hotel_admin;
```

### 2. Start the Spring Boot Backend
```powershell
cd hotel-booking-system\hotel-booking-backend
$env:POSTGRES_HOST="localhost"
$env:POSTGRES_PORT="5432"
$env:POSTGRES_DB="hotel_booking_db"
$env:POSTGRES_USER="hotel_admin"
$env:POSTGRES_PASSWORD="your_strong_password"
$env:JWT_SECRET="replace-with-your-own-32-char-or-longer-jwt-secret"
mvn spring-boot:run
```
Flyway automatically applies `V1` through `V7` migrations on startup.

### 3. Start the React + Vite Frontend (new PowerShell window)
```powershell
cd hotel-booking-system\hotel-booking-frontend
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api/*` requests directly to `http://localhost:8080`.

---

## Running Tests & Builds

### Backend JUnit 5 & Mockito Tests
```powershell
cd hotel-booking-system\hotel-booking-backend
mvn test
```

### Frontend TypeScript Check & Production Build
```powershell
cd hotel-booking-system\hotel-booking-frontend
npm run lint
npm run build
```

---

## API Documentation

When the backend is running:
- **Swagger UI**: `http://localhost:8080/swagger-ui.html`
- **OpenAPI JSON**: `http://localhost:8080/v3/api-docs`
