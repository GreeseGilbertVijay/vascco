(() => {
  if (!document.referrer.startsWith(location.origin + "/")) return;
  const reveal = event => {
    if (event.viewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const main = document.querySelector("main");
    const target = main || document.body;
    if (!target?.animate) return;
    const start = main ? { opacity: 0, transform: "translateY(16px)" } : { opacity: 0 };
    target.animate([start, { opacity: 1 }], {
      duration: 340, easing: "cubic-bezier(.22, 1, .36, 1)", id: "page-reveal"
    });
  };
  addEventListener("onpagereveal" in window ? "pagereveal" : "DOMContentLoaded", reveal, { once: true });
})();
