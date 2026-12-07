import { createRoot } from "react-dom/client";
import { WorkshopApp } from "./workshop/app";
import "./styles.css";

const root = document.getElementById("root");
if (root) createRoot(root).render(<WorkshopApp />);
