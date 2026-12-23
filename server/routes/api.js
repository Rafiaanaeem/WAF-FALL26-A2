import { Router } from "express";
import passport from "../config/passport.js";
import * as a from "../controllers/auth.js";
import { admin, auth } from "../middleware/auth.js";
import {
	Advertisement,
	Cart,
	Category,
	Order,
	Product,
} from "../models/index.js";
import { fail, safeUser, token, wrap } from "../utils/helpers.js";

const r = Router();
r.post("/auth/register", wrap(a.register));
r.post("/auth/login", wrap(a.login));
r.get("/auth/me", auth, (q, s) => s.json({ user: safeUser(q.user) }));
r.put("/auth/profile", auth, wrap(a.profile));
for (const provider of ["google", "facebook"]) {
	const enabled = () =>
		provider === "google"
			? process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
			: process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET;
	const guard = (_q, _s, n) =>
		enabled() ? n() : n(fail(503, "OAuth provider not configured"));
	r.get(`/auth/${provider}`, guard, (q, s, n) =>
		passport.authenticate(provider, {
			scope: provider === "google" ? ["profile", "email"] : ["email"],
			session: false,
			state: true,
		})(q, s, n),
	);
	r.get(`/auth/${provider}/callback`, guard, (q, s, n) =>
		passport.authenticate(
			provider,
			{
				session: false,
				failureRedirect: `${process.env.CLIENT_URL}/login?error=oauth`,
			},
			(err, u) => {
				if (err || !u)
					return s.redirect(`${process.env.CLIENT_URL}/login?error=oauth`);
				const fragment = new URLSearchParams({ token: token(u) });
				s.redirect(`${process.env.CLIENT_URL}/oauth#${fragment}`);
			},
		)(q, s, n),
	);
}
for (const [path, M, fields] of [
	[
		"products",
		Product,
		[
			"title",
			"description",
			"price",
			"image",
			"category",
			"stock",
			"rating",
			"numReviews",
		],
	],
	["categories", Category, ["name", "image"]],
	["ads", Advertisement, ["title", "image", "category", "active"]],
]) {
	const pick = (b) =>
		Object.fromEntries(
			fields
				.filter((k) => b[k] !== undefined)
				.map((k) => [k, b[k] === "" && k === "category" ? null : b[k]]),
		);
	r.get(
		`/${path}`,
		wrap(async (q, s) => {
			const filter = {};
			if (path === "products") {
				if (q.query.search) {
					const term = String(q.query.search)
						.slice(0, 100)
						.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
					filter.title = { $regex: term, $options: "i" };
				}
				if (q.query.category) filter.category = q.query.category;
			}
			if (path === "ads" && !q.query.all) filter.active = true;
			if (q.query.all) {
				await new Promise((resolve, reject) =>
					auth(q, s, (e) => (e ? reject(e) : resolve())),
				);
				if (q.user.role !== "admin") throw fail(403, "Admin required");
			}
			let query = M.find(filter).sort({ createdAt: -1 });
			if (path === "products") query = query.populate("category");
			s.json(await query);
		}),
	);
	r.post(
		`/${path}`,
		auth,
		admin,
		wrap(async (q, s) => {
			s.status(201).json(await M.create(pick(q.body)));
		}),
	);
	r.put(
		`/${path}/:id`,
		auth,
		admin,
		wrap(async (q, s) => {
			const obj = await M.findByIdAndUpdate(q.params.id, pick(q.body), {
				new: true,
				runValidators: true,
			});
			if (!obj) throw fail(404, "Not found");
			s.json(obj);
		}),
	);
	r.delete(
		`/${path}/:id`,
		auth,
		admin,
		wrap(async (q, s) => {
			if (
				path === "categories" &&
				(await Product.exists({ category: q.params.id }))
			)
				throw fail(409, "Category contains products");
			if (!(await M.findByIdAndDelete(q.params.id)))
				throw fail(404, "Not found");
			s.json({ message: "Deleted" });
		}),
	);
}
r.get(
	"/products/:id",
	wrap(async (q, s) => {
		const p = await Product.findById(q.params.id).populate("category");
		if (!p) throw fail(404, "Product not found");
		s.json(p);
	}),
);
async function cartFor(id) {
	return (
		(await Cart.findOne({ user: id })) ||
		(await Cart.create({ user: id, items: [] }))
	);
}
async function cartView(id) {
	return Cart.findOne({ user: id }).populate("items.product");
}
r.get(
	"/cart",
	auth,
	wrap(async (q, s) => {
		await cartFor(q.user.id);
		s.json(await cartView(q.user.id));
	}),
);
for (const method of ["post", "put"])
	r[method](
		"/cart/items",
		auth,
		wrap(async (q, s) => {
			const { productId, quantity } = q.body;
			if (!Number.isInteger(quantity) || quantity < 1)
				throw fail(400, "Invalid quantity");
			const p = await Product.findById(productId);
			if (!p) throw fail(404, "Product not found");
			const c = await cartFor(q.user.id),
				item = c.items.find((i) => String(i.product) === String(productId));
			if (method === "put" && !item) throw fail(404, "Item not in cart");
			const qty =
				method === "post" ? (item?.quantity || 0) + quantity : quantity;
			if (qty > p.stock) throw fail(409, "Insufficient stock");
			if (item) item.quantity = qty;
			else c.items.push({ product: productId, quantity: qty });
			await c.save();
			s.json(await cartView(q.user.id));
		}),
	);
r.delete(
	"/cart/items/:productId",
	auth,
	wrap(async (q, s) => {
		const c = await cartFor(q.user.id);
		c.items = c.items.filter((i) => String(i.product) !== q.params.productId);
		await c.save();
		s.json(await cartView(q.user.id));
	}),
);
r.post(
	"/orders",
	auth,
	wrap(async (q, s) => {
		const { address, phone } = q.body;
		if (
			typeof address !== "string" ||
			!address.trim() ||
			typeof phone !== "string" ||
			!phone.trim()
		)
			throw fail(400, "Address and phone required");
		const session = await Order.startSession();
		let order;
		try {
			await session.withTransaction(async () => {
				const c = await Cart.findOne({ user: q.user.id }).session(session);
				if (!c?.items.length) throw fail(400, "Cart is empty");
				let items = [],
					total = 0;
				for (const i of c.items) {
					const p = await Product.findOneAndUpdate(
						{ _id: i.product, stock: { $gte: i.quantity } },
						{ $inc: { stock: -i.quantity } },
						{ new: true, session },
					);
					if (!p) throw fail(409, "Product unavailable or insufficient stock");
					items.push({
						product: p.id,
						title: p.title,
						image: p.image,
						price: p.price,
						quantity: i.quantity,
					});
					total += p.price * i.quantity;
				}
				[order] = await Order.create(
					[
						{
							user: q.user.id,
							items,
							total: Math.round(total * 100) / 100,
							address,
							phone,
						},
					],
					{ session },
				);
				c.items = [];
				await c.save({ session });
			});
		} finally {
			await session.endSession();
		}
		s.status(201).json(order);
	}),
);
r.get(
	"/orders/my",
	auth,
	wrap(async (q, s) =>
		s.json(await Order.find({ user: q.user.id }).sort({ createdAt: -1 })),
	),
);
r.get(
	"/orders",
	auth,
	admin,
	wrap(async (_q, s) =>
		s.json(
			await Order.find().populate("user", "name email").sort({ createdAt: -1 }),
		),
	),
);
r.put(
	"/orders/:id/status",
	auth,
	admin,
	wrap(async (q, s) => {
		const o = await Order.findByIdAndUpdate(
			q.params.id,
			{ status: q.body.status },
			{ new: true, runValidators: true },
		);
		if (!o) throw fail(404, "Order not found");
		s.json(o);
	}),
);
export default r;
