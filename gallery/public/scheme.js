// Runs before the first picture, so that no page flashes in the wrong colours: the scheme that was chosen here before,
// or else the device's. The switch is scripts/scheme-switch.ts.
let chosen = null;
try {
  chosen = localStorage.getItem("buttertap-scheme");
} catch {
  // Storage is blocked.
}
const device = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
document.documentElement.dataset.scheme = chosen === "light" || chosen === "dark" ? chosen : device;
