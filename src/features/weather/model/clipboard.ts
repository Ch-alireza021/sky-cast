export const noClipboardSubscribe = () => () => {};

export function clipboardAvailable() {
  return typeof navigator.clipboard?.writeText === "function";
}

export function clipboardUnavailable() {
  return false;
}

export function copyCurrentLink() {
  return navigator.clipboard.writeText(window.location.href);
}
