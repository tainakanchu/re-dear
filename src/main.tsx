import { StrictMode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import "./styles.css";
import { App } from "./ui/App.tsx";
import { ignoreStrayTaps, watchPresses } from "./ui/press.ts";

const root = document.getElementById("root");
if (!root) throw new Error("No root element");

watchPresses(document.documentElement);
ignoreStrayTaps(document.documentElement);

// At once: after a reload the browser goes back to where the page was, and by then it has to be as long again.
flushSync(() =>
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
);
