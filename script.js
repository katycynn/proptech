/* Modern portfolio interactions (vanilla JS) */

function $(sel, parent = document) {
  return parent.querySelector(sel);
}

function $all(sel, parent = document) {
  return Array.from(parent.querySelectorAll(sel));
}

const storageKey = "portfolio.theme";

function getSystemTheme() {
  return window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
}

function initTheme() {
  const saved = localStorage.getItem(storageKey);
  const theme = saved === "light" || saved === "dark" ? saved : getSystemTheme();
  applyTheme(theme);

  const btn = $("[data-theme-toggle]");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem(storageKey, next);
  });
}

function initNav() {
  const header = $("[data-header]");
  const toggle = $("[data-nav-toggle]");
  const nav = $("[data-nav]");
  if (!header || !toggle || !nav) return;

  const setOpen = (open) => {
    header.setAttribute("data-nav-open", open ? "true" : "false");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    if (open) {
      const first = $(".nav-link", nav);
      if (first) first.focus();
    } else {
      toggle.focus();
    }
  };

  toggle.addEventListener("click", () => {
    const open = header.getAttribute("data-nav-open") === "true";
    setOpen(!open);
  });

  // Close on link click (mobile)
  $all("a", nav).forEach((a) => {
    a.addEventListener("click", () => setOpen(false));
  });

  // Close on escape / outside click
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const open = header.getAttribute("data-nav-open") === "true";
    if (open) setOpen(false);
  });

  document.addEventListener("click", (e) => {
    const open = header.getAttribute("data-nav-open") === "true";
    if (!open) return;
    const target = e.target;
    if (target instanceof Node) {
      if (nav.contains(target) || toggle.contains(target)) return;
      setOpen(false);
    }
  });

  // Ensure closed when switching to desktop
  const mq = window.matchMedia("(min-width: 861px)");
  mq.addEventListener?.("change", () => setOpen(false));
}

function initYear() {
  const el = $("[data-year]");
  if (el) el.textContent = String(new Date().getFullYear());
}

function validateField(field) {
  const name = field.name;
  const err = document.querySelector(`[data-error-for="${name}"]`);

  const setError = (msg) => {
    if (err) err.textContent = msg || "";
    field.setAttribute("aria-invalid", msg ? "true" : "false");
  };

  if (!field.validity) return true;

  if (field.validity.valid) {
    setError("");
    return true;
  }

  if (field.validity.valueMissing) {
    setError("필수 입력 항목입니다.");
    return false;
  }
  if (field.validity.typeMismatch) {
    setError("이메일 형식이 올바르지 않습니다.");
    return false;
  }
  if (field.validity.tooShort) {
    const min = field.getAttribute("minlength");
    setError(`최소 ${min}자 이상 입력해 주세요.`);
    return false;
  }

  setError("입력값을 확인해 주세요.");
  return false;
}

function initContactForm() {
  const form = $("[data-contact-form]");
  if (!form) return;

  const status = $("[data-form-status]", form);
  const fields = $all("input, textarea", form);
  let internalReset = false;

  const setStatus = (msg) => {
    if (status) status.textContent = msg || "";
  };

  fields.forEach((f) => {
    f.addEventListener("blur", () => validateField(f));
    f.addEventListener("input", () => {
      // clear errors while typing once valid
      if (f.getAttribute("aria-invalid") === "true") validateField(f);
    });
  });

  form.addEventListener("reset", () => {
    if (!internalReset) setStatus("");
    fields.forEach((f) => {
      f.removeAttribute("aria-invalid");
      const err = document.querySelector(`[data-error-for="${f.name}"]`);
      if (err) err.textContent = "";
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    setStatus("");

    const allValid = fields.every((f) => validateField(f));
    if (!allValid) {
      const firstInvalid = fields.find((f) => f.getAttribute("aria-invalid") === "true");
      if (firstInvalid) firstInvalid.focus();
      setStatus("입력 오류가 있어요. 표시된 항목을 확인해 주세요.");
      return;
    }

    const data = Object.fromEntries(new FormData(form).entries());
    // Demo: show a simple confirmation instead of sending network request.
    setStatus(`감사합니다, ${data.name}님! 메시지가 접수되었습니다. (데모)`);
    internalReset = true;
    form.reset();
    internalReset = false;
  });
}

initTheme();
initNav();
initYear();
initContactForm();

