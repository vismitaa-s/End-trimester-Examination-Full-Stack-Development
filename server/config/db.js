const mongoose = require('mongoose');

let cachedPromise = global._threadlyMongoosePromise || null;

/**
 * Connect to MongoDB Atlas using process.env.MONGO_URI.
 * Reuses active/cached connections across Vercel serverless invocations.
 */
const connectDB = async ({ exitOnError = true } = {}) => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGO_URI;
  if (!uri) {
    const err = new Error('MONGO_URI environment variable is missing.');
    console.error(`MongoDB connection error: ${err.message}`);
    if (exitOnError) process.exit(1);
    throw err;
  }

  try {
    if (!cachedPromise) {
      cachedPromise = mongoose.connect(uri, {
        bufferCommands: false,
      });
      global._threadlyMongoosePromise = cachedPromise;
    }
    const conn = await cachedPromise;
    if (conn?.connection?.host) {
      console.log(`MongoDB Atlas connected: ${conn.connection.host}/${conn.connection.name}`);
    }
    return conn.connection;
  } catch (error) {
    cachedPromise = null;
    global._threadlyMongoosePromise = null;
    console.error(`MongoDB Atlas connection failed: ${error.message}`);
    console.error(
      'Troubleshooting Hint: Verify MongoDB Atlas Network Access includes 0.0.0.0/0, confirm database credentials, and check the /threadly database name in MONGO_URI.'
    );
    if (exitOnError) process.exit(1);
    throw error;
  }
};

module.exports = connectDB;
