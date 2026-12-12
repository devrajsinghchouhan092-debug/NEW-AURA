const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

let memoryServer = null;

async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/new_aura';

  try {
    const timeoutMs = process.env.USE_EMBEDDED_MONGO === 'false' ? 15000 : 2500;
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: timeoutMs,
      dbName: process.env.MONGODB_DB_NAME || 'new_aura',
    });
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    return mongoose.connection;
  } catch (err) {
    if (process.env.USE_EMBEDDED_MONGO === 'false') {
      console.error('MongoDB connection failed:', err.message);
      throw err;
    }

    console.log('External MongoDB unavailable; starting persistent local MongoDB engine...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const dbPath = path.join(__dirname, '..', '.mongodb-data');
    if (!fs.existsSync(dbPath)) {
      fs.mkdirSync(dbPath, { recursive: true });
    }

    try {
      memoryServer = await MongoMemoryServer.create({
        instance: {
          port: 27017,
          dbName: 'new_aura',
          dbPath,
          storageEngine: 'wiredTiger',
        },
      });
    } catch {
      memoryServer = await MongoMemoryServer.create({
        instance: {
          dbName: 'new_aura',
          dbPath,
          storageEngine: 'wiredTiger',
        },
      });
    }

    const localUri = memoryServer.getUri('new_aura');
    await mongoose.connect(localUri);
    console.log(`Embedded MongoDB connected (${localUri}) with persistent storage at ${dbPath}`);
    return mongoose.connection;
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
