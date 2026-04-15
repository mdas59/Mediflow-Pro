const mongoose = require("mongoose");

/**
 * MODEL: User
 * Logic: Includes a 'role' field to distinguish between 'admin' and 'employee'.
 */
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: "employee" }, // Hardcoded logic in server.js sets this
});

/**
 * MODEL: Doctor
 * Relationship: Every doctor is "Linked" to a User via their ObjectId.
 */
const DoctorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  name: { type: String, required: true },
  contact: { type: String, required: true },
  address: { type: String, required: true },
});
// Ensure a user can't add the same doctor name twice in his table
DoctorSchema.index({ userId: 1, name: 1 }, { unique: true });

/**
 * MODEL: Remark
 * Relationship: Every remark is "Linked" to a User via their ObjectId.
 */
const RemarkSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  doctorName: { type: String, required: true },
  address: { type: String, required: true },
  review: { type: String, required: true },
  gifts: { type: String },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 365 * 24 * 60 * 60, // 365 days in seconds
  },
});

/**
 * MODEL: INQUIRY
 * Relationship: Its not directly related with any user as its a feature for guests
 */

const MessageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  subject: { type: String },
  message: { type: String, required: true },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 90 * 24 * 60 * 60, // 90 days in seconds
  },
});

/**
 * MODEL: PRODUCT
 * Relationship: Its  directly related with admin
 */

const ProductSchema = new mongoose.Schema({
  id: {
    type: String,
    unique: true,
    lowercase: true,
    required: true,
    trim: true,
  },
  name: {
    type: String,
    uppercase: true,
    required: true,
  },
  type: {
    type: String,
    enum: [
      "Supplement",
      "Tablet",
      "Capsule",
      "Syrup",
      "Suspension",
      "Gel",
      "Cream",
      "Spray",
      "Drop",
    ],
    required: true,
  },
  imgUrl: { type: String, required: true },
  icon: { type: String, required: true },
  composition: { type: String, required: true },
  features: {
    type: [String],
    validate: [(v) => v.length >= 4, "Minimum 4 features required"],
  },
  uses: {
    type: [String],
    validate: [(v) => v.length >= 2, "Minimum 2 uses required"],
  },
});

// exporting all 4 models
const Message = mongoose.model("Message", MessageSchema);
const User = mongoose.model("User", UserSchema);
const Doctor = mongoose.model("Doctor", DoctorSchema);
const Remark = mongoose.model("Remark", RemarkSchema);
const Product = mongoose.model("Product", ProductSchema);
module.exports = { User, Doctor, Remark, Message, Product };
