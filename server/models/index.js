import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const { Schema, model } = mongoose;
const ref = (name) => ({
	type: Schema.Types.ObjectId,
	ref: name,
	required: true,
});
const opts = { timestamps: true };
const user = new Schema(
	{
		name: { type: String, required: true, trim: true },
		email: {
			type: String,
			required: true,
			unique: true,
			lowercase: true,
			trim: true,
		},
		password: { type: String, select: false },
		phone: { type: String, default: "" },
		address: { type: String, default: "" },
		role: { type: String, enum: ["customer", "admin"], default: "customer" },
		googleId: String,
		facebookId: String,
	},
	opts,
);
user.pre("save", async function () {
	if (this.isModified("password") && this.password)
		this.password = await bcrypt.hash(this.password, 12);
});
export const User = model("User", user);
export const Category = model(
	"Category",
	new Schema(
		{
			name: { type: String, required: true, unique: true, trim: true },
			image: { type: String, default: "" },
		},
		opts,
	),
);
export const Product = model(
	"Product",
	new Schema(
		{
			title: { type: String, required: true, trim: true },
			description: { type: String, required: true },
			price: { type: Number, required: true, min: 0 },
			image: { type: String, required: true },
			category: ref("Category"),
			stock: {
				type: Number,
				required: true,
				min: 0,
				validate: Number.isInteger,
			},
			rating: { type: Number, min: 0, max: 5, default: 0 },
			numReviews: { type: Number, min: 0, default: 0 },
		},
		opts,
	),
);
export const Advertisement = model(
	"Advertisement",
	new Schema(
		{
			title: { type: String, required: true },
			image: { type: String, required: true },
			category: { type: Schema.Types.ObjectId, ref: "Category" },
			active: { type: Boolean, default: true },
		},
		opts,
	),
);
export const Cart = model(
	"Cart",
	new Schema(
		{
			user: { ...ref("User"), unique: true },
			items: [
				{
					product: ref("Product"),
					quantity: {
						type: Number,
						min: 1,
						required: true,
						validate: Number.isInteger,
					},
				},
			],
		},
		opts,
	),
);
export const Order = model(
	"Order",
	new Schema(
		{
			user: ref("User"),
			items: [
				{
					product: ref("Product"),
					title: String,
					image: String,
					price: Number,
					quantity: Number,
				},
			],
			total: { type: Number, required: true },
			address: { type: String, required: true },
			phone: { type: String, required: true },
			status: {
				type: String,
				enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
				default: "Pending",
			},
		},
		opts,
	),
);
