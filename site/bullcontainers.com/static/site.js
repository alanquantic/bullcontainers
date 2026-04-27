document.addEventListener("DOMContentLoaded", () => {
  const nav = document.querySelector("[data-nav]");
  const menuToggle = document.querySelector("[data-menu-toggle]");

  if (nav && menuToggle) {
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const slides = [...document.querySelectorAll("[data-hero-slide]")];
  if (slides.length > 1) {
    let activeIndex = 0;
    setInterval(() => {
      slides[activeIndex].classList.remove("is-active");
      activeIndex = (activeIndex + 1) % slides.length;
      slides[activeIndex].classList.add("is-active");
    }, 4800);
  }

  document.querySelectorAll("form[data-static-form='true']").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      let notice = form.querySelector(".notice");
      if (!notice) {
        notice = document.createElement("p");
        notice.className = "notice";
        notice.textContent =
          "This form is ready for a secure backend hookup. Connect it to Resend, Formspree, or a serverless endpoint before going live.";
        form.appendChild(notice);
      }
    });
  });
});
