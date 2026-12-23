import axios from "axios";
export const api = axios.create({ baseURL: "/api" });
api.interceptors.request.use((c) => {
	const t = localStorage.getItem("shopora_token");
	if (t) c.headers.Authorization = `Bearer ${t}`;
	return c;
});
export const message = (e) =>
	e.response?.data?.message || e.message || "Something went wrong";
