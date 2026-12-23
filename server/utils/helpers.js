import jwt from "jsonwebtoken";
export const fail = (status, message) =>
	Object.assign(new Error(message), { status });
export const token = (user) =>
	jwt.sign({ sub: String(user._id) }, process.env.JWT_SECRET, {
		expiresIn: "7d",
	});
export const safeUser = (u) => ({
	id: u._id,
	name: u.name,
	email: u.email,
	phone: u.phone,
	address: u.address,
	role: u.role,
});
export const wrap = (fn) => (req, res, next) =>
	Promise.resolve(fn(req, res, next)).catch(next);
export function emailOK(s) {
	return typeof s === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}
