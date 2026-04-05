const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");
const Appointment = require("./models/Appointment");

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected for seeding...");

        // Clear existing data
        await User.deleteMany();
        await Appointment.deleteMany();

        // Passwords
        const salt = await bcrypt.genSalt(10);
        const patientHash = await bcrypt.hash("patient123", salt);
        const doctorHash = await bcrypt.hash("doctor123", salt);
        const adminHash = await bcrypt.hash("admin123", salt);

        // 1. Create Patient
        const patient = new User({
            fullName: "John Doe (Demo Patient)",
            email: "patient@abc.com",
            password: patientHash,
            gender: "male",
            age: 30,
            contactNumber: "1234567890",
            address: "123 Demo St",
            role: "patient"
        });

        // 2. Create Doctor
        const doctor = new User({
            fullName: "Sarah Connor (Demo Doctor)",
            email: "doctor@abc.com",
            password: doctorHash,
            gender: "female",
            age: 45,
            contactNumber: "0987654321",
            address: "456 Hospital Way",
            role: "doctor",
            specialty: "Cardiologist"
        });

        // 3. Create Admin/Management
        const admin = new User({
            fullName: "Super Admin",
            email: "admin@abc.com",
            password: adminHash,
            gender: "male",
            age: 50,
            contactNumber: "1112223333",
            address: "789 Office Suite",
            role: "management"
        });

        await patient.save();
        await doctor.save();
        await admin.save();

        console.log("\n=========================");
        console.log("Database Seeded Successfully!");
        console.log("=========================");
        console.log("Use the following credentials to login directly:\n");
        console.log("👨‍⚕️ DOCTOR");
        console.log("Email:    doctor@abc.com");
        console.log("Password: doctor123\n");
        
        console.log("🏥 MANAGEMENT");
        console.log("Email:    admin@abc.com");
        console.log("Password: admin123\n");

        console.log("🤕 PATIENT");
        console.log("Email:    patient@abc.com");
        console.log("Password: patient123\n");
        console.log("=========================");
        
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedDatabase();
