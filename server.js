const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');
const rateLimit = require('express-rate-limit');
const path    = require('path');

const logger     = require('./middleware/logger');
const { login, logout } = require('./middleware/auth');
const doctorsRouter  = require('./routes/doctors');
const patientsRouter = require('./routes/patients');
const diseasesRouter = require('./routes/diseases');
const statsRouter    = require('./routes/stats');

const app  = express();
const PORT = process.env.PORT || 3000;


app.use(helmet({ contentSecurityPolicy: false })); 
app.use(cors());                                   
app.use(morgan('dev'));                             
app.use(express.json());                           
app.use(express.urlencoded({ extended: true }));   
app.use(logger);                                   
app.use(express.static(path.join(__dirname, 'public'))); 


const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { error: "Too many requests. Please try again later." }
});
app.use('/api', limiter);


app.post('/api/auth/login',  login);
app.post('/api/auth/logout', logout);

app.use('/api/doctors',  doctorsRouter);
app.use('/api/patients', patientsRouter);
app.use('/api/diseases', diseasesRouter);
app.use('/api/stats',    statsRouter);


app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});


app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(500).json({ error: "Hospital server error occurred" });
});


const server = app.listen(PORT, () => {
  console.log(`\n🏥 Healing Heart Hospital server started`);
  console.log(`🌐 http://localhost:${PORT}`);
  console.log(`\nDemo Login Credentials:`);
  console.log(`  superadmin     / Super@2026  (Hospital Administrator)`);
  console.log(`  dr_amed        / Doc@4567    (Physician)`);
  console.log(`  frontdesk      / Desk@8901   (Reception Staff)\n`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Please stop the other process or use a different PORT environment variable.`);
  } else {
    console.error('Server error:', err);
  }
  process.exit(1);
});