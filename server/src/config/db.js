const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME;

  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }
  if (!dbName) {
    throw new Error('MONGODB_DB_NAME is not defined in environment variables');
  }

  const conn = await mongoose.connect(uri, { dbName });
  console.log(`MongoDB connected: ${conn.connection.host} (db: ${conn.connection.name})`);
  return conn;
};

module.exports = connectDB;
