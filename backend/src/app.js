require('dotenv-safe').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const nodemailer = require('nodemailer');
const winston = require('winston');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');

const requestsRouter = require('./routes/requests'); // Make sure requests.js exists

// --- Express App Setup ---
const app = express();
app.use(cors());
app.use(express.json());
app.use(helmet());
app.use(compression());
app.use(morgan('dev'));

// --- Routes ---
app.use('/api/requests', requestsRouter);



// --- Server + Socket.IO ---
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

// --- Environment Variables ---
const { MONGO_URI, PORT, JWT_SECRET, EMAIL_USER, EMAIL_PASS } = process.env;

// --- MongoDB Connection ---
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.error(" MongoDB connection error:", err.message));

// --- User Schema ---
const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
});
const User = mongoose.model('User', UserSchema);

// --- Auth Middleware ---
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// --- Signup ---
app.post('/api/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });
    res.json({ message: 'User registered successfully', user });
  } catch (err) {
    res.status(400).json({ message: 'Signup failed', error: err.message });
  }
});

// --- Login ---
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: 'User not found' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '1d' });
  res.json({ message: 'Login successful', token });
});

// --- Secure Route ---
app.get('/api/secure/profile', authMiddleware, async (req, res) => {
  const user = await User.findById(req.user.id).select('-password');
  res.json({ message: 'Secure route accessed', user });
});

// --- File Upload ---
const upload = multer({ dest: 'uploads/' });
app.post('/api/upload', upload.single('file'), (req, res) => {
  res.json({ message: 'File uploaded successfully', file: req.file });
});

// --- Email Notification ---
app.post('/api/send-email', async (req, res) => {
  try {
    const { to, subject, text } = req.body;
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: EMAIL_USER, pass: EMAIL_PASS },
    });
    await transporter.sendMail({ from: EMAIL_USER, to, subject, text });
    res.json({ message: 'Email sent successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Email failed', error: err.message });
  }
});

// --- Real-Time Notifications ---
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('sendNotification', (data) => io.emit('receiveNotification', data));
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});
//








// --- Swagger API Docs ---
try {
  const swaggerDoc = YAML.load('./swagger.yaml');
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));
} catch (e) {
  console.warn(' Swagger file not found, skipping docs setup');
}

// --- Global Error Handler ---
app.use((err, req, res, next) => {
  console.error(' Error:', err.message);
  res.status(500).json({ message: 'Internal Server Error' });
});

// --- Winston Logger ---
const logger = winston.createLogger({ transports: [new winston.transports.Console()] });
logger.info(' Fix4Ever backend initialized successfully');

// --- Default Route ---
app.get('/', (req, res) => res.send('Fix4Ever Backend running with full features!'));

// --- Start Server ---
server.listen(PORT || 5000, () => console.log(` Server listening on port ${PORT || 5000}`));
