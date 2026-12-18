const mongoose = require('mongoose');

let connectionPromise = null;

/**
 * Connects Express server to MongoDB (local or Atlas via MONGO_URI) and reuses cached connections.
 */
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (mongoose.connection.readyState === 0 || mongoose.connection.readyState === 3) {
    connectionPromise = null;
  }

  if (!connectionPromise) {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/velora_hostel_db';

    connectionPromise = mongoose
      .connect(mongoUri, { serverSelectionTimeoutMS: 10000 })
      .then((conn) => {
        console.log(`MongoDB Connected: ${conn.connection.host} (DB: ${conn.connection.name})`);
        return conn.connection;
      })
      .catch((error) => {
        connectionPromise = null;
        console.error(`MongoDB Connection Error: ${error.message}`);
        throw error;
      });
  }

  return connectionPromise;
};

module.exports = connectDB;
