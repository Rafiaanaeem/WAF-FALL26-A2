import "dotenv/config";
import cors from "cors";
import express from "express";
import session from "express-session";
import { connectDB } from "./config/db.js";
import passport, { setupPassport } from "./config/passport.js";
import { errors } from "./middleware/auth.js";
import api from "./routes/api.js";

if (
	!process.env.MONGO_URI ||
	!process.env.JWT_SECRET ||
	process.env.JWT_SECRET.length < 32 ||
	!process.env.CLIENT_URL
)
	throw Error(
		"Set MONGO_URI, CLIENT_URL and JWT_SECRET (32+ characters) in .env",
	);

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: "100kb" }));
app.use(
	session({
		secret: process.env.JWT_SECRET,
		resave: false,
		saveUninitialized: false,
		cookie: {
			httpOnly: true,
			sameSite: "lax",
			secure: process.env.SERVER_URL?.startsWith("https://") || false,
		},
	}),
);

setupPassport();

app.use(passport.initialize());
app.use("/api", api);
app.use((_q, s) => s.status(404).json({ message: "Not found" }));
app.use(errors);

await connectDB();

app.listen(process.env.PORT || 5000, () =>
	console.log("Shopora API listening"),
);
