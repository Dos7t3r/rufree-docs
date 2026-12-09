// Tap a screenshot to see it larger; tap again or press Esc to close.
// A button.shot-zoom holds the image; data-full on the image, when present, is a larger copy.
document.addEventListener("click", (event) => {
  const button = event.target.closest(".shot-zoom");
  const img = button && button.querySelector("img");
  if (!img) return;
  const dialog = document.createElement("dialog");
  dialog.className = "shot-lightbox";
  dialog.setAttribute("aria-label", img.alt);
  const full = img.cloneNode();
  full.removeAttribute("class");
  full.removeAttribute("srcset");
  full.removeAttribute("sizes");
  full.src = img.dataset.full || img.currentSrc || img.src;
  full.loading = "eager";
  dialog.append(full);
  dialog.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
});
