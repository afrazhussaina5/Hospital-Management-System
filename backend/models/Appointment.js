const mongoose = require("mongoose");

const AppointmentSchema = new mongoose.Schema({
  patientName: { type: String, required: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // optional if not assigned yet
  age: { type: Number },
  date: { type: String, required: true }, // Format YYYY-MM-DD
  time: { type: String, required: true },
  problem: { type: String, required: true },
  type: { type: String, enum: ["regular", "emergency"], default: "regular" },
  status: { type: String, enum: ["Pending", "Approved", "Completed", "Rejected"], default: "Pending" }
}, { timestamps: true });

module.exports = mongoose.model("Appointment", AppointmentSchema);
