const mongoose = require('mongoose');

const connectDB = async () => {
  let uri = process.env.MONGODB_URI;

  if (!uri) {
    // Development without an Atlas database: start a throwaway in-memory MongoDB,
    // so the app runs out of the box. Set MONGODB_URI in backend/.env to use Atlas;
    // data in the in-memory database is lost when the server stops.
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log(
      'No MONGODB_URI set — using an in-memory database for development. Data is lost when the server stops.',
    );
  }

  await mongoose.connect(uri);
  console.log('MongoDB connected');
};

module.exports = connectDB;
