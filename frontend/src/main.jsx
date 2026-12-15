
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { LanguageProvider } from "./i18n.jsx";
import "./index.css";
import { FestiveProvider } from "./festive/festive.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <LanguageProvider>
      <FestiveProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </FestiveProvider>
    </LanguageProvider>
  </StrictMode>
);
