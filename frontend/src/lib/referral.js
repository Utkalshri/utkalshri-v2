//src/lib/referral.js
export function getRefFromURL() {
  const url = new URL(window.location.href);
  const code = url.searchParams.get("ref");
  return code ? code.trim() : null;
}

export function stashRef(code) {
  localStorage.setItem("refCode", code);
}

export function popStashedRef() {
  const code = localStorage.getItem("refCode");
  if (code) localStorage.removeItem("refCode");
  return code;
}
