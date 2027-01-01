/** @format */
import React from "react";
import ReactDOM from "react-dom/client";
import Root from "./Root.jsx";
import "./style.css";

const render = () =>
	ReactDOM.createRoot(document.getElementById("root")).render(
		<React.StrictMode>
			<Root />
		</React.StrictMode>
	);

Promise.resolve(Root.preload()).then(render);
