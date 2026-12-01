import dns from 'dns';
import mongoose from 'mongoose';
import { env } from './env.js';

let mongodInstance = null;

const maskMongoUri = (uri) =>
  uri.replace(/:\/\/([^:]+):([^@]+)@/, '://$1:***@');

const connectWithDnsRetry = async (uri, options) => {
  try {
    await mongoose.connect(uri, options);
  } catch (err) {
    if (
      uri.startsWith('mongodb+srv://') &&
      /querySrv\s+(ECONNREFUSED|ETIMEOUT|ESERVFAIL|ENOTFOUND)/i.test(err.message)
    ) {
      console.warn(
        'SRV DNS lookup failed with system resolver; retrying with public DNS (8.8.8.8, 1.1.1.1)...'
      );
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      await mongoose.connect(uri, options);
      return;
    }
    throw err;
  }
};

export const connectDB = async () => {
  try {
    mongoose.set('strictQuery', false);

    const uri = env.MONGODB_URI;
    const isAtlasUri = uri.startsWith('mongodb+srv://');
    const serverSelectionTimeoutMS = isAtlasUri ? 15000 : 2500;

    console.log(`Connecting to MongoDB at: ${maskMongoUri(uri)}...`);
    try {
      await connectWithDnsRetry(uri, {
        serverSelectionTimeoutMS,
      });
      console.log('MongoDB connected successfully via MONGODB_URI.');
      return;
    } catch (err) {
      console.warn('Could not connect to external MongoDB URI:', err.message);
      if (env.NODE_ENV === 'production') {
        throw err;
      }
      console.log('Spinning up embedded MongoDB Memory Server for local development/testing...');
      
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      mongodInstance = await MongoMemoryServer.create();
      const memoryUri = mongodInstance.getUri();
      
      await mongoose.connect(memoryUri);
      console.log(`Embedded MongoDB Memory Server connected successfully at: ${memoryUri}`);
    }
  } catch (error) {
    console.error('Fatal error connecting to database:', error);
    process.exit(1);
  }
};

export const closeDB = async () => {
  try {
    await mongoose.connection.close();
    if (mongodInstance) {
      await mongodInstance.stop();
    }
  } catch (err) {
    console.error('Error closing database connection:', err);
  }
};
