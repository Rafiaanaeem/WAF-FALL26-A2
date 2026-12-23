import { Star } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { useStore } from "../context/Store";
export const money = (n) => `Rs. ${Number(n || 0).toLocaleString("en-PK")}`;
export function Notice({ error, children }) {
	return (
		<div
			className={
				"rounded-lg p-3 my-3 " +
				(error ? "bg-red-50 text-red-700" : "bg-orange-50 text-orange-800")
			}
		>
			{children}
		</div>
	);
}
export function Guard({ children, admin = false }) {
	const { user, ready } = useStore();
	if (!ready) return <p>Loading...</p>;
	if (!user) return <Navigate to="/login" replace />;
	if (admin && user.role !== "admin") return <Navigate to="/" replace />;
	return children;
}
export function Rating({ value, count }) {
	return (
		<span className="inline-flex items-center gap-1 text-sm text-slate-600">
			<Star size={15} className="fill-amber-400 text-amber-400" />
			{Number(value).toFixed(1)} {count !== undefined && `(${count})`}
		</span>
	);
}
export function ProductCard({ p }) {
	return (
		<Link
			to={`/product/${p._id}`}
			className="group overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow"
		>
			<img
				src={p.image}
				alt={p.title}
				className="h-44 w-full object-cover"
				loading="lazy"
			/>
			<div className="p-3">
				<h3 className="font-semibold group-hover:text-orange-600">{p.title}</h3>
				<p className="text-brand font-bold mt-1">{money(p.price)}</p>
				<Rating value={p.rating} count={p.numReviews} />
			</div>
		</Link>
	);
}
export function Products({ items }) {
	return items.length ? (
		<div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
			{items.map((p) => (
				<ProductCard key={p._id} p={p} />
			))}
		</div>
	) : (
		<Notice>No products found.</Notice>
	);
}
