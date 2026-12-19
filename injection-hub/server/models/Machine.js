const mongoose = require("mongoose");

module.exports = mongoose.model("Machine", new mongoose.Schema({
  name: String, category: String, brand: String, model: String,
  year: Number, condition: String, specs: String,
  price: Number, location: String,
  sellerName: String, sellerPhone: String,
  photos: [String], video: String,
  status: { type: String, default: "pending" }, // pending | approved | rejected
}, { timestamps: true }));