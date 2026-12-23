import { ArrowUp, Menu, Search, ShoppingBag, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../context/Store";
export function Nav() {
	const { user, cart, logout } = useStore(),
		[q, setQ] = useState(""),
		[open, setOpen] = useState(false),
		nav = useNavigate();
	return (
		<header className="sticky top-0 z-20 bg-white shadow-sm">
			<div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center gap-3">
				<Link
					to="/"
					className="flex items-center gap-2 text-2xl font-black text-brand"
				>
					<ShoppingBag />
					Shopora
				</Link>
				<form
					className="order-3 md:order-none flex flex-1 min-w-full md:min-w-48"
					onSubmit={(e) => {
						e.preventDefault();
						nav(`/products?search=${encodeURIComponent(q)}`);
						setOpen(false);
					}}
				>
					<input
						className="flex-1 min-w-0 rounded-r-none"
						placeholder="Search products..."
						value={q}
						onChange={(e) => setQ(e.target.value)}
					/>
					<button className="btn rounded-l-none" aria-label="Search">
						<Search size={19} />
					</button>
				</form>
				<button
					className="md:hidden"
					onClick={() => setOpen(!open)}
					aria-label="Menu"
				>
					<Menu />
				</button>
				<nav
					className={
						(open ? "flex" : "hidden") +
						" md:flex items-center gap-4 text-sm flex-wrap"
					}
				>
					<Link to="/about">About</Link>
					<Link to="/contact">Contact</Link>
					{user ? (
						<>
							<Link to="/profile">Profile</Link>
							{user.role === "admin" && <Link to="/admin">Admin</Link>}
							<button onClick={logout}>Logout</button>
						</>
					) : (
						<>
							<Link to="/login">Login</Link>
							<Link to="/signup">Signup</Link>
						</>
					)}
					<Link
						to="/cart"
						className="flex items-center gap-1 text-brand font-bold"
					>
						<ShoppingCart size={20} />
						{cart.reduce((a, i) => a + i.quantity, 0)}
					</Link>
				</nav>
			</div>
		</header>
	);
}
export function Top() {
	return (
		<button
			className="fixed bottom-5 right-5 btn rounded-full shadow-lg"
			aria-label="Scroll to top"
			onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
		>
			<ArrowUp />
		</button>
	);
}
