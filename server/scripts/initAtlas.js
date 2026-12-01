import dns from 'dns';
import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import User from '../src/models/User.js';
import Subject from '../src/models/Subject.js';
import Chapter from '../src/models/Chapter.js';
import Test from '../src/models/Test.js';
import TestBreakdown from '../src/models/TestBreakdown.js';
import StudySession from '../src/models/StudySession.js';
import StudyTask from '../src/models/StudyTask.js';
import SystemSetting from '../src/models/SystemSetting.js';
import { seedSubjectsAndChapters } from './seedSubjects.js';
import { seedAdmin } from './seedAdmin.js';
import { seedDemoData } from './seedDemoData.js';

const MODELS = [
  User,
  Subject,
  Chapter,
  Test,
  TestBreakdown,
  StudySession,
  StudyTask,
  SystemSetting,
];

const maskMongoUri = (uri) =>
  uri.replace(/:\/\/([^:]+):([^@]+)@/, '://$1:***@');

const initAtlas = async () => {
  const uri = env.MONGODB_URI;
  console.log(`Connecting directly to MongoDB URI: ${maskMongoUri(uri)}`);

  mongoose.set('strictQuery', false);
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  } catch (err) {
    if (
      uri.startsWith('mongodb+srv://') &&
      /querySrv\s+(ECONNREFUSED|ETIMEOUT|ESERVFAIL|ENOTFOUND)/i.test(err.message)
    ) {
      console.warn(
        'SRV DNS lookup failed with system resolver; retrying with public DNS (8.8.8.8, 1.1.1.1)...'
      );
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
    } else {
      throw err;
    }
  }
  console.log(`Connected to database: ${mongoose.connection.name}`);

  console.log('Creating collections and syncing indexes for all 8 models...');
  for (const Model of MODELS) {
    try {
      await Model.createCollection();
    } catch (err) {
      // Ignore NamespaceExists (code 48) when collection already exists
      if (err.code !== 48) {
        throw err;
      }
    }
    await Model.syncIndexes();
  }

  await SystemSetting.findOneAndUpdate(
    { key: 'global_config' },
    { $setOnInsert: { key: 'global_config' } },
    { upsert: true, new: true }
  );

  await seedSubjectsAndChapters();
  await seedAdmin();
  await seedDemoData();

  console.log('\nCollection summary in MongoDB:');
  for (const Model of MODELS) {
    const count = await Model.countDocuments();
    const indexes = await Model.collection.indexes();
    console.log(
      `- ${Model.collection.collectionName}: ${count} documents (${indexes.length} indexes)`
    );
  }

  await mongoose.connection.close();
  console.log('\nMongoDB Atlas initialization complete.');
};

initAtlas().catch(async (err) => {
  console.error('Failed to initialize MongoDB:', err.message);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
