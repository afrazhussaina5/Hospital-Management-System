const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();
const User = require("./models/User");

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB Connected for Seeding.");

    const existingAdmin = await User.findOne({ role: "management" });
    if (existingAdmin) {
      console.log("Admin already exists!");
      process.exit();
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("admin123", salt);

    const admin = new User({
      fullName: "System Admin",
      email: "admin@hospital.com",
      password: hashedPassword,
      role: "management"
    });

    await admin.save();
    console.log("Admin account created successfully!");
    console.log("Email: admin@hospital.com");
    console.log("Password: admin123");
    
    process.exit();
  })
  .catch(err => {
    console.log(err);
    process.exit(1);
  });
