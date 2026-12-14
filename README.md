# TripSphere

A full-stack travel discovery and booking app: browse handpicked trips, read the day-by-day
itinerary, reserve seats with live availability, and manage your bookings.

- **Frontend:** React 19 + Vite 7 + React Router 7 (custom CSS design system)
- **Backend:** Node.js + Express 5 + Mongoose 9
- **Database:** MongoDB
- **Auth:** JWT (30-day tokens) + bcrypt password hashing

---

## 1. Requirements

| Tool | Version |
|------|---------|
| Node.js | 18 or newer (tested on Node 24) |
| npm | 9 or newer |
| MongoDB | local service on `mongodb://localhost:27017` |

Make sure the MongoDB service is running before starting the app.

---

## 2. Install (first time only)

```powershell
cd "C:\Users\giriv\Downloads\project11\TripSphere_Project"
npm run install:all
```

This installs the backend dependencies and the client dependencies.

---

## 3. Run the app

```powershell
cd "C:\Users\giriv\Downloads\project11\TripSphere_Project"
npm run dev
```

Expected output:

```
[API] Connected to MongoDB
[API] Server running on port 5000
[WEB] VITE ready
[WEB] Local: http://localhost:3000/
```

Now open:

- **Website:** http://localhost:3000
- **API:** http://localhost:5000

Stop both servers with `Ctrl + C` in that terminal.

You can also double-click **`RUN_TRIPSPHERE.bat`** — it starts both servers and opens the
browser for you.

---

## 4. Demo account

A demo user and six sample trips are seeded automatically on first start.

```
Email:    demo@tripsphere.com
Password: demo123
```

You can also register a brand new account from the Sign up page.

---

## 5. What works

- Register / log in / log out with JWT, session persists across refreshes
- Browse all trips, search by destination or name, filter by duration, sort by price/date
- Trip detail page with highlights, day-by-day itinerary, dates and group size
- Booking with live seat availability (atomic seat reservation — no double booking)
- My bookings dashboard with status badges and cancellation that releases seats
- Profile page: edit bio and avatar
- List a trip: publish a new trip with dates, price, capacity, highlights and itinerary
- Responsive layout for desktop, tablet and mobile
- Automatic database seeding, validation and friendly error messages

---

## 6. Project structure

```
TripSphere_Project/
├── server/
│   ├── index.js                 # Express app, DB connection, seeding, static build serving
│   ├── seed.js                  # Sample trips + demo account (runs only when DB is empty)
│   ├── models/                  # User, Trip, Booking schemas
│   ├── controllers/             # auth, user, trip, booking logic
│   ├── routes/                  # /api/auth, /api/users, /api/trips, /api/bookings
│   └── middleware/              # JWT protect middleware
├── client/
│   ├── index.html               # Vite entry
│   ├── vite.config.js           # Port 3000 + /api proxy to port 5000
│   ├── public/images/           # Local SVG trip covers (no internet needed)
│   └── src/
│       ├── main.jsx             # React root
│       ├── App.jsx              # Routes
│       ├── api.js               # Fetch wrapper + formatters
│       ├── context/             # AuthProvider (token + user)
│       ├── components/          # Navbar, Footer, TripCard, ProtectedRoute, feedback
│       ├── pages/               # Home, Trips, TripDetail, Bookings, Login, Register, Profile, NewTrip
│       └── styles.css           # Full design system
├── .env                         # PORT, MONGO_URI, JWT_SECRET
├── RUN_TRIPSPHERE.bat           # One-click launcher
└── package.json                 # dev / server / client / build scripts
```

---

## 7. API reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/health` | No | Health + DB status |
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Log in, returns JWT |
| GET | `/api/trips` | No | List trips |
| GET | `/api/trips/:id` | No | Trip details |
| POST | `/api/trips` | Yes | Create trip |
| PUT | `/api/trips/:id` | Yes | Update trip |
| DELETE | `/api/trips/:id` | Yes | Delete trip (and its bookings) |
| GET | `/api/users/profile` | Yes | Current user profile |
| PUT | `/api/users/profile` | Yes | Update bio / avatar |
| GET | `/api/bookings` | Yes | Current user's bookings |
| GET | `/api/bookings/:id` | Yes | One of the user's bookings |
| POST | `/api/bookings` | Yes | Book seats `{ tripId, quantity }` |
| PUT | `/api/bookings/:id` | Yes | Change seat count |
| PUT | `/api/bookings/:id/cancel` | Yes | Cancel and release seats |

Authenticated requests send `Authorization: Bearer <token>`.

---

## 8. Production build (optional)

```powershell
cd "C:\Users\giriv\Downloads\project11\TripSphere_Project"
npm run build
npm start
```

The Express server detects `client/dist` and serves the whole site at
**http://localhost:5000** (single server, no Vite needed).

---

## 9. Troubleshooting

**`Cannot reach the TripSphere server` in the browser**
The backend is not running. Start `npm run dev` again and confirm port 5000 is free.

**`MongoDB connection error` / `ECONNREFUSED`**
Start the MongoDB service:

```powershell
Get-Service MongoDB
Start-Service MongoDB
```

**Port already in use**

```powershell
Get-NetTCPConnection -State Listen -LocalPort 3000,5000 | Select-Object LocalPort, OwningProcess
Stop-Process -Id <OwningProcess> -Force
```

**`ERR_OSSL_EVP_UNSUPPORTED` from the old setup**
This project no longer uses `react-scripts`/webpack. The client runs on Vite, which is fully
compatible with modern Node.js — no OpenSSL flags required.

**Reset the demo data**
Delete the `tripsphere` database in MongoDB (or drop the `bookings` and `trips` collections)
and restart the server; trips and the demo account are re-seeded automatically.

**Live Demo
<img width="1358" height="721" alt="Screenshot (931)" src="https://github.com/user-attachments/assets/0d0fcda8-57f0-47ed-93d5-2856026e9b63" />

<img width="1366" height="715" alt="Screenshot (932)" src="https://github.com/user-attachments/assets/2c12d336-d19a-446f-9faf-d2b0be865d3d" />

<img width="1343" height="720" alt="Screenshot (933)" src="https://github.com/user-attachments/assets/82b18cbd-916f-4b57-bdc0-9e8fd7395c14" />


