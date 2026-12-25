# LibraSlot

A web app that lets students reserve a library or lab seat for a one-hour slot, so they don't arrive to find every seat taken.

## Features
- Sign up and log in (hashed passwords, JWT)
- Seat map showing free and booked seats for a date and time
- Book and cancel your own seat
- Double booking is blocked by a database constraint
- Past slots cannot be booked

## Tech stack
Node.js, Express, PostgreSQL, HTML, CSS, JavaScript

## Run it locally
1. Install dependencies: `npm install`
2. Create a PostgreSQL database named `slot_booking`
3. Run `schema.sql` in that database
4. Create a `.env` file:
   ```
   DB_PASSWORD=your_database_password
   JWT_SECRET=a_long_random_string
   ```
5. Check the database port in `db.js` (PostgreSQL's default is 5432)
6. Start the server: `node server.js`
7. Open http://localhost:3000

## API

| Method | Route | Login needed | Purpose |
|---|---|---|---|
| POST | `/signup` | No | Create an account |
| POST | `/login` | No | Get a token |
| GET | `/availability?date=&hour=` | No | Seats and whether they are free |
| POST | `/bookings` | Yes | Book a seat |
| GET | `/my-bookings` | Yes | List your bookings |
| DELETE | `/bookings/:id` | Yes | Cancel your booking |

## Planned
- Check-in and automatic release of no-shows
- Waitlist
- Admin page