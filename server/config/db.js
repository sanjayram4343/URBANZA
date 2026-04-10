const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📦 Database: ${conn.connection.name}`);

    // Log registered models for data flow visibility
    mongoose.connection.once('open', () => {
      const collections = Object.keys(mongoose.connection.collections);
      console.log(`📂 Collections: ${collections.join(', ') || 'none yet'}`);
    });
  } catch (error) {
    console.error(`❌ DB Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
