/**
 * Attaches accessible ARIA invalid/describedby synchronization to a form element
 * so errors are only linked and announced after interaction or failed submission.
 */
export function syncFormValidationAria(formElement) {
  if (!formElement) return () => {};

  const controls = formElement.querySelectorAll("input, select, textarea");
  controls.forEach((el) => {
    if (!el.hasAttribute("aria-invalid")) {
      el.setAttribute("aria-invalid", "false");
    }
  });

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
    else el.removeAttribute("aria-describedby");
  };

  const updateControl = (el) => {
    if (!el?.matches?.("input, select, textarea")) return;
    let isInvalid = false;
    try {
      isInvalid = el.matches(":user-invalid");
    } catch {
      isInvalid = el.classList.contains("user-invalid-fallback");
    }
    el.setAttribute("aria-invalid", isInvalid ? "true" : "false");
    linkError(el, isInvalid);
  };

  const handleBlur = (e) => {
    if (!CSS.supports?.("selector(:user-invalid)") && e.target.checkValidity) {
      const valid = e.target.validity.valid;
      e.target.classList.toggle("user-invalid-fallback", !valid);
      e.target.classList.toggle("user-valid-fallback", valid);
    }
    updateControl(e.target);
  };

  const handleInput = (e) => {
    if (!CSS.supports?.("selector(:user-invalid)") && e.target.checkValidity) {
      if (e.target.classList.contains("user-invalid-fallback") && e.target.validity.valid) {
        e.target.classList.remove("user-invalid-fallback");
        e.target.classList.add("user-valid-fallback");
      }
    }
    if (e.target.hasAttribute("aria-invalid")) {
      updateControl(e.target);
    }
  };

  const handleInvalid = (e) => {
    if (!CSS.supports?.("selector(:user-invalid)")) {
      e.target.classList.add("user-invalid-fallback");
    }
    updateControl(e.target);
  };

  formElement.addEventListener("blur", handleBlur, true);
  formElement.addEventListener("input", handleInput);
  formElement.addEventListener("change", handleBlur, true);
  formElement.addEventListener("invalid", handleInvalid, true);

  return () => {
    formElement.removeEventListener("blur", handleBlur, true);
    formElement.removeEventListener("input", handleInput);
    formElement.removeEventListener("change", handleBlur, true);
    formElement.removeEventListener("invalid", handleInvalid, true);
  };
}
