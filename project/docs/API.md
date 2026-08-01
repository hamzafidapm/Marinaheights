# Marina Heights — API contract

Base URL: `${API_URL}` (default `http://localhost:4000/api`)
All responses JSON. Auth via **httpOnly cookies**: `access_token` (15 min) and `refresh_token` (30 d, rotating).
Every mutating request must carry the CSRF double-submit header `X-CSRF-Token`.

## Auth

| Method | Path | Access | Body | Notes |
|---|---|---|---|---|
| POST | `/auth/signup` | public | `{ name, email, password, phone, role? }` | `role` defaults to CUSTOMER; AGENT creation is admin-only in production. bcrypt cost 12. |
| POST | `/auth/login` | public | `{ email, password }` | Sets both cookies. 401 on bad credentials (generic message — no user enumeration). |
| POST | `/auth/logout` | auth | — | Revokes the refresh token row, clears cookies. |
| POST | `/auth/refresh` | refresh cookie | — | Rotates the refresh token. Reuse of a revoked token revokes the whole family. |
| POST | `/auth/forgot-password` | public | `{ email }` | Always 200. Creates PasswordResetToken (1 h TTL). **TODO: SMTP — see `server/services/mailer.js`.** |
| POST | `/auth/reset-password` | public | `{ token, password }` | Consumes the token, revokes all refresh tokens. |

## Properties

| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/properties` | public | Query: `location, type, minPrice, maxPrice, beds, page, limit, sort`. Returns `{ data, total, page }`. |
| GET | `/properties/:id` | public | Includes agent (name, phone) and `tourUrl`. |
| POST | `/properties` | AGENT/ADMIN | `agentId` forced to the caller unless ADMIN. |
| PUT | `/properties/:id` | owning AGENT / ADMIN | 403 if not the listing agent. |
| DELETE | `/properties/:id` | owning AGENT / ADMIN | Soft-delete preferred (`published = false`) — bookings reference it. |
| POST | `/properties/:id/images` | owning AGENT | **TODO: returns a presigned upload URL (S3/Cloudinary).** |

## Bookings

| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/bookings` | auth | CUSTOMER → own bookings. AGENT → bookings on their listings. Query: `status, from, to`. |
| POST | `/bookings` | CUSTOMER | `{ propertyId, date, timeSlot, viewingType, notes }`. Status always PENDING. |
| PATCH | `/bookings/:id/status` | AGENT (owner) | `{ status: CONFIRMED \| CANCELLED \| COMPLETED }`. Triggers notification. |
| PATCH | `/bookings/:id/reschedule` | CUSTOMER (owner) | `{ date, timeSlot }`. Allowed once; sets `rescheduled = true`, status back to PENDING. |
| DELETE | `/bookings/:id` | CUSTOMER (owner) | Soft cancel → status CANCELLED. |

### Server-side booking validation (all enforced in `server/services/booking.js`)
1. **Login required** — no guest bookings (lead capture).
2. **Min notice** — `date` must be ≥ tomorrow in `Asia/Dubai`. Same-day → 422 `SAME_DAY_NOT_ALLOWED` (flag as an urgent request instead of booking).
3. **Working hours** — slot within `WORKING_HOURS_START..END`; Friday (`WEEKLY_CLOSED_DAY`) rejected.
4. **Agent availability** — slot must exist in `Availability.timeSlots` for that agent+date.
5. **No double-booking** — unique index `(agent_id, date, time_slot, viewing_type) WHERE status <> 'CANCELLED'`. In-person and virtual capacity are separate. Wrap create in a transaction and map `P2002` → 409 `SLOT_TAKEN`.
6. **No duplicate pending** — one PENDING booking per (user, property) → 409 `DUPLICATE_PENDING`.
7. **Cancellation window** — cancel/reschedule only ≥ `CANCELLATION_WINDOW_HOURS` before the slot, else 422 `CONTACT_AGENT`.
8. **Approval** — never auto-confirm; agent action required.

## Availability

| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/availability` | public | Query: `agentId, from, to, viewingType`. Returns open slots with taken ones already removed. Drives the booking calendar. |
| PUT | `/availability` | AGENT | `{ date, timeSlots: string[] }` — upsert on `(agentId, date)`. Cannot open a Friday. |

## User

| Method | Path | Access |
|---|---|---|
| GET | `/user/profile` | auth |
| PUT | `/user/profile` | auth (`name, phone` only) |

## Notifications (stubs)
`server/services/notify.js` is called on: booking created (agent), status changed (customer), and a daily 09:00 cron for T-1 reminders.
**TODO:** wire SendGrid (email) and Twilio WhatsApp Business (`whatsapp:` sender). Both currently `console.log` the payload.

## Error shape
```json
{ "error": { "code": "SLOT_TAKEN", "message": "That slot was just booked.", "field": "timeSlot" } }
```
