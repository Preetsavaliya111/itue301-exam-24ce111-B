# MediSlot Clinic Appointment Booking System

A full-stack clinic appointment booking and visit-tracking platform built with **React (Vite)**, **Express.js**, and **MongoDB (Mongoose)**.

---

## Project Structure

```text
├── backend/
│   ├── config/
│   │   └── cache.js                  # node-cache instance (60s TTL)
│   ├── events/
│   │   └── appointmentEvents.js      # Custom EventEmitter class & shared instance
│   ├── listeners/
│   │   └── reminderListener.js       # Async 2s SMS reminder listener
│   ├── middleware/
│   │   ├── authGuard.js              # Bearer JWT verification
│   │   ├── authorize.js              # Role-based access control
│   │   ├── errorHandler.js           # 404 & global Mongoose/API error handler
│   │   ├── requestLogger.js          # [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
│   │   └── validateAppointment.js    # Pre-DB POST /appointments body validation
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## MongoDB Setup Steps

1. Start a local MongoDB instance on `127.0.0.1:27017` (or create a MongoDB Atlas cluster).
2. Copy `backend/.env.example` to `backend/.env` and configure `MONGO_URI`, `JWT_SECRET`, and `PORT`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=your_super_secret_jwt_key_here
   PORT=5000
   ```
3. Seed the initial doctors (4 doctors, including 1 with `isAvailable: false`) and demo accounts:
   ```bash
   cd backend
   npm run seed
   ```
   - Demo Doctor Account: `doctor@medislot.com` / `Doctor@123` (`role: "doctor"`)
   - Demo Patient Account: `patient@medislot.com` / `Patient@123` (`role: "patient"`)

---

## Run Instructions

### Backend
```bash
cd backend
npm install
npm start        # or: node server.js
```
The API server runs at `http://localhost:5000` (`/api/v1/...`).

### Frontend
1. Copy `frontend/.env.example` to `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
2. Install dependencies and start the Vite dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. To create a production build:
   ```bash
   npm run build
   ```

---

## Task 2: Lazy Loading Bundle-Size Measurement

`DoctorPanel` is lazy-loaded via `React.lazy(() => import('./pages/DoctorPanel'))` wrapped in `<Suspense>`.

| Build Stage | Main JS Bundle (`index-*.js`) | DoctorPanel Chunk (`DoctorPanel-*.js`) |
| --- | --- | --- |
| Before Lazy Loading | *(Record before-split `npm run build` size)* | N/A (bundled in main) |
| After Lazy Loading (`React.lazy` + `Suspense`) | `285.24 kB` (`89.44 kB` gzip) | `5.59 kB` (`1.95 kB` gzip) |

---

## Task 3: Richardson Maturity Model Level

- **Level Reached:** **Level 2** (Resources + HTTP Verbs + Status Codes).
- **Justification:** The API models domain entities as distinct URI resources (`/api/v1/auth`, `/api/v1/doctors`, `/api/v1/appointments`) and uses semantically appropriate HTTP methods (`GET`, `POST`, `PATCH`) together with standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without hypermedia controls (HATEOAS) required for Level 3.

---

## Task 5(b): Cache Response-Time Evidence (`GET /api/v1/doctors`)

Record 3 `X-Cache: MISS` and 3 `X-Cache: HIT` response times from Postman after starting the backend with MongoDB:

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | _TBD_ | _TBD_ |
| 2 | _TBD_ | _TBD_ |
| 3 | _TBD_ | _TBD_ |
| **Average** | **_TBD_** | **_TBD_** |

**Interpretation:** Cache hits (`X-Cache: HIT`) are significantly faster than cache misses (`X-Cache: MISS`) because `node-cache` serves the serialized doctor list directly from process RAM instead of performing a network round-trip and query against MongoDB.

---

## Task 5(d): Scaling Analysis (3 Backend Instances Behind a Load Balancer)

Running 3 backend instances behind a load balancer breaks all three in-process mechanisms because each instance has isolated memory, violating **stateless service design**:
1. **`node-cache`:** Each instance holds a separate cache, so `PATCH /api/v1/doctors/:id` on Instance A only invalidates Instance A's cache while Instances B and C continue serving stale availability; replace with a shared distributed cache such as **Redis**.
2. **In-process `EventEmitter`:** Events emitted on Instance A are only heard by listeners in Instance A and are lost if the process crashes before the 2s timer finishes; replace with a durable external message broker/queue such as **BullMQ (Redis)** or **RabbitMQ**.
3. **Slot-clash check:** Two concurrent `POST /api/v1/appointments` requests on different instances can both pass `findOne` before either writes (TOCTOU race condition); enforce a **MongoDB partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` where `status: { $ne: 'cancelled' }` (or use a distributed Redis lock / MongoDB transaction).
