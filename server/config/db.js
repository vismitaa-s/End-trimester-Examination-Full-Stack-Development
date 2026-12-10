const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas using process.env.MONGO_URI.
 * Logs clear status on success, or prints Atlas troubleshooting guidance and exits with code 1 on failure.
 */
const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('MongoDB connection error: MONGO_URI environment variable is missing.');
    console.error('Hint: Set MONGO_URI to your MongoDB Atlas connection string targeting the "threadly" database.');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Atlas connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`MongoDB Atlas connection failed: ${error.message}`);
    console.error(
      'Troubleshooting Hint: Verify MongoDB Atlas Network Access includes 0.0.0.0/0 (required for Render), confirm your database user credentials, and check the /threadly database name in MONGO_URI.'
    );
    process.exit(1);
  }
};

module.exports = connectDB;
