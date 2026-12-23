import passport from "passport";
import { Strategy as Facebook } from "passport-facebook";
import { Strategy as Google } from "passport-google-oauth20";
import { User } from "../models/index.js";

async function findUser(provider, profile) {
	const key = `${provider}Id`;
	const u = await User.findOne({ [key]: profile.id });
	if (u) return u;
	const email = profile.emails?.[0]?.value;
	if (!email) throw Error("Provider did not return an email"); // Never silently link an existing account by email.
	if (await User.findOne({ email: email.toLowerCase() }))
		throw Error("Email already registered; use your existing login");
	return User.create({
		name: profile.displayName || email,
		email,
		[key]: profile.id,
	});
}
export function setupPassport() {
	const base = process.env.SERVER_URL || "http://localhost:5000";
	if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
		passport.use(
			new Google(
				{
					clientID: process.env.GOOGLE_CLIENT_ID,
					clientSecret: process.env.GOOGLE_CLIENT_SECRET,
					callbackURL: `${base}/api/auth/google/callback`,
				},
				async (_a, _b, p, done) => {
					try {
						done(null, await findUser("google", p));
					} catch (e) {
						done(e);
					}
				},
			),
		);
	if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET)
		passport.use(
			new Facebook(
				{
					clientID: process.env.FACEBOOK_APP_ID,
					clientSecret: process.env.FACEBOOK_APP_SECRET,
					callbackURL: `${base}/api/auth/facebook/callback`,
					profileFields: ["id", "displayName", "emails"],
				},
				async (_a, _b, p, done) => {
					try {
						done(null, await findUser("facebook", p));
					} catch (e) {
						done(e);
					}
				},
			),
		);
}
export default passport;
