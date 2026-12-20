import mongoose from 'mongoose';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Connect to MongoDB using environment variables.
 * Never logs credentials or the raw connection string.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!uri || !uri.trim()) {
    throw new Error(
      'Missing MongoDB connection URI. Set MONGODB_URI (or MONGO_URI) in server/.env.'
    );
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri.trim(), {
    serverSelectionTimeoutMS: 10000,
  });

  console.log('MongoDB connected successfully.');
}

export function getDBStatus() {
  return READY_STATE_LABELS[mongoose.connection.readyState] || 'unknown';
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}
