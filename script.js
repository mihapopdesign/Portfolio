// Nav background swap on scroll
const nav = document.querySelector(".site-nav");
const toggle = document.querySelector(".nav-toggle");
const mobileMenu = document.querySelector(".mobile-menu");

function onScroll() {
  if (!nav) return;
  if (window.scrollY > 40) {
    nav.classList.add("is-scrolled");
  } else {
    nav.classList.remove("is-scrolled");
  }
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

if (toggle && mobileMenu) {
  toggle.addEventListener("click", () => {
    const open = toggle.classList.toggle("is-open");
    mobileMenu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
  });
  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      toggle.classList.remove("is-open");
      mobileMenu.classList.remove("is-open");
      document.body.style.overflow = "";
    });
  });
}

// Scroll reveal
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && revealEls.length) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

// Project photo lightbox — click a gallery image to expand it full-window
// and click through the other photos in that page's gallery.
(function () {
  const plateImages = Array.from(document.querySelectorAll(".p-gallery .p-plate img"));
  if (!plateImages.length) return;

  const slides = plateImages.map((img) => ({
    src: img.getAttribute("src"),
    alt: img.getAttribute("alt") || "",
    caption: img.parentElement.querySelector("span")
      ? img.parentElement.querySelector("span").textContent
      : img.getAttribute("alt") || "",
  }));

  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.setAttribute("aria-hidden", "true");
  lightbox.innerHTML = `
    <button type="button" class="lightbox-close" aria-label="Close">&times;</button>
    <button type="button" class="lightbox-prev" aria-label="Previous photo">&lsaquo;</button>
    <figure class="lightbox-figure">
      <img class="lightbox-img" src="" alt="" />
      <figcaption class="lightbox-caption"></figcaption>
    </figure>
    <button type="button" class="lightbox-next" aria-label="Next photo">&rsaquo;</button>
  `;
  document.body.appendChild(lightbox);

  const imgEl = lightbox.querySelector(".lightbox-img");
  const captionEl = lightbox.querySelector(".lightbox-caption");
  const closeBtn = lightbox.querySelector(".lightbox-close");
  const prevBtn = lightbox.querySelector(".lightbox-prev");
  const nextBtn = lightbox.querySelector(".lightbox-next");

  let currentIndex = 0;
  let lastFocused = null;

  function showSlide(index) {
    currentIndex = (index + slides.length) % slides.length;
    const slide = slides[currentIndex];
    imgEl.classList.remove("is-visible");
    imgEl.src = slide.src;
    imgEl.alt = slide.alt;
    captionEl.textContent = slide.caption;
    // Trigger the fade/scale-in once the new image is ready.
    if (imgEl.complete) {
      requestAnimationFrame(() => imgEl.classList.add("is-visible"));
    } else {
      imgEl.onload = () => imgEl.classList.add("is-visible");
    }
    // Hide prev/next when there's only one photo to view.
    const multi = slides.length > 1;
    prevBtn.style.display = multi ? "" : "none";
    nextBtn.style.display = multi ? "" : "none";
  }

  function openLightbox(index) {
    lastFocused = document.activeElement;
    showSlide(index);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
    document.addEventListener("keydown", onKeydown);
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    document.removeEventListener("keydown", onKeydown);
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  function onKeydown(e) {
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") showSlide(currentIndex - 1);
    else if (e.key === "ArrowRight") showSlide(currentIndex + 1);
  }

  plateImages.forEach((img, index) => {
    img.addEventListener("click", () => openLightbox(index));
  });

  closeBtn.addEventListener("click", closeLightbox);
  prevBtn.addEventListener("click", () => showSlide(currentIndex - 1));
  nextBtn.addEventListener("click", () => showSlide(currentIndex + 1));

  // Clicking the dark backdrop (not the image/caption/buttons) closes it.
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
})();
