import { useEffect, useState } from "react";
import {
	Link,
	useNavigate,
	useParams,
	useSearchParams,
} from "react-router-dom";
import { money, Notice, Products, Rating } from "../components/UI";
import { useStore } from "../context/Store";
import { api, message } from "../services/api";
export function Home() {
	const [data, setData] = useState(null),
		[err, setErr] = useState(""),
		[slide, setSlide] = useState(0);
	useEffect(() => {
		Promise.all([api.get("/categories"), api.get("/ads"), api.get("/products")])
			.then((r) => setData(r.map((x) => x.data)))
			.catch((e) => setErr(message(e)));
	}, []);
	useEffect(() => {
		if (!data?.[1]?.length) return;
		const t = setInterval(
			() => setSlide((i) => (i + 1) % data[1].length),
			5000,
		);
		return () => clearInterval(t);
	}, [data]);
	if (err) return <Notice error>{err}</Notice>;
	if (!data) return <p>Loading Shopora...</p>;
	const [cats, ads, products] = data;
	const ad = ads[slide];
	return (
		<div className="space-y-6">
			{ad && (
				<div className="relative overflow-hidden rounded-2xl bg-orange-100">
					<Link
						to={ad.category ? `/products?category=${ad.category}` : "/products"}
					>
						<img
							src={ad.image}
							alt={ad.title}
							className="w-full h-52 md:h-80 object-cover"
						/>
						<div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/75 p-6 text-white text-2xl font-bold">
							{ad.title}
						</div>
					</Link>
					<div className="absolute bottom-3 right-4 flex gap-2">
						{ads.map((a, i) => (
							<button
								key={a._id}
								aria-label={`Slide ${i + 1}`}
								onClick={() => setSlide(i)}
								className={
									"h-3 w-3 rounded-full " +
									(i === slide ? "bg-brand" : "bg-white")
								}
							/>
						))}
					</div>
				</div>
			)}
			<section className="panel">
				<h2 className="text-xl font-bold mb-4">Categories</h2>
				<div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-10 gap-3">
					{cats.map((c) => (
						<Link
							key={c._id}
							to={`/products?category=${c._id}`}
							className="text-center text-sm font-medium"
						>
							<img
								src={c.image}
								alt=""
								className="h-16 w-full rounded-lg object-cover mb-1"
							/>
							{c.name}
						</Link>
					))}
				</div>
			</section>
			<section>
				<h2 className="text-xl font-bold mb-3">Explore products</h2>
				<Products items={products.slice(0, 10)} />
			</section>
			<section>
				<h2 className="text-xl font-bold mb-3">Recommended for you</h2>
				<Products items={[...products].reverse()} />
			</section>
		</div>
	);
}
export function Catalog() {
	const [params] = useSearchParams(),
		[items, setItems] = useState(null),
		[err, setErr] = useState("");
	useEffect(() => {
		setItems(null);
		setErr("");
		api
			.get("/products", { params: Object.fromEntries(params) })
			.then((r) => setItems(r.data))
			.catch((e) => setErr(message(e)));
	}, [params]);
	return (
		<>
			<h1 className="text-2xl font-bold mb-4">Products</h1>
			{err ? (
				<Notice error>{err}</Notice>
			) : items ? (
				<Products items={items} />
			) : (
				<p>Loading...</p>
			)}
		</>
	);
}
export function Detail() {
	const { id } = useParams(),
		{ user, refreshCart } = useStore(),
		nav = useNavigate(),
		[p, setP] = useState(null),
		[qty, setQty] = useState(1),
		[err, setErr] = useState(""),
		[ok, setOk] = useState(false);
	useEffect(() => {
		api
			.get(`/products/${id}`)
			.then((r) => setP(r.data))
			.catch((e) => setErr(message(e)));
	}, [id]);
	async function add() {
		if (!user) return nav("/login");
		try {
			await api.post("/cart/items", { productId: id, quantity: qty });
			await refreshCart();
			setOk(true);
			setErr("");
		} catch (e) {
			setErr(message(e));
		}
	}
	if (!p) return err ? <Notice error>{err}</Notice> : <p>Loading...</p>;
	return (
		<div className="panel grid md:grid-cols-2 gap-8">
			<img
				src={p.image}
				alt={p.title}
				className="w-full max-h-96 object-contain rounded-xl"
			/>
			<div className="space-y-4">
				<h1 className="text-3xl font-bold">{p.title}</h1>
				<Rating value={p.rating} count={p.numReviews} />
				<p className="text-2xl text-brand font-bold">{money(p.price)}</p>
				<p>{p.description}</p>
				<p>{p.stock} in stock</p>
				<label className="field">
					Quantity
					<input
						type="number"
						min="1"
						max={p.stock}
						value={qty}
						onChange={(e) => setQty(Number(e.target.value))}
					/>
				</label>
				<button
					className="btn"
					disabled={!Number.isInteger(qty) || qty < 1 || qty > p.stock}
					onClick={add}
				>
					Add to cart
				</button>
				{ok && (
					<Notice>
						Added to cart.{" "}
						<Link className="link" to="/cart">
							View cart
						</Link>
					</Notice>
				)}
				{err && <Notice error>{err}</Notice>}
			</div>
		</div>
	);
}
