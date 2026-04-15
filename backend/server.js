const path = require("path");
if (process.env.NODE_ENV != "production") {
  require("dotenv").config({ path: path.resolve(__dirname, ".env") });
}

const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const mongoose = require("mongoose");
const { User, Doctor, Remark, Message, Product } = require("./models");

const app = express();

const secret = process.env.SECRET;
const JWT_SECRET = secret;
const admin_email = process.env.ADMIN_EMAIL;
const admin_pw = process.env.ADMIN_PW;

console.log(secret);
//to parse multipart/form-data
const multer = require("multer");

//using cloudinary with multer
const { storage } = require("./cloudconfig.js");

// const upload = multer({dest: "uploads/"});
const upload = multer({ storage });

// --- Global Middleware Setup ---

// Parse incoming JSON payloads from request bodies
app.use(express.json());

// Parse Cookie headers and populate req.cookies
app.use(cookieParser());

// Enable Cross-Origin Resource Sharing (CORS) for the frontend development server
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// connecting with the online MONGODB cluster
const DB_URL = process.env.MONGO_URL;

main()
  .then((res) => console.log("connected to db", res))
  .catch((err) => console.log("failed to connect", err));

async function main() {
  await mongoose.connect(DB_URL);
}

// Middleware to verify JWT
const auth = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ message: "Unauthorized" });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    req.userRole = decoded.role;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid Token" });
  }
};

const guestHandler = (req, res, next) => {
  if (!req.cookies.token && !req.cookies.guestId) {
    // Generate a simple unique ID for a guest if no token or guestId exists
    const guestId = "guest_" + Math.random().toString(36).substr(2, 9);
    res.cookie("guestId", guestId, { maxAge: 7 * 24 * 60 * 60 * 1000 });
  }
  next();
};

app.use(guestHandler);

/////// PUBLIC ROUTES

// Public Route: Contact Form Submission
app.post("/contact", async (req, res) => {
  try {
    console.log("1. Route hit. Data:", req.body);

    // Check for missing fields manually before Mongoose
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      console.log("2. Validation failed: Missing fields");
      return res
        .status(400)
        .json({ message: "Name, Email, and Message are required." });
    }

    console.log("3. Attempting Database Save...");

    const contactEntry = new Message(req.body);
    const savedEntry = await contactEntry.save();

    console.log("4. Save Successful!");
    res
      .status(200)
      .json({ success: true, message: "Inquiry submitted successfully!" });
  } catch (err) {
    console.log("!!! DATABASE ERROR DETECTED !!!");
    console.error(err);
    res.status(500).json({
      message: "Failed to save to database.",
      error: err.message,
      stack: err.stack,
    });
  }
});

//Public Route: Route to get all products from MongoDB
app.get("/products", async (req, res) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Error fetching products" });
  }
});

/////// AUTH ROUTES

app.get("/check-auth", auth, async (req, res) => {
  try {
    if (req.userId === "admin_id") {
      return res.json({
        authenticated: true,
        user: { username: "SystemAdmin", role: "admin" },
      });
    }
    const user = await User.findById(req.userId);
    if (!user) return res.status(401).json({ authenticated: false });
    res.json({
      authenticated: true,
      user: { username: user.username, role: "user" },
    });
  } catch (err) {
    res.status(401).json({ authenticated: false });
  }
});

// Auth Routes: register a new user
app.post("/register", async (req, res) => {
  const { username, email, password, accesstoken } = req.body;

  // GATEKEEPER LOGIC:
  // We check the hardcoded VITE_ACCESS_TOKEN.
  // If it doesn't match, we stop the registration immediately
  if (accesstoken === process.env.ACCESS_TOKEN) {
    const hashedPassword = await bcrypt.hash(password, 10);
    try {
      const user = await User.create({
        username,
        email,
        password: hashedPassword,
      });
      res.json({ message: "User registered" });
    } catch (err) {
      res.status(400).json({ message: "Email already exists" });
    }
  } else {
    res.status(400).json({ message: "access token doesn't match" });
  }
});

//Auth Routes: user login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  // 1. ADMIN LOGIN CHECK
  if (email === admin_email && password === admin_pw) {
    const token = jwt.sign({ id: "admin_id", role: "admin" }, JWT_SECRET, {
      expiresIn: "7d",
    });
    res.cookie("token", token, {
      httpOnly: true, // Prevents JS access
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: "lax",
      secure: false,
      path: "/",
    });
    return res.json({
      message: "Admin Access Granted",
      username: "SystemAdmin",
      role: "admin",
    });
  }

  // 2. REGULAR USER LOGIN (Uncomment this section)
  const user = await User.findOne({ email });
  if (user && (await bcrypt.compare(password, user.password))) {
    const token = jwt.sign({ id: user._id, role: "user" }, JWT_SECRET, {
      expiresIn: "7d",
    });
    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: "lax",
      secure: false,
      path: "/",
    });
    return res.json({
      message: "Logged in",
      username: user.username,
      role: "user",
    });
  }

  // 3. ONLY return 401 if BOTH checks above fail
  else {
    console.log("Login failed for:", email);
    res.status(401).json({ message: "Invalid credentials" });
  }
});

// Auth Routes: user logout
app.post("/logout", (req, res) => {
  // Clear the 'token' cookie by setting its expiry to the past
  res.clearCookie("token");
  res.json({ message: "Logged out successfully" });
});

/////// DOCTOR APPOINTMENTS

//  User Route: Add a new doctor to user's doctor list
app.post("/appointments", auth, async (req, res) => {
  try {
    const appointment = await Doctor.create({
      ...req.body,
      userId: req.userId,
    });
    res.json(appointment);
  } catch (err) {
    console.log(err);
    res.status(400).json({ message: "Doctor already added to your list" });
  }
});

// User Route: Show user's doctor list
app.get("/appointments", auth, async (req, res) => {
  const list = await Doctor.find({ userId: req.userId });
  res.json(list);
});

/////// USER DAILY REMARKS

//  User Route: Add a new remark on a specific doctor from the user's doctor list
app.post("/remarks", auth, async (req, res) => {
  try {
    const { doctorName } = req.body;

    // VERIFICATION 1: Check if doctor exists in this user's list
    const doctorExists = await Doctor.findOne({
      userId: req.userId,
      name: doctorName,
    });

    if (!doctorExists) {
      return res.status(404).json({
        message:
          "Doctor cannot be found in your list. Please add the doctor first.",
      });
    }

    // VERIFICATION 2: Daily limit check
    const today = new Date().setHours(0, 0, 0, 0);
    const existing = await Remark.findOne({
      userId: req.userId,
      doctorName: doctorName,
      createdAt: { $gte: today },
    });

    if (existing) {
      return res.status(400).json({
        message: "You have already submitted a remark for this doctor today.",
      });
    }

    const remark = await Remark.create({ ...req.body, userId: req.userId });
    res.json(remark);
  } catch (err) {
    res.status(500).json({ message: "Server error occurred" });
  }
});

// User Route: Get all the remarks posted by the user
app.get("/remarks", auth, async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  try {
    // Find remarks belonging to the logged-in user and sort by newest first
    const remarks = await Remark.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Remark.countDocuments({ userId: req.userId });
    // res.json(list);
    res.json({
      remarks,
      hasMore: total > page * limit,
    });
  } catch (err) {
    console.error("Backend Error:", err);
    res.status(500).json({ message: "Error fetching remarks" });
  }
});

//////// ADMIN ROUTES

// Middleware to verify if the requester is the Admin
const isAdmin = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ message: "Unauthorized" });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== "admin")
      return res.status(403).json({ message: "Forbidden" });
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid Token" });
  }
};

// Admin Route: Get unique lists for filter dropdowns
app.get("/admin/filters-metadata", isAdmin, async (req, res) => {
  try {
    // Get unique doctor names and areas from the Remark collection
    const uniqueDoctorNames = await Remark.distinct("doctorName");
    const uniqueAreas = await Remark.distinct("address");

    // Get all employee usernames from the User collection (excluding admins if necessary)
    const employees = await User.find({ role: { $ne: "admin" } }, "username");
    const employeeNames = employees.map((e) => e.username);

    res.json({
      doctorNames: uniqueDoctorNames.sort(),
      areas: uniqueAreas.sort(),
      employeeNames: employeeNames.sort(),
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching filter metadata" });
  }
});

// Admin Route: Get remarks with Multi-Filter Search
app.get("/admin/remarks", isAdmin, async (req, res) => {
  try {
    const { area, doctorName, employeeName, date } = req.query;
    let query = {};

    // 1. Filter by Area (Address)
    if (area) {
      query.address = { $regex: area, $options: "i" }; // Case-insensitive partial match
    }

    // 2. Filter by Doctor Name
    if (doctorName) {
      query.doctorName = { $regex: doctorName, $options: "i" };
    }

    // 3. Filter by Date
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      query.createdAt = { $gte: startOfDay, $lte: endOfDay };
    } // 4. Filter by Employee Name (requires finding the User ID first)
    if (employeeName) {
      const user = await User.findOne({
        username: { $regex: employeeName, $options: "i" },
      });
      if (user) {
        query.userId = user._id;
      } else {
        // If employee name searched but not found, return empty results
        return res.json([]);
      }
    } else {
      // Default: Show last 30 days if no date is specified
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      query.createdAt = { $gte: thirtyDaysAgo };
    }

    const remarks = await Remark.find(query)
      .populate("userId", "username") // Attaches the employee name to the result
      .sort({ createdAt: -1 });

    res.json(remarks);
  } catch (err) {
    console.error("Search Error:", err);
    res.status(500).json({ message: "Error fetching remarks" });
  }
});

// Admin Route: Fetch all registered users (Employees)
app.get("/admin/employees", isAdmin, async (req, res) => {
  const employees = await User.find({}, "username email");
  res.json(employees);
});

//  Admin Route: Fetch specific user's doctor list
app.get("/admin/employee-doctors/:userId", isAdmin, async (req, res) => {
  const list = await Doctor.find({ userId: req.params.userId });
  res.json(list);
});

// Admin Route: Admin deletes Doctor Entry
app.delete("/admin/delete-doctor/:id", isAdmin, async (req, res) => {
  await Doctor.findByIdAndDelete(req.params.id);
  res.json({ message: "Doctor deleted successfully" });
});

// Admin Route: Get all Inquiries
app.get("/admin/inquiries", isAdmin, async (req, res) => {
  try {
    const inquiries = await Message.find().sort({ createdAt: -1 });
    res.json(inquiries);
  } catch (err) {
    res.status(500).json({ message: "Error fetching inquiries" });
  }
});

// Admin Route: Admin deletes an Inquiry
app.delete("/admin/inquiries/:id", isAdmin, async (req, res) => {
  try {
    await Message.findByIdAndDelete(req.params.id);
    res.json({ message: "Inquiry deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to delete inquiry" });
  }
});

// Admin Route: Delete an Employee and their associated data
app.delete("/admin/delete-employee/:id", isAdmin, async (req, res) => {
  try {
    const userId = req.params.id;

    // 1. Delete the User
    await User.findByIdAndDelete(userId);

    // 2. Clean up associated data (Doctors and Remarks)
    await Doctor.deleteMany({ userId: userId });
    await Remark.deleteMany({ userId: userId });

    res.json({
      message: "Employee and all associated records deleted successfully",
    });
  } catch (err) {
    console.error("Error deleting employee:", err);
    res.status(500).json({ message: "Error deleting employee" });
  }
});

app.post(
  "/admin/add-product",
  isAdmin,
  upload.single("productImage"),
  async (req, res) => {
    try {
      // 1. Verify file exists
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided." });
      }
      const details = JSON.parse(req.body.details);
      console.log(details);
      const productId = details.name.toLowerCase().replace(/\s+/g, "-");

      // 2.BLOCK SUBMISSION IF ID EXISTS
      const existing = await Product.findOne({ id: productId });
      if (existing)
        return res
          .status(400)
          .json({ message: "This product already exists in the database." });

      // 3. Extract correct Cloudinary data
      const filename = req.file ? req.file.filename : "";
      const filepath = req.file ? req.file.path : "";

      console.log(filepath, "..", filename);
      const newProduct = new Product({
        ...details,
        id: productId,
        imgUrl: filepath, // Path from Cloudinary middleware
      });

      await newProduct.save();
      res.status(201).json({ message: "Product added successfully!" });
    } catch (err) {
      console.error("Upload Error:", err);
      res.status(500).json({ message: "Server error during upload." });
    }
  },
);

//running the app
app.listen(5000, () => console.log("Server running on port 5000"));
