import bcrypt from "bcryptjs";
import { User } from "../models/index.js";
import { emailOK, fail, safeUser, token } from "../utils/helpers.js";
export async function register(req, res) {
	const { name, email, password, confirmPassword } = req.body;
	if (
		!name?.trim() ||
		!emailOK(email) ||
		typeof password !== "string" ||
		password.length < 8 ||
		password !== confirmPassword
	)
		throw fail(
			400,
			"Enter a name, valid email and matching passwords (8+ characters)",
		);
	const u = await User.create({ name, email, password });
	res.status(201).json({ token: token(u), user: safeUser(u) });
}
export async function login(req, res) {
	const { email, password } = req.body;
	if (!emailOK(email) || typeof password !== "string")
		throw fail(400, "Invalid login details");
	const u = await User.findOne({ email: email.toLowerCase().trim() }).select(
		"+password",
	);
	if (!u?.password || !(await bcrypt.compare(password, u.password)))
		throw fail(401, "Invalid email or password");
	res.json({ token: token(u), user: safeUser(u) });
}
export async function profile(req, res) {
	const { name, email, phone, address } = req.body;
	if (!name?.trim() || !emailOK(email))
		throw fail(400, "Valid name and email required");
	if (
		(req.user.googleId || req.user.facebookId) &&
		email.toLowerCase() !== req.user.email
	)
		throw fail(400, "Social account email cannot be changed");
	Object.assign(req.user, {
		name,
		email,
		phone: phone || "",
		address: address || "",
	});
	await req.user.save();
	res.json({ user: safeUser(req.user) });
}
