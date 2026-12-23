import { useEffect, useRef, useState } from "react";
import { money, Notice } from "../components/UI";
import { api, message } from "../services/api";

const fields = {
	products: [
		"title",
		"description",
		"price",
		"image",
		"category",
		"stock",
		"rating",
		"numReviews",
	],
	categories: ["name", "image"],
	ads: ["title", "image", "category", "active"],
};
const numeric = ["price", "stock", "rating", "numReviews"];
const statuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
export function Admin() {
	const [tab, T] = useState("products"),
		[rows, R] = useState([]),
		[cats, C] = useState([]),
		[form, F] = useState({}),
		[id, I] = useState(""),
		[err, E] = useState(""),
		[busy, B] = useState(false),
		current = useRef(tab);
	async function load() {
		const t = tab;
		try {
			const [r, c] = await Promise.all([
				api.get(`/${t}`, { params: { all: true } }),
				api.get("/categories"),
			]);
			// Ignore a response for a tab the user has already left.
			if (current.current !== t) return;
			R(r.data);
			C(c.data);
			E("");
		} catch (e) {
			E(message(e));
		}
	}
	// biome-ignore lint/correctness/useExhaustiveDependencies: reload when tab changes; load is recreated every render
	useEffect(() => {
		current.current = tab;
		load();
	}, [tab]);
	// Reset tab-specific state in the same update as the tab change, so the
	// new tab never renders with the previous tab's rows.
	function selectTab(t) {
		if (t === tab) return;
		R([]);
		F({});
		I("");
		E("");
		T(t);
	}
	async function save(e) {
		e.preventDefault();
		B(true);
		try {
			const body = { ...form };
			for (const k of numeric)
				if (body[k] !== undefined) body[k] = Number(body[k]);
			if (tab === "ads") body.active = body.active !== false;
			if (id) await api.put(`/${tab}/${id}`, body);
			else await api.post(`/${tab}`, body);
			F({});
			I("");
			await load();
		} catch (e) {
			E(message(e));
		} finally {
			B(false);
		}
	}
	async function del(row) {
		if (!window.confirm("Delete this record?")) return;
		try {
			await api.delete(`/${tab}/${row._id}`);
			await load();
		} catch (e) {
			E(message(e));
		}
	}
	async function status(row, value) {
		try {
			await api.put(`/orders/${row._id}/status`, { status: value });
			await load();
		} catch (e) {
			E(message(e));
		}
	}
	function edit(row) {
		I(row._id);
		const f = {};
		for (const k of fields[tab])
			f[k] = k === "category" ? row[k]?._id || row[k] || "" : row[k];
		F(f);
		window.scrollTo({ top: 0, behavior: "smooth" });
	}
	return (
		<div className="space-y-4">
			<h1 className="text-3xl font-bold">Admin dashboard</h1>
			<div className="flex gap-2 flex-wrap">
				{["products", "categories", "ads", "orders"].map((t) => (
					<button
						key={t}
						className={t === tab ? "btn" : "panel capitalize"}
						onClick={() => selectTab(t)}
					>
						{t}
					</button>
				))}
			</div>
			{err && <Notice error>{err}</Notice>}
			{tab !== "orders" && (
				<form className="panel space-y-3" onSubmit={save}>
					<h2 className="text-xl font-bold">
						{id ? "Edit" : "Create"} {tab}
					</h2>
					<div className="grid md:grid-cols-2 gap-3">
						{fields[tab].map((k) => (
							<label key={k} className="field">
								{k}
								{k === "category" ? (
									<select
										required={tab === "products"}
										value={form[k] || ""}
										onChange={(e) => F({ ...form, [k]: e.target.value })}
									>
										<option value="">Select category</option>
										{cats.map((c) => (
											<option key={c._id} value={c._id}>
												{c.name}
											</option>
										))}
									</select>
								) : k === "active" ? (
									<input
										type="checkbox"
										checked={form[k] !== false}
										onChange={(e) => F({ ...form, [k]: e.target.checked })}
									/>
								) : (
									<input
										required={k !== "image" || tab !== "categories"}
										type={numeric.includes(k) ? "number" : "text"}
										min={numeric.includes(k) ? 0 : undefined}
										max={k === "rating" ? 5 : undefined}
										step={k === "price" || k === "rating" ? "any" : undefined}
										value={form[k] ?? ""}
										onChange={(e) => F({ ...form, [k]: e.target.value })}
									/>
								)}
							</label>
						))}
					</div>
					<button className="btn" disabled={busy}>
						Save
					</button>
					{id && (
						<button
							type="button"
							className="ml-3 link"
							onClick={() => {
								I("");
								F({});
							}}
						>
							Cancel
						</button>
					)}
				</form>
			)}
			<section className="panel space-y-2">
				<h2 className="text-xl font-bold">All {tab}</h2>
				{!rows.length && <p>No records.</p>}
				{rows.map((row) => (
					<div
						key={row._id}
						className="flex flex-wrap items-center gap-3 border-b py-3"
					>
						<div className="flex-1">
							{tab === "orders" ? (
								<>
									<b>{row.user?.name}</b> · {money(row.total)}
									<p>
										{(row.items || [])
											.map((i) => `${i.title} × ${i.quantity}`)
											.join(", ")}
									</p>
									<p>
										{row.address} · {row.phone}
									</p>
								</>
							) : (
								<>
									<b>{row.title || row.name}</b>
									{row.price !== undefined && ` · ${money(row.price)}`}
								</>
							)}
						</div>
						{tab === "orders" ? (
							<select
								value={row.status}
								onChange={(e) => status(row, e.target.value)}
							>
								{statuses.map((s) => (
									<option key={s}>{s}</option>
								))}
							</select>
						) : (
							<>
								<button className="link" onClick={() => edit(row)}>
									Edit
								</button>
								<button className="text-red-600" onClick={() => del(row)}>
									Delete
								</button>
							</>
						)}
					</div>
				))}
			</section>
		</div>
	);
}
