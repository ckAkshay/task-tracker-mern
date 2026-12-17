require('dotenv').config();
const connectDB = require('./config/db');
const createApp = require('./app');

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/task-tracker';

async function start() {
  try {
    await connectDB(MONGO_URI);
    console.log('Connected to MongoDB');

    const app = createApp();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
