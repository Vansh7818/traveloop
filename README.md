# Traveloop

Traveloop is a personalized, intelligent, and collaborative platform that transforms the way individuals plan and experience travel. 

## Features
- Create customized multi-city itineraries
- Assign travel dates, activities, and budgets
- Discover activities and destinations through search
- Receive cost breakdowns and visual calendars
- Share plans publicly or with friends

## Tech Stack
- **Frontend**: React, Vite, TypeScript, Zustand, Tailwind / CSS Modules, Framer Motion
- **Backend**: Node.js, Express, TypeScript
- **Database**: SQLite with Prisma ORM

---

## How to Run the Project

Since this is a full-stack application, you need to run both the frontend and backend servers simultaneously.

### 1. Start the Backend Server
The backend serves the API and manages the SQLite database.
Open a terminal and run the following commands:
```bash
cd backend
npm install
npm run dev
```
The backend server will start on `http://localhost:3000`.

### 2. Start the Frontend Server
The frontend is the React web application that users interact with.
Open a second, separate terminal and run the following commands:
```bash
cd frontend
npm install
npm run dev
```
The frontend server will start on `http://localhost:5173`.

---

*Note: Make sure you have Node.js installed on your machine.*
