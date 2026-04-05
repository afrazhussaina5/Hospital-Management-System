const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();
const User = require("./models/User");

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB Connected for Seeding Users.");

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash("password123", salt);

    // Seed Doctor
    let doctor = await User.findOne({ email: "doctor@hospital.com" });
    if (!doctor) {
      doctor = new User({
        fullName: "Dr. John Smith",
        email: "doctor@hospital.com",
        password: passwordHash,
        role: "doctor",
        specialty: "Cardiology",
        age: 45,
        gender: "male",
        contactNumber: "1234567890",
        address: "Hospital Wing A"
      });
      await doctor.save();
      console.log("Doctor created: doctor@hospital.com / password123");
    } else {
      console.log("Doctor already exists.");
    }

    // Seed Patient
    let patient = await User.findOne({ email: "patient@hospital.com" });
    if (!patient) {
      patient = new User({
        fullName: "Alice Doe",
        email: "patient@hospital.com",
        password: passwordHash,
        role: "patient",
        age: 30,
        gender: "female",
        contactNumber: "0987654321",
        address: "123 Main St"
      });
      await patient.save();
      console.log("Patient created: patient@hospital.com / password123");
    } else {
      console.log("Patient already exists.");
    }

    process.exit();
  })
  .catch(err => {
    console.log(err);
    process.exit(1);
  });
