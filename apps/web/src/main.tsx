import "./shared/design-system/styles.css";
import "./shared/design-system/panelPrimitives.css";
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router";
import { Aplicacao } from "./app/application";

ReactDOM.createRoot(document.getElementById("raiz")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Aplicacao />
    </BrowserRouter>
  </React.StrictMode>
);
