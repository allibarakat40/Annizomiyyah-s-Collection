const WA_NUMBER = "2349136996419";
const WA_BASE = `https://wa.me/${WA_NUMBER}`;

function waLink(message = "") {
  const text = encodeURIComponent(message).replace(
    /[!'()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  );
  return `${WA_BASE}?text=${text}`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

function bindWhatsAppLinks(scope = document) {
  scope.querySelectorAll("[data-wa]").forEach((el) => {
    const message = el.getAttribute("data-wa") || "";
    el.setAttribute("href", waLink(message));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });
}

bindWhatsAppLinks(document);

const navToggle = document.querySelector(".nav-toggle");
const siteHeader = document.querySelector(".site-header");
const dropdownToggle = document.querySelector(".dropdown-toggle");
const dropdownParent = document.querySelector(".has-dropdown");

function closeMobileMenu() {
  siteHeader?.classList.remove("nav-open");
  navToggle?.setAttribute("aria-expanded", "false");
  dropdownParent?.classList.remove("open");
  dropdownToggle?.setAttribute("aria-expanded", "false");
}

if (navToggle && siteHeader) {
  navToggle.addEventListener("click", () => {
    const open = siteHeader.classList.toggle("nav-open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
}

if (dropdownToggle && dropdownParent) {
  dropdownToggle.addEventListener("click", (event) => {
    if (window.innerWidth > 1080) return;
    event.preventDefault();
    const open = dropdownParent.classList.toggle("open");
    dropdownToggle.setAttribute("aria-expanded", String(open));
  });
}

document.addEventListener("click", (event) => {
  if (dropdownParent && !dropdownParent.contains(event.target)) {
    dropdownParent.classList.remove("open");
    dropdownToggle?.setAttribute("aria-expanded", "false");
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMobileMenu();
});

document.querySelectorAll("#primary-nav a, .brand").forEach((link) => {
  link.addEventListener("click", () => {
    if (window.innerWidth <= 1080 && link.classList.contains("dropdown-toggle")) return;
    closeMobileMenu();
  });
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    closeMobileMenu();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

document.querySelectorAll("form[data-wa-form]").forEach((form) => {
  const feedback = form.querySelector(".form-feedback");

  function show(type, message) {
    if (!feedback) return;
    feedback.className = `form-feedback show ${type}`;
    feedback.textContent = message;
    feedback.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    const label = form.getAttribute("data-form-label") || "enquiry";
    const lines = ["Hello Annizomiyyah's Collection!", "", `New ${label}:`];

    form.querySelectorAll("[name]").forEach((field) => {
      const value = data.get(field.name);
      if (value) {
        const fieldLabel = field.getAttribute("data-label") || field.name.replace(/_/g, " ");
        lines.push(`${fieldLabel}: ${value}`);
      }
    });

    const message = lines.join("\n");
    const url = waLink(message);
    const directButton = form.querySelector(".form-wa-btn");
    if (directButton) directButton.setAttribute("href", url);
    window.location.assign(url);
    show("ok", "Opening WhatsApp with your message… If nothing happens, use the WhatsApp button below.");
  });
});
