// A tap on the logo lets a drop of butter fall. The first page is here already, so nothing is loaded again.
const home = document.querySelector<HTMLElement>(".home[data-melts]");

home?.addEventListener("click", (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return; // a new tab or window
  event.preventDefault();
  scrollTo({ top: 0 });
  home.classList.remove("falls"); // the class goes first, so that the next tap starts it again
  home.getBoundingClientRect();
  home.classList.add("falls");
});
