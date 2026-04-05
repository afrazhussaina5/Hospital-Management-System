const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/management', require('./routes/management'));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// Fallback to first.html for any other route
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/first.html'));
});

// connect DB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected ✅"))
  .catch(err => console.log(err));

app.listen(5000, () => console.log("Server running on port 5000"));