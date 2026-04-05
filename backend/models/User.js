const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["patient", "doctor", "management"], default: "patient" },
  gender: { type: String },
  age: { type: Number },
  contactNumber: { type: String },
  address: { type: String },
  specialty: { type: String }, // For doctors
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model("User", UserSchema);
