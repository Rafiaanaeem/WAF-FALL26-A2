import { Link, Route, Routes } from "react-router-dom";
import { Nav, Top } from "./components/Nav";
import { Guard } from "./components/UI";
import { Auth, CartPage, OAuth, Profile } from "./pages/Account";
import { Admin } from "./pages/Admin";
import { Catalog, Detail, Home } from "./pages/Shop";

function Info({ contact = false }) {
	return (
		<section className="panel space-y-3">
			<h1 className="text-2xl font-bold">
				{contact ? "Contact Us" : "About Shopora"}
			</h1>
			<p>
				{contact
					? "For order assistance, check your profile for order details. Shopora is a university demonstration project; no live support service is configured."
					: "Shopora is a university e-commerce project featuring a product catalog, shopping cart and order management."}
			</p>
			<Link className="link" to="/">
				Back to home
			</Link>
		</section>
	);
}
export default function App() {
	return (
		<>
			<Nav />
			<main className="max-w-7xl mx-auto px-4 py-6 min-h-screen">
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/products" element={<Catalog />} />
					<Route path="/product/:id" element={<Detail />} />
					<Route path="/login" element={<Auth />} />
					<Route path="/signup" element={<Auth signup />} />
					<Route path="/oauth" element={<OAuth />} />
					<Route
						path="/profile"
						element={
							<Guard>
								<Profile />
							</Guard>
						}
					/>
					<Route
						path="/cart"
						element={
							<Guard>
								<CartPage />
							</Guard>
						}
					/>
					<Route
						path="/admin"
						element={
							<Guard admin>
								<Admin />
							</Guard>
						}
					/>
					<Route path="/about" element={<Info />} />
					<Route path="/contact" element={<Info contact />} />
					<Route
						path="*"
						element={
							<p>
								Page not found. <Link to="/">Home</Link>
							</p>
						}
					/>
				</Routes>
			</main>
			<Top />
		</>
	);
}
