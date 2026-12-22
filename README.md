# StudentHub — Student Management System

A full-stack student management application developed for SSE3308 Web Application Development, Week 11.

## Features

- Register new students
- View student records
- Edit student information
- Delete student records
- Search by name, email or course
- Dashboard statistics
- Responsive pastel-themed interface

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js and Vite |
| Backend | Cloudflare Workers |
| Database | Cloudflare D1 (SQLite) |
| ORM | Drizzle ORM |
| Styling | CSS |

## Running the Application Locally

### Backend

```bash
cd backend
npm install
npx wrangler dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The local D1 database must be initialized with the students table, including the id, name, email and course columns, before running the application.

## Developer

**Name:** Nur Amirah Batrisyia  
**Matric Number:** 223028  
**Course:** SSE3308 — Web Application Development  
**University:** Universiti Putra Malaysia (UPM)