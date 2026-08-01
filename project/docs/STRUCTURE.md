# Suggested repo structure

```
marina-heights/
├─ .env.example
├─ package.json                 # npm workspaces: ["client", "server"]
├─ client/                      # React 18 + Vite + Tailwind + Framer Motion
│  ├─ src/
│  │  ├─ main.jsx
│  │  ├─ App.jsx                # <AnimatePresence mode="wait"> around routes
│  │  ├─ api/                   # axios instance, withCredentials: true, refresh interceptor
│  │  ├─ store/                 # Zustand: useAuthStore, useFilterStore, useBookingStore
│  │  ├─ routes/ProtectedRoute.jsx   # role guard → redirect to /login
│  │  ├─ pages/
│  │  │  ├─ Landing.jsx  Listings.jsx  PropertyDetail.jsx
│  │  │  ├─ BookingFlow.jsx     # 4 steps + success
│  │  │  ├─ CustomerDashboard.jsx  AgentDashboard.jsx
│  │  │  └─ auth/ Login.jsx  Signup.jsx  ForgotPassword.jsx
│  │  └─ components/
│  │     ├─ PropertyCard.jsx  SkeletonCard.jsx  FilterBar.jsx
│  │     ├─ Calendar.jsx  SlotGrid.jsx  SuccessCheck.jsx
│  │     └─ Navbar.jsx  WhatsAppFab.jsx
│  └─ tailwind.config.js        # navy #0B1B33, gold #C9A15A, cream #F7F5F0
└─ server/                      # Node 20 + Express 4
   ├─ prisma/schema.prisma
   ├─ src/
   │  ├─ index.js               # helmet, cors({credentials}), cookie-parser, rate-limit
   │  ├─ routes/                # auth, properties, bookings, availability, user
   │  ├─ controllers/
   │  ├─ services/
   │  │  ├─ booking.js          # all 8 booking rules live here
   │  │  ├─ mailer.js           # TODO: SendGrid
   │  │  └─ notify.js           # TODO: Twilio WhatsApp
   │  ├─ middleware/ auth.js requireRole.js validate.js (zod)
   │  └─ jobs/reminders.js      # node-cron 09:00 Asia/Dubai, T-1 reminders
   └─ tests/
```

## Design tokens used in the prototype
| Token | Value |
|---|---|
| Navy | `#0B1B33` |
| Navy deep / page shell | `#07111F` |
| Gold | `#C9A15A` (hover `#DFBC77`) |
| Cream page | `#F7F5F0` |
| Card | `#FFFFFF`, border `#E9E5DC` |
| Ink / muted | `#0E1A2B` / `#6B7788` |
| Success / danger | `#2F7D5B` / `#A03B26` |
| Display | Playfair Display 500 |
| UI | Manrope 300–800 |
| Arabic | IBM Plex Sans Arabic |
| Mono labels | IBM Plex Mono, .16em tracking, uppercase |
