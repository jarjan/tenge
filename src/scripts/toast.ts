const ICONS = {
  success: `<polyline points="20 6 9 17 4 12"></polyline>`,
  error: `<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>`,
};

/** Shows a short message at the bottom of the screen */
export function showToast(message: string, type: keyof typeof ICONS = "success"): void {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[type]}</svg>`;
  toast.append(message);
  document.getElementById("toast-container")?.append(toast);

  setTimeout(() => {
    toast.style.animation = "toastOut 0.3s ease-out forwards";
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}
