const mongoose = require("mongoose");

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/devconnect";

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  await mongoose.connection.db.admin().ping();
};

module.exports = connectDB;
