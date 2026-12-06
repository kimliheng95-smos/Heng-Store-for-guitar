document.addEventListener("DOMContentLoaded", () => {
  const menuBtn = document.querySelector(".menu-toggle");
  const nav = document.querySelector("header nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      nav.classList.toggle("open");
    });
  }

  let cartCount = Number(sessionStorage.getItem("hengshop_cart") || 0);
  const countEl = document.querySelector(".cart-count");
  if (countEl) countEl.textContent = cartCount;

  const isKhmer = document.documentElement.lang === "km";

  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = '<i class="fa-solid fa-circle-check"></i><span></span>';
    document.body.appendChild(toast);
  }

  let toastTimer;
  function showToast(message) {
    toast.querySelector("span").textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  }

  document.querySelectorAll(".Guitar button").forEach((btn) => {
    btn.addEventListener("click", () => {
      cartCount += 1;
      sessionStorage.setItem("hengshop_cart", String(cartCount));
      if (countEl) countEl.textContent = cartCount;

      const card = btn.closest(".Guitar");
      const title = card?.querySelector("h3")?.textContent?.trim() || "Guitar";
      showToast(
        isKhmer
          ? `បានបន្ថែម "${title}" ទៅក្នុងកន្ត្រក!`
          : `Added "${title}" to your cart!`
      );
    });
  });
});
