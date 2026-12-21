export type CopyResult = { ok: true } | { ok: false; message: string };

const TEXT_BLOCKED_MESSAGE =
  "Couldn't copy: this browser blocked clipboard access. Select the text and copy it manually, or allow clipboard access for this site and try again.";

const IMAGE_BLOCKED_MESSAGE =
  "Couldn't copy this image: the browser blocked clipboard access. Allow clipboard access for this site and try again, or paste the clip into the field instead.";

const IMAGE_UNSUPPORTED_MESSAGE =
  "Couldn't copy this image: this browser cannot write images to the clipboard. Try Chrome or Safari, or paste the clip into the field instead.";

function legacyCopyText(text: string): boolean {
  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const scratch = document.createElement("textarea");
  scratch.value = text;
  scratch.setAttribute("readonly", "");
  scratch.setAttribute("aria-hidden", "true");
  scratch.style.position = "fixed";
  scratch.style.top = "0";
  scratch.style.left = "0";
  scratch.style.width = "1px";
  scratch.style.height = "1px";
  scratch.style.opacity = "0";
  document.body.appendChild(scratch);

  try {
    scratch.focus();
    scratch.select();
    const copied = document.execCommand("copy");
    return copied;
  } catch {
    return false;
  } finally {
    scratch.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

/**
 * Copies plain text to the real clipboard.
 * Falls back to the selection-based command when the async clipboard is blocked.
 */
export async function copyText(text: string): Promise<CopyResult> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return { ok: true };
    }
  } catch {
    // The async API can reject for permissions or focus reasons; try the legacy path.
  }

  if (legacyCopyText(text)) {
    return { ok: true };
  }

  return { ok: false, message: TEXT_BLOCKED_MESSAGE };
}

/**
 * Copies a PNG data URL to the real clipboard as an image.
 * There is no legacy fallback for images; failures explain the next step.
 */
export async function copyImageDataUrl(dataUrl: string): Promise<CopyResult> {
  if (typeof ClipboardItem === "undefined" || typeof navigator.clipboard?.write !== "function") {
    return { ok: false, message: IMAGE_UNSUPPORTED_MESSAGE };
  }

  try {
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    const png = blob.type === "image/png" ? blob : new Blob([blob], { type: "image/png" });
    await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
    return { ok: true };
  } catch {
    return { ok: false, message: IMAGE_BLOCKED_MESSAGE };
  }
}
