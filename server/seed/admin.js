import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { User } from "../models/index.js";

try {
	const {
		ADMIN_EMAIL: email,
		ADMIN_PASSWORD: password,
		ADMIN_NAME: name,
	} = process.env;
	if (!email || !password || password.length < 12)
		throw Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters)");
	await connectDB();
	if (await User.exists({ email: email.toLowerCase() }))
		throw Error("Account already exists; no changes made");
	await User.create({
		name: name || "Shopora Admin",
		email,
		password,
		role: "admin",
	});
	console.log("Admin created");
} finally {
	await mongoose.disconnect();
}
