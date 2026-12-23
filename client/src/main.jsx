import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { Store } from "./context/Store";
import "./index.css";

createRoot(document.getElementById("root")).render(
	<BrowserRouter>
		<Store>
			<App />
		</Store>
	</BrowserRouter>,
);
