import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";
import LibrarianDashboard from "./pages/LibrarianDashboard";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LibrarianDashboard />
  </StrictMode>,
);
