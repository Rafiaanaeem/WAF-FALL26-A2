import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../services/api";

const Context = createContext(null);
export const useStore = () => useContext(Context);
export function Store({ children }) {
	const [user, setUser] = useState(null),
		[cart, setCart] = useState([]),
		[ready, setReady] = useState(false);
	async function refreshCart() {
		const { data } = await api.get("/cart");
		setCart(data.items.filter((i) => i.product));
	}
	function logout() {
		localStorage.removeItem("shopora_token");
		setUser(null);
		setCart([]);
	}
	async function login(data) {
		localStorage.setItem("shopora_token", data.token);
		setUser(data.user);
		await refreshCart();
	}
	// biome-ignore lint/correctness/useExhaustiveDependencies: run once on mount; refreshCart/logout are recreated every render
	useEffect(() => {
		let live = true;
		(async () => {
			if (localStorage.getItem("shopora_token"))
				try {
					const { data } = await api.get("/auth/me");
					if (live) {
						setUser(data.user);
						await refreshCart();
					}
				} catch {
					if (live) logout();
				}
			if (live) setReady(true);
		})();
		return () => {
			live = false;
		};
	}, []);
	return (
		<Context.Provider
			value={{
				user,
				setUser,
				cart,
				setCart,
				ready,
				login,
				logout,
				refreshCart,
			}}
		>
			{children}
		</Context.Provider>
	);
}
