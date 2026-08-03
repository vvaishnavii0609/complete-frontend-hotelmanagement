# Harborview — Hotel Booking Frontend

A plain HTML/CSS/JS frontend for your Spring Boot Hotel Management backend,
following the exact workflow you laid out (search → hotels → rooms → login-gate →
booking summary → payment → confirmation, plus a full admin panel).

No build step, no framework — open `home.html` in a server (see below) and go.

## 1. Point it at your backend

Open **`js/config.js`** and set the base URL:

```js
window.APP_CONFIG = {
  API_BASE_URL: "http://localhost:8080",
  ...
};
```

That's the only place the backend host is configured — every API call in
`js/api.js` builds off it.

## 2. Run it

Because the pages use `fetch()`, open them through a local server rather than
`file://` (browsers block some fetch/localStorage behaviour on `file://`).
Any of these work:

```bash
# Python
python3 -m http.server 5500

# Node
npx serve .

# VS Code
Right-click home.html → "Open with Live Server"
```

Then visit `http://localhost:5500/home.html`.

Make sure your Spring Boot app has CORS enabled for whatever origin you serve
this from (e.g. `http://localhost:5500`), or the browser will block requests.

## 3. Folder structure

```
hotel-frontend/
├── home.html                  Landing page + hotel search   (public)
├── hotels.html                Search results                (public)
├── rooms.html                 Rooms for a chosen hotel       (public)
├── index.html                 Sign in                        (public)
├── register.html              Sign up                        (public)
├── booking-summary.html       Review & confirm booking       (login required)
├── payment.html                Pay for a confirmed booking    (login required)
├── payment-success.html       Confirmation screen             (login required)
├── booking-history.html       "My Bookings"                   (login required)
├── booking-details.html       Single booking + cancel         (login required)
├── admin/
│   ├── admin-dashboard.html
│   ├── manage-hotels.html     Hotel CRUD
│   ├── manage-rooms.html      Room CRUD
│   └── manage-bookings.html   Approve / reject pending bookings
├── css/
│   ├── tokens.css             Design tokens (color, type, spacing)
│   ├── base.css               Reset + global typography
│   ├── components.css         Buttons, nav, cards, forms, tables, toasts…
│   └── *.css                  Page-specific styles
└── js/
    ├── config.js               API_BASE_URL + storage keys
    ├── api.js                  fetch wrapper, one method per backend endpoint
    ├── auth.js                 session/token handling, route guards
    ├── utils.js                formatting, toasts, confirm modal
    ├── nav.js                  shared header/footer injected into every page
    └── *.js                    one file per page
```

## 4. How the workflow maps to your backend

| Page | Calls |
|---|---|
| `home.html` | `POST /hotel/search` |
| `hotels.html` | `POST /hotel/search` (re-run from stored criteria) |
| `rooms.html` | `GET /room/hotel/{hotelId}?guests&checkInDate&checkOutDate` |
| `index.html` | `POST /user/login` |
| `register.html` | `POST /user/signup` *(see assumption below)* |
| `booking-summary.html` | `POST /booking` (Bearer token) |
| `payment.html` | `POST /payment` |
| `booking-history.html` | `GET /booking`, `PATCH /booking/{id}/cancel` |
| `booking-details.html` | `GET /booking/{id}`, `PATCH /booking/{id}/cancel` |
| `admin/manage-hotels.html` | `GET/POST /hotel`, `PUT/DELETE /hotel/{id}` |
| `admin/manage-rooms.html` | `GET/POST /room`, `PUT/DELETE /room/{id}` |
| `admin/manage-bookings.html` | `GET /booking/admin/pending`, `PATCH /booking/admin/{id}/approve`, `PATCH /booking/admin/{id}/reject` |

State passed between pages (selected hotel, selected room, search criteria,
the in-progress booking) is kept in `localStorage`, mirroring what you
described. The JWT, name, and role from login are also stored in
`localStorage` and attached automatically as `Authorization: Bearer <token>`
on every authenticated call.

## 5. Assumptions to double-check against your actual controllers

Your notes didn't give exact request bodies for a few endpoints — the
frontend uses reasonable field names, but confirm/adjust these against your
`@RequestBody` DTOs:

- **`POST /user/signup`** — assumed `{ name, email, password }`.
- **`POST /hotel`** / **`PUT /hotel/{id}`** — assumed `{ name, city, rating, address }`.
- **`POST /room`** / **`PUT /room/{id}`** — assumed `{ hotelId, roomNumber, roomType, capacity, price }`.
- **`GET /booking`** and **`GET /booking/{id}`** — the UI expects each booking
  to include enough for display (`hotelName`, `roomType`, `roomNumber`,
  `checkInDate`, `checkOutDate`, `guests`, `status`, and ideally `amount`).
  If your DTO only returns IDs, you'll want to either enrich it server-side
  or extend `js/booking-history.js` / `js/booking-details.js` to fetch the
  hotel/room by ID.
- **`GET /booking/admin/pending`** — expected to include `userName`,
  `hotelName`, `roomType`, `roomNumber` for display; adjust the field names
  in `js/manage-bookings.js` if your DTO differs.

If any field name is off, it's a one-line change in the relevant `js/*.js`
file — the API layer (`js/api.js`) is intentionally a thin, obvious mapping
to your controllers.

## 6. Design notes

The visual identity ("Harbor & Brass") uses a deep teal ink, warm ivory, and
brass gold palette with an arched-window motif (echoing "a room with a
view") for hero art and listing cards, and a dashed ticket-stub pattern for
booking/payment/confirmation screens, since those really are receipts. Fonts:
Fraunces (display), Manrope (body), IBM Plex Mono (prices, dates, IDs).
