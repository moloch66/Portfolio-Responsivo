import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

const savedTheme = window.localStorage.getItem("portfolio-theme");
const initialTheme = savedTheme === "light" ? "light" : "dark";
document.documentElement.dataset.theme = initialTheme;
document
  .querySelector('meta[name="theme-color"]')
  ?.setAttribute("content", initialTheme === "light" ? "#f4f5f0" : "#050608");

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
