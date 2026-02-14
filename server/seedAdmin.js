import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "./models/User.js";

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URl);
    console.log("Connected to MongoDB");

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: "admin@carmarket.com" });

    if (existingAdmin) {
      // Update existing user to admin role
      existingAdmin.role = "admin";
      await existingAdmin.save();
      console.log("Admin already exists - role updated!");
      console.log("Email: admin@carmarket.com");
      console.log("Password: Admin@123");
    } else {
      // Create super admin
      const admin = await User.create({
        name: "Super Admin",
        email: "admin@carmarket.com",
        password: "Admin@123",
        role: "admin",
      });

      console.log("Super Admin created successfully!");
      console.log("================================");
      console.log("Email: admin@carmarket.com");
      console.log("Password: Admin@123");
      console.log("================================");
    }

    process.exit(0);
  } catch (error) {
    console.error("Error creating admin:", error.message);
    process.exit(1);
  }
};

createAdmin();
