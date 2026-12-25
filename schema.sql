-- Run inside an empty database named slot_booking

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL
);

CREATE TABLE seats (
  id    SERIAL PRIMARY KEY,
  room  VARCHAR(50) NOT NULL,
  label VARCHAR(10) NOT NULL
);

CREATE TABLE bookings (
  id           SERIAL PRIMARY KEY,
  user_id      INT NOT NULL REFERENCES users(id),
  seat_id      INT NOT NULL REFERENCES seats(id),
  booking_date DATE NOT NULL,
  start_hour   INT NOT NULL CHECK (start_hour BETWEEN 9 AND 17),
  UNIQUE (seat_id, booking_date, start_hour)
);

INSERT INTO seats (room, label) VALUES
  ('Lab 2', 'S1'),
  ('Lab 2', 'S2'),
  ('Library', 'S3');