import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { Advertisement, Category, Product } from "../models/index.js";

const data = [
	["Electronics", "Wireless Headphones", "Smart Watch"],
	["Fashion", "Cotton Shirt", "Casual Sneakers"],
	["Home", "Desk Lamp", "Storage Basket"],
	["Beauty", "Skin Care Set", "Hair Dryer"],
	["Sports", "Yoga Mat", "Water Bottle"],
	["Books", "Notebook", "Reading Journal"],
	["Accessories", "Canvas Backpack", "Sunglasses"],
	["Computers", "USB Keyboard", "Wireless Mouse"],
	["Kitchen", "Coffee Mug", "Lunch Box"],
	["Mobile", "Phone Case", "Charging Cable"],
];
const image = (id) =>
	`https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;
const pics = [
	"photo-1505740420928-5e560c06d30e",
	"photo-1523275335684-37898b6baf30",
	"photo-1521572163474-6864f9cf17ab",
	"photo-1542291026-7eec264c27ff",
	"photo-1507473885765-e6ed057f782c",
	"photo-1600210492486-724fe5c67fb0",
	"photo-1556228578-0d85b1a4d571",
	"photo-1522338242992-e1a54906a8da",
	"photo-1601925260368-ae2f83cf8b7f",
	"photo-1602143407151-7111542de6e8",
	"photo-1531346680769-a1d79b57de5c",
	"photo-1517842645767-c639042777db",
	"photo-1553062407-98eeb64c6a62",
	"photo-1511499767150-a48a237f0083",
	"photo-1587829741301-dc798b83add3",
	"photo-1527814050087-3793815479db",
	"photo-1514228742587-6b1558fcca3d",
	"photo-1544787219-7f47ccb76574",
	"photo-1601593346740-6b0e8a15e4e2",
	"photo-1609091839311-d5365f9ff1c5",
];
try {
	await connectDB();
	for (let i = 0; i < data.length; i++) {
		const [name, ...titles] = data[i];
		const c = await Category.findOneAndUpdate(
			{ name },
			{ name, image: image(pics[i * 2]) },
			{ upsert: true, new: true, runValidators: true },
		);
		await Advertisement.updateOne(
			{ title: `Explore ${name}` },
			{
				$set: {
					title: `Explore ${name}`,
					image: image(pics[i * 2]),
					category: c.id,
					active: true,
				},
			},
			{ upsert: true },
		);
		for (let j = 0; j < 2; j++) {
			const title = titles[j];
			await Product.updateOne(
				{ title },
				{
					$set: {
						title,
						description: `Discover our ${title.toLowerCase()} from the ${name} collection.`,
						price: 799 + i * 350 + j * 500,
						image: image(pics[i * 2 + j]),
						category: c.id,
						stock: 15 + i * 2,
						rating: 3.8 + (i % 4) * 0.3,
						numReviews: 12 + i * 7,
					},
				},
				{ upsert: true, runValidators: true },
			);
		}
	}
	console.log("Seeded 10 categories, 10 ads, 20 products");
} finally {
	await mongoose.disconnect();
}
