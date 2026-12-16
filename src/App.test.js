import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

let root, container;
beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><App /></MemoryRouter>));
});
afterEach(() => { act(() => root.unmount()); container.remove(); });

function click(node) {
  act(() => node.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 })));
}
function nav(label) {
  click(Array.from(container.querySelectorAll("nav a")).find(a => a.textContent === label));
}
test("navigates to all four pages", () => {
  expect(container.querySelector("h1").textContent).toBe("Welcome to Fit Gym");
  nav("About");
  expect(container.querySelector("h1").textContent).toBe("About Our Gym");
  nav("Services");
  expect(container.querySelector("h1").textContent).toBe("Our Services");
  nav("Contact");
  expect(container.querySelector("h1").textContent).toBe("Contact Us");
});
test("filters services and toggles the mobile navigation", () => {
  const menu = container.querySelector(".menu-toggle");
  click(menu);
  expect(menu.getAttribute("aria-expanded")).toBe("true");
  nav("Services");
  expect(menu.getAttribute("aria-expanded")).toBe("false");
  const strength = Array.from(container.querySelectorAll(".filter")).find(button => button.textContent === "Strength");
  click(strength);
  expect(container.querySelectorAll(".service-grid article")).toHaveLength(2);
});
test("shows validation errors for an empty contact form", () => {
  nav("Contact");
  act(() => container.querySelector("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
  expect(container.querySelectorAll(".field-error")).toHaveLength(3);
});
