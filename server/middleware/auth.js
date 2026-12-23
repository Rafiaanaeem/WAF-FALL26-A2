import jwt from "jsonwebtoken";
import { User } from "../models/index.js";
import { fail, wrap } from "../utils/helpers.js";
export const auth = wrap(async (req, _res, next) => {
	const t = req.headers.authorization?.split(" ")[1];
	if (!t) throw fail(401, "Login required");
	let p;
	try {
		p = jwt.verify(t, process.env.JWT_SECRET);
	} catch {
		throw fail(401, "Invalid or expired token");
	}
	req.user = await User.findById(p.sub);
	if (!req.user) throw fail(401, "User not found");
	next();
});
export function admin(req, _res, next) {
	if (req.user?.role !== "admin")
		return next(fail(403, "Admin access required"));
	next();
}
export function errors(err, _req, res, _next) {
	const status =
		err.status ||
		(err.code === 11000
			? 409
			: err.name === "ValidationError" || err.name === "CastError"
				? 400
				: 500);
	res
		.status(status)
		.json({ message: status === 500 ? "Internal server error" : err.message });
	if (status === 500) console.error(err);
}
