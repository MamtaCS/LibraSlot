const express = require('express');
const pool = require('./db');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');


const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));


function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ error: 'Please log in' });
  }
}

app.get('/seats', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM seats ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

app.post('/bookings', auth, async (req, res) => {
  const { seat_id, booking_date, start_hour } = req.body || {};
  const user_id = req.userId;

  if (!seat_id || !booking_date || !start_hour) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  const hh = String(start_hour).padStart(2, '0');
const slotStart = new Date(`${booking_date}T${hh}:00:00+05:30`);

if (slotStart < new Date()) {
  return res.status(400).json({ error: 'You cannot book a past slot' });
}  

  try {
    const result = await pool.query(
      `INSERT INTO bookings (user_id, seat_id, booking_date, start_hour)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [user_id, seat_id, booking_date, start_hour]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Seat already booked' });
    }
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});



app.delete('/bookings/:id', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM bookings WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.userId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json({ message: 'Booking cancelled' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

app.post('/signup',async(req,res)=>{
  const {name,email,password}=req.body ;
  if(!name || !email || !password){
    return res.status(400).json({error:'All fields are required'});
  }
  try{
    const hashedPassword=await bcrypt.hash(password,10);
    const result=await pool.query(
      `INSERT INTO users (name,email,password_hash) VALUES ($1,$2,$3) RETURNING id,name,email`,
      [name,email,hashedPassword]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email already registered' });
    }
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

app.post('/login',async(req,res)=>{
  const {email,password}=req.body ;
  if(!email || !password){
    return res.status(400).json({error:'All fields are required'});
  }
  try{
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Wrong email or password' });
    }
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

app.get('/availability', async (req, res) => {
  const { date, hour } = req.query;
  if (!date || !hour) {
    return res.status(400).json({ error: 'Date and hour are required' });
  }
  try {
    const result = await pool.query(
      `SELECT s.id, s.room, s.label, b.id IS NULL AS is_free
       FROM seats s
       LEFT JOIN bookings b
         ON b.seat_id = s.id
        AND b.booking_date = $1
        AND b.start_hour = $2
       ORDER BY s.id`,
      [date, hour]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

app.get('/my-bookings', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.id, s.room, s.label,
              b.booking_date::text, b.start_hour
       FROM bookings b
       JOIN seats s ON b.seat_id = s.id
       WHERE b.user_id = $1
       ORDER BY b.booking_date, b.start_hour`,
      [req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

app.listen(3000, () => console.log('Server running on port 3000'));