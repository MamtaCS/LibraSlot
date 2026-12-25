const URL = 'http://localhost:3000';
const headers = { 'Content-Type': 'application/json' };

async function test() {
  const login = await fetch(URL + '/login', {
    method: 'POST',
    headers,
    body: JSON.stringify({ email: 'demo@example.com', password: 'demo1234' }),
  });
  const { token } = await login.json();

  const res = await fetch(URL + '/bookings', {
    method: 'POST',
    headers: { ...headers, Authorization: `Bearer ${token}` },
    body: JSON.stringify({ seat_id: 1, booking_date: '2026-12-26', start_hour: 11 }),
  });
  console.log(res.status, await res.text());
}

test();