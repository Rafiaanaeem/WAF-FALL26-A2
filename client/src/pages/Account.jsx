import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { money, Notice } from "../components/UI";
import { useStore } from "../context/Store";
import { api, message } from "../services/api";
export function Auth({ signup = false }) {
	const { login } = useStore(),
		nav = useNavigate(),
		loc = useLocation(),
		[f, set] = useState({
			name: "",
			email: "",
			password: "",
			confirmPassword: "",
		}),
		[err, E] = useState(
			loc.search ? "Social login failed. Check provider configuration." : "",
		);
	async function submit(e) {
		e.preventDefault();
		try {
			const { data } = await api.post(
				`/auth/${signup ? "register" : "login"}`,
				f,
			);
			await login(data);
			nav("/");
		} catch (e) {
			E(message(e));
		}
	}
	return (
		<div className="panel max-w-md mx-auto">
			<h1 className="text-2xl font-bold mb-4">
				{signup ? "Create account" : "Login"}
			</h1>
			<form className="space-y-3" onSubmit={submit}>
				{(signup
					? ["name", "email", "password", "confirmPassword"]
					: ["email", "password"]
				).map((k) => (
					<label className="field" key={k}>
						{k}
						<input
							required
							type={
								k.toLowerCase().includes("password")
									? "password"
									: k === "email"
										? "email"
										: "text"
							}
							minLength={k.toLowerCase().includes("password") ? 8 : undefined}
							value={f[k]}
							onChange={(e) => set({ ...f, [k]: e.target.value })}
						/>
					</label>
				))}
				<button className="btn w-full">{signup ? "Sign up" : "Login"}</button>
			</form>
			{err && <Notice error>{err}</Notice>}
			<div className="flex gap-2 mt-4">
				<a className="btn flex-1" href="/api/auth/google">
					Google
				</a>
				<a className="btn flex-1" href="/api/auth/facebook">
					Facebook
				</a>
			</div>
			<p className="mt-4">
				<Link className="link" to={signup ? "/login" : "/signup"}>
					{signup ? "Already registered? Login" : "Create an account"}
				</Link>
			</p>
		</div>
	);
}
export function OAuth() {
	const { login } = useStore(),
		nav = useNavigate(),
		[err, E] = useState("");
	// biome-ignore lint/correctness/useExhaustiveDependencies: run once on mount; login is recreated every render
	useEffect(() => {
		const token = new URLSearchParams(location.hash.slice(1)).get("token");
		history.replaceState(null, "", "/oauth");
		if (!token) {
			E("Missing login token");
			return;
		}
		localStorage.setItem("shopora_token", token);
		(async () => {
			try {
				const { data } = await api.get("/auth/me");
				await login({ token, user: data.user });
				nav("/");
			} catch (e) {
				localStorage.removeItem("shopora_token");
				E(message(e));
			}
		})();
	}, []);
	return <Notice error={!!err}>{err || "Signing in..."}</Notice>;
}
export function Profile() {
	const { user, setUser } = useStore(),
		[f, set] = useState({ ...user }),
		[orders, O] = useState([]),
		[err, E] = useState(""),
		[ok, S] = useState("");
	useEffect(() => {
		api
			.get("/orders/my")
			.then((r) => O(r.data))
			.catch((e) => E(message(e)));
	}, []);
	async function save(e) {
		e.preventDefault();
		try {
			const { data } = await api.put("/auth/profile", f);
			setUser(data.user);
			S("Profile updated");
			E("");
		} catch (e) {
			E(message(e));
		}
	}
	return (
		<div className="space-y-5">
			<form className="panel space-y-3" onSubmit={save}>
				<h1 className="text-2xl font-bold">My profile</h1>
				{["name", "email", "phone", "address"].map((k) => (
					<label className="field" key={k}>
						{k}
						<input
							required={k === "name" || k === "email"}
							type={k === "email" ? "email" : "text"}
							value={f[k] || ""}
							onChange={(e) => set({ ...f, [k]: e.target.value })}
						/>
					</label>
				))}
				<button className="btn">Save profile</button>
				{err && <Notice error>{err}</Notice>}
				{ok && <Notice>{ok}</Notice>}
			</form>
			<section className="panel">
				<h2 className="text-xl font-bold">Order history</h2>
				{orders.length ? (
					orders.map((o) => (
						<div className="border-b py-3" key={o._id}>
							<b>{o.status}</b> · {money(o.total)} ·{" "}
							{new Date(o.createdAt).toLocaleDateString()}
							<p>
								{o.items.map((i) => `${i.title} × ${i.quantity}`).join(", ")}
							</p>
						</div>
					))
				) : (
					<p>No orders yet.</p>
				)}
			</section>
		</div>
	);
}
export function CartPage() {
	const { cart, setCart, refreshCart, user } = useStore(),
		[err, E] = useState(""),
		[done, D] = useState(false),
		[address, A] = useState(user.address || ""),
		[phone, P] = useState(user.phone || ""),
		[busy, B] = useState(false);
	const total = cart.reduce((s, i) => s + i.product.price * i.quantity, 0);
	async function change(id, quantity) {
		try {
			const { data } =
				quantity === 0
					? await api.delete(`/cart/items/${id}`)
					: await api.put("/cart/items", { productId: id, quantity });
			setCart(data.items.filter((i) => i.product));
			E("");
		} catch (e) {
			E(message(e));
		}
	}
	async function checkout(e) {
		e.preventDefault();
		B(true);
		try {
			await api.post("/orders", { address, phone });
			await refreshCart();
			D(true);
			E("");
		} catch (e) {
			E(message(e));
		} finally {
			B(false);
		}
	}
	return (
		<div className="panel space-y-4">
			<h1 className="text-2xl font-bold">Shopping cart</h1>
			{err && <Notice error>{err}</Notice>}
			{done && (
				<Notice>
					Order placed successfully.{" "}
					<Link className="link" to="/profile">
						View orders
					</Link>
				</Notice>
			)}
			{!cart.length ? (
				<Notice>
					Your cart is empty.{" "}
					<Link className="link" to="/products">
						Browse products
					</Link>
				</Notice>
			) : (
				<>
					{cart.map((i) => (
						<div
							key={i.product._id}
							className="flex flex-wrap items-center gap-3 border-b pb-3"
						>
							<img
								src={i.product.image}
								alt=""
								className="w-20 h-20 object-cover rounded"
							/>
							<div className="flex-1">
								<Link to={`/product/${i.product._id}`} className="font-bold">
									{i.product.title}
								</Link>
								<p>{money(i.product.price)}</p>
							</div>
							<button onClick={() => change(i.product._id, i.quantity - 1)}>
								−
							</button>
							{i.quantity}
							<button onClick={() => change(i.product._id, i.quantity + 1)}>
								+
							</button>
							<button className="link" onClick={() => change(i.product._id, 0)}>
								Remove
							</button>
						</div>
					))}
					<p className="text-xl font-bold">Total: {money(total)}</p>
					<form className="space-y-3" onSubmit={checkout}>
						<label className="field">
							Delivery address
							<input
								required
								value={address}
								onChange={(e) => A(e.target.value)}
							/>
						</label>
						<label className="field">
							Phone
							<input
								required
								value={phone}
								onChange={(e) => P(e.target.value)}
							/>
						</label>
						<button disabled={busy} className="btn">
							Place order (cash on delivery)
						</button>
					</form>
				</>
			)}
		</div>
	);
}
