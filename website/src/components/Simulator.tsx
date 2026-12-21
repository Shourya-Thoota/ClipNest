import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  ClipboardEvent as ReactClipboardEvent,
  FocusEvent as ReactFocusEvent,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
} from "react";
import { Icon } from "./Icon";
import { copyImageDataUrl, copyText } from "../lib/clipboard";
import type { CopyResult } from "../lib/clipboard";
import { getDemoImages } from "../lib/demoImages";

type Clip = {
  id: string;
  kind: "text" | "image";
  text: string;
  imageDataUrl?: string;
  imageAlt?: string;
  createdAt: number;
};

type Status = { tone: "idle" | "ok" | "error"; text: string };
type Notice = { tone: "ok" | "error"; text: string };
type View = "shelf" | "settings";
type PendingFocus =
  | { kind: "trash"; id: string | null }
  | { kind: "clear" }
  | { kind: "reset" }
  | null;
type CloseReason = "dismiss" | "toggle" | "outside" | "paste" | "leave";

const LIMITS = [10, 25, 50, 100, 250, 500] as const;
const DEFAULT_LIMIT = 100;
const INITIAL_DESTINATION = "Notes for this afternoon:";
const IDLE_STATUS: Status = {
  tone: "idle",
  text: "Pastes land in the field above. Copy only writes to your real clipboard.",
};

function createSamples(): Clip[] {
  const now = Date.now();
  const { shelf, palette } = getDemoImages();
  return [
    {
      id: "sample-link",
      kind: "text",
      text: "https://github.com/Shourya-Thoota/ClipNest",
      createdAt: now - 2 * 60_000,
    },
    {
      id: "sample-motto",
      kind: "text",
      text: "Copy something. Copy something else. Find both again.",
      createdAt: now - 9 * 60_000,
    },
    {
      id: "sample-palette",
      kind: "image",
      text: "Image",
      imageDataUrl: palette.dataUrl,
      imageAlt: palette.alt,
      createdAt: now - 24 * 60_000,
    },
    {
      id: "sample-build",
      kind: "text",
      text: './build.sh && open "build/Clipboard Shelf.app"',
      createdAt: now - 51 * 60_000,
    },
    {
      id: "sample-notes",
      kind: "text",
      text: "Standup notes:\n1. Ship the crate icon fix\n2. Test paste after a rebuild",
      createdAt: now - 3 * 60 * 60_000,
    },
    {
      id: "sample-shelf",
      kind: "image",
      text: "Image",
      imageDataUrl: shelf.dataUrl,
      imageAlt: shelf.alt,
      createdAt: now - 26 * 60 * 60_000,
    },
  ];
}

function relativeTime(createdAt: number, now: number): string {
  const seconds = Math.max(0, Math.round((now - createdAt) / 1000));
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "1 day ago" : `${days} days ago`;
}

function summarize(text: string, max = 44): string {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

function clipLabel(clip: Clip): string {
  return clip.kind === "image" ? `image “${clip.imageAlt ?? "Image"}”` : `“${summarize(clip.text)}”`;
}

function placeCaretAtEnd(field: HTMLElement) {
  field.focus({ preventScroll: true });
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  range.selectNodeContents(field);
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
}

function setDestinationInitial(field: HTMLElement | null) {
  if (!field) return;
  field.replaceChildren();
  const paragraph = document.createElement("p");
  paragraph.textContent = INITIAL_DESTINATION;
  field.appendChild(paragraph);
}

function appendTextBlock(field: HTMLElement, text: string) {
  const paragraph = document.createElement("p");
  text.split("\n").forEach((line, index) => {
    if (index > 0) paragraph.appendChild(document.createElement("br"));
    paragraph.appendChild(document.createTextNode(line));
  });
  field.appendChild(paragraph);
  placeCaretAtEnd(field);
}

function appendImageBlock(field: HTMLElement, dataUrl: string, alt: string) {
  const paragraph = document.createElement("p");
  const image = document.createElement("img");
  image.src = dataUrl;
  image.alt = alt;
  image.className = "dest-image";
  paragraph.appendChild(image);
  field.appendChild(paragraph);
  placeCaretAtEnd(field);
}

export function Simulator() {
  const [clips, setClips] = useState<Clip[]>(() => createSamples());
  const [limit, setLimit] = useState<number>(DEFAULT_LIMIT);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("shelf");
  const [confirmClear, setConfirmClear] = useState(false);
  const [status, setStatus] = useState<Status>(IDLE_STATUS);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [resultAnnounce, setResultAnnounce] = useState("");
  const [actionAnnounce, setActionAnnounce] = useState("");
  const [pendingFocus, setPendingFocus] = useState<PendingFocus>(null);
  const [fieldHasContent, setFieldHasContent] = useState(true);

  const popoverRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const destinationRef = useRef<HTMLDivElement>(null);
  const clearTriggerRef = useRef<HTMLButtonElement>(null);
  const resetRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const pasteRefs = useRef(new Map<string, HTMLButtonElement>());
  const trashRefs = useRef(new Map<string, HTMLButtonElement>());
  const openerRef = useRef<HTMLElement | null>(null);
  const pointerInsideRef = useRef(false);
  const copyInFlightRef = useRef(false);
  const focusSearchOnOpenRef = useRef(false);
  const focusSearchOnShelfRef = useRef(false);

  const filtered = useMemo(() => {
    if (query === "") return clips;
    const needle = query.toLowerCase();
    return clips.filter((clip) =>
      (clip.kind === "image" ? "Image" : clip.text).toLowerCase().includes(needle),
    );
  }, [clips, query]);

  const updateFieldState = useCallback(() => {
    const field = destinationRef.current;
    if (!field) return;
    const hasText = (field.textContent ?? "").trim().length > 0;
    const hasImage = field.querySelector("img") !== null;
    if (!hasText && !hasImage && field.childNodes.length > 0) {
      field.replaceChildren();
    }
    setFieldHasContent(hasText || hasImage);
  }, []);

  useEffect(() => {
    setDestinationInitial(destinationRef.current);
    updateFieldState();
  }, [updateFieldState]);

  const registerPaste = useCallback(
    (id: string) => (node: HTMLButtonElement | null) => {
      if (node) pasteRefs.current.set(id, node);
      else pasteRefs.current.delete(id);
    },
    [],
  );

  const registerTrash = useCallback(
    (id: string) => (node: HTMLButtonElement | null) => {
      if (node) trashRefs.current.set(id, node);
      else trashRefs.current.delete(id);
    },
    [],
  );

  const openShelf = useCallback((trigger: HTMLElement | null) => {
    const active =
      document.activeElement instanceof HTMLElement && document.activeElement !== document.body
        ? document.activeElement
        : null;
    openerRef.current = trigger ?? active ?? menuBtnRef.current;
    focusSearchOnOpenRef.current = true;
    setNotice(null);
    setConfirmClear(false);
    setView("shelf");
    setOpen(true);
  }, []);

  const closeShelf = useCallback((reason: CloseReason) => {
    pointerInsideRef.current = false;
    setOpen(false);
    setView("shelf");
    setConfirmClear(false);
    setNotice(null);
    if (reason === "dismiss") {
      const opener = openerRef.current;
      if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
      else menuBtnRef.current?.focus({ preventScroll: true });
    } else if (reason === "paste") {
      destinationRef.current?.focus({ preventScroll: true });
    }
  }, []);

  // Option + V is the app's global shortcut. On macOS, Option + V reports "√" as the key.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || !event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const isV =
        event.code === "KeyV" || event.key.toLowerCase() === "v" || event.key === "√";
      if (!isV) return;
      event.preventDefault();
      if (open) closeShelf("dismiss");
      else openShelf(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, openShelf, closeShelf]);

  // Clicking outside the shelf (but not on a trigger) closes it without moving focus.
  // A pointer press inside the shelf can briefly move focus to <main> when it lands on
  // non-focusable content (for example, a limit chip's face); that blur must not close it.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) {
        pointerInsideRef.current = true;
        return;
      }
      if (menuBtnRef.current?.contains(target) || openBtnRef.current?.contains(target)) return;
      pointerInsideRef.current = false;
      closeShelf("outside");
    };
    const releasePointer = () => {
      pointerInsideRef.current = false;
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("pointerup", releasePointer, true);
    window.addEventListener("pointercancel", releasePointer, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("pointerup", releasePointer, true);
      window.removeEventListener("pointercancel", releasePointer, true);
    };
  }, [open, closeShelf]);

  useEffect(() => {
    if (!open) return;
    if (focusSearchOnOpenRef.current) {
      focusSearchOnOpenRef.current = false;
      searchRef.current?.focus({ preventScroll: true });
    }
  }, [open]);

  useEffect(() => {
    if (open && view === "shelf" && focusSearchOnShelfRef.current) {
      focusSearchOnShelfRef.current = false;
      searchRef.current?.focus({ preventScroll: true });
    }
  }, [open, view]);

  useEffect(() => {
    if (!open || view !== "shelf") return;
    if (query === "") {
      setResultAnnounce(`${clips.length} ${clips.length === 1 ? "clip" : "clips"} in history.`);
    } else {
      setResultAnnounce(
        `${filtered.length} ${filtered.length === 1 ? "clip matches" : "clips match"} “${query}”.`,
      );
    }
  }, [open, view, query, clips.length, filtered.length]);

  useEffect(() => {
    if (!open || !pendingFocus) return;
    if (pendingFocus.kind === "trash") {
      if (pendingFocus.id) trashRefs.current.get(pendingFocus.id)?.focus();
      else searchRef.current?.focus({ preventScroll: true });
    } else if (pendingFocus.kind === "clear") {
      clearTriggerRef.current?.focus({ preventScroll: true });
    } else if (pendingFocus.kind === "reset") {
      resetRef.current?.focus({ preventScroll: true });
    }
    setPendingFocus(null);
  }, [pendingFocus, open, clips]);

  useEffect(() => {
    if (confirmClear) cancelRef.current?.focus({ preventScroll: true });
  }, [confirmClear]);

  const toggleFromTrigger = (origin: "menu" | "open") => {
    if (open) {
      closeShelf("toggle");
      return;
    }
    openShelf(origin === "menu" ? menuBtnRef.current : openBtnRef.current);
  };

  const handlePopoverBlur = (event: ReactFocusEvent<HTMLDivElement>) => {
    // The legacy clipboard fallback briefly focuses a scratch textarea outside the shelf.
    if (pointerInsideRef.current || copyInFlightRef.current) return;
    const next = event.relatedTarget as Node | null;
    // A null relatedTarget comes from leaving the window; outside clicks are handled by
    // the pointerdown listener.
    if (!next) return;
    if (popoverRef.current?.contains(next)) return;
    if (menuBtnRef.current?.contains(next) || openBtnRef.current?.contains(next)) return;
    closeShelf("leave");
  };

  const handlePopoverMouseDown = (event: ReactMouseEvent<HTMLDivElement>) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('button, input, textarea, select, a[href], [contenteditable="true"]')) return;
    // A press on non-interactive content (title, notes, confirm text) would otherwise
    // drop focus to <main>; keep it on the dialog so Tab and Escape stay in the shelf.
    popoverRef.current?.focus({ preventScroll: true });
  };

  const handleLimit = (next: number) => {
    const removed = Math.max(0, clips.length - next);
    setLimit(next);
    if (removed > 0) setClips((previous) => previous.slice(0, next));
    setActionAnnounce(
      removed > 0
        ? `History limit set to ${next} items. ${removed} older ${removed === 1 ? "clip was" : "clips were"} removed.`
        : `History limit set to ${next} items.`,
    );
  };

  const toggleSettings = () => {
    setNotice(null);
    setConfirmClear(false);
    if (view === "settings") {
      focusSearchOnShelfRef.current = true;
      setView("shelf");
      setActionAnnounce("Settings closed.");
    } else {
      setView("settings");
      setActionAnnounce("Settings opened.");
    }
  };

  const closeSettings = () => {
    focusSearchOnShelfRef.current = true;
    setConfirmClear(false);
    setView("shelf");
    setActionAnnounce("Settings closed. Back to clipboard history.");
  };

  const askClear = () => {
    setConfirmClear(true);
    setActionAnnounce("Clear clipboard history? This removes the demo clips only.");
  };

  const cancelClear = () => {
    setConfirmClear(false);
    setActionAnnounce("Clear cancelled. History kept.");
    setPendingFocus({ kind: "clear" });
  };

  // Escape closes the shelf from anywhere while it is open, even when focus sits on
  // non-interactive content. It cancels the clear confirmation first.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      if (confirmClear) cancelClear();
      else closeShelf("dismiss");
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, confirmClear, cancelClear, closeShelf]);

  const confirmClearHistory = () => {
    setClips([]);
    setQuery("");
    setConfirmClear(false);
    setNotice(null);
    setActionAnnounce("History cleared. The destination field and your real clipboard were not changed.");
    setPendingFocus({ kind: "reset" });
  };

  const resetDemo = () => {
    const fresh = createSamples();
    setClips(fresh);
    setLimit(DEFAULT_LIMIT);
    setQuery("");
    setConfirmClear(false);
    setNotice(null);
    setStatus(IDLE_STATUS);
    setView("shelf");
    setDestinationInitial(destinationRef.current);
    updateFieldState();
    focusSearchOnShelfRef.current = true;
    setActionAnnounce(
      `Demo reset. ${fresh.length} sample clips are back, the history limit is ${DEFAULT_LIMIT} items, and the destination field is cleared.`,
    );
  };

  const handlePaste = (clip: Clip) => {
    const field = destinationRef.current;
    if (field) {
      if (clip.kind === "image" && clip.imageDataUrl) {
        appendImageBlock(field, clip.imageDataUrl, clip.imageAlt ?? "Pasted image clip");
      } else {
        appendTextBlock(field, clip.text);
      }
      updateFieldState();
    }
    setClips((previous) => [clip, ...previous.filter((item) => item.id !== clip.id)]);
    setStatus({
      tone: "ok",
      text:
        clip.kind === "image"
          ? "Pasted an image clip into the destination field."
          : `Pasted “${summarize(clip.text, 52)}” into the destination field.`,
    });
    closeShelf("paste");
  };

  const handleCopy = async (clip: Clip) => {
    const label = clip.kind === "image" ? "the image clip" : `“${summarize(clip.text, 42)}”`;
    copyInFlightRef.current = true;
    let result: CopyResult;
    try {
      result =
        clip.kind === "image" && clip.imageDataUrl
          ? await copyImageDataUrl(clip.imageDataUrl)
          : await copyText(clip.text);
    } finally {
      copyInFlightRef.current = false;
    }
    if (result.ok) {
      setNotice({
        tone: "ok",
        text: `Copied ${label} to your clipboard. Press Command + V to paste it yourself.`,
      });
    } else {
      setNotice({ tone: "error", text: result.message });
    }
  };

  const handleDelete = (clip: Clip) => {
    const index = filtered.findIndex((item) => item.id === clip.id);
    const nextClip = filtered[index + 1] ?? filtered[index - 1] ?? null;
    setClips((previous) => previous.filter((item) => item.id !== clip.id));
    setNotice(null);
    setPendingFocus({ kind: "trash", id: nextClip ? nextClip.id : null });
    const remaining = Math.max(0, clips.length - 1);
    setActionAnnounce(
      `Deleted ${clipLabel(clip)}. ${remaining} ${remaining === 1 ? "clip" : "clips"} left.`,
    );
  };

  const clearSearch = () => {
    setQuery("");
    searchRef.current?.focus({ preventScroll: true });
  };

  const handleSearchKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      pasteRefs.current.get(filtered[0].id)?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      pasteRefs.current.get(filtered[filtered.length - 1].id)?.focus();
    }
  };

  const handlePasteKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, clipId: string) => {
    const ids = filtered.map((clip) => clip.id);
    const index = ids.indexOf(clipId);
    if (index < 0) return;
    let targetId: string | undefined;
    if (event.key === "ArrowDown") targetId = ids[Math.min(ids.length - 1, index + 1)];
    else if (event.key === "ArrowUp") targetId = ids[Math.max(0, index - 1)];
    else if (event.key === "Home") targetId = ids[0];
    else if (event.key === "End") targetId = ids[ids.length - 1];
    else return;
    event.preventDefault();
    if (targetId) pasteRefs.current.get(targetId)?.focus();
  };

  const handleDestinationPaste = (event: ReactClipboardEvent<HTMLDivElement>) => {
    event.preventDefault();
    const field = destinationRef.current;
    if (!field) return;
    const text = event.clipboardData.getData("text/plain");
    if (!text) {
      setStatus({
        tone: "idle",
        text: "Only text pastes into this demo field. Use the shelf clips for the sample images.",
      });
      return;
    }
    const selection = window.getSelection();
    let inserted = false;
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      if (field.contains(range.commonAncestorContainer)) {
        range.deleteContents();
        const fragment = document.createDocumentFragment();
        text.split("\n").forEach((line, index) => {
          if (index > 0) fragment.appendChild(document.createElement("br"));
          fragment.appendChild(document.createTextNode(line));
        });
        const lastNode = fragment.lastChild;
        range.insertNode(fragment);
        if (lastNode) {
          const after = document.createRange();
          after.setStartAfter(lastNode);
          after.collapse(true);
          selection.removeAllRanges();
          selection.addRange(after);
        }
        inserted = true;
      }
    }
    if (!inserted) appendTextBlock(field, text);
    updateFieldState();
  };

  const clearField = () => {
    const field = destinationRef.current;
    if (!field) return;
    field.replaceChildren();
    updateFieldState();
    setStatus({
      tone: "idle",
      text: "Destination field cleared. Open ClipNest and pick a clip to paste it here.",
    });
    field.focus({ preventScroll: true });
  };

  return (
    <div className="sim-frame">
      <div className="sim-menubar on-dark">
        <div className="menubar-menus" aria-hidden="true">
          <span className="menubar-app">Finder</span>
          <span className="menubar-extra">File</span>
          <span className="menubar-extra">Edit</span>
          <span className="menubar-extra">View</span>
          <span className="menubar-extra">Go</span>
        </div>
        <div className="menubar-status">
          <Icon name="wifi" className="menubar-extra h-4 w-4" />
          <Icon name="battery" className="menubar-extra h-4 w-4" />
          <span className="menubar-extra menubar-time" aria-hidden="true">
            Sun 10:42
          </span>
          <button
            ref={menuBtnRef}
            type="button"
            className={`menubar-trigger ${open ? "is-open" : ""}`}
            aria-label="📋 Open ClipNest shelf from the menu bar"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? "clipnest-shelf" : undefined}
            aria-keyshortcuts="Alt+V"
            onClick={() => toggleFromTrigger("menu")}
          >
            <span aria-hidden="true">📋</span>
          </button>
        </div>
      </div>

      <div className="sim-desktop">
        <div className="dest-head">
          <div>
            <p id="destination-label" className="dest-label">
              Destination field
            </p>
            <p id="destination-help" className="dest-help">
              Type here, or open the shelf and pick a clip. Each clip appends a new line.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-quiet btn-sm"
            onClick={clearField}
            disabled={!fieldHasContent}
          >
            Clear field
          </button>
        </div>

        <div
          ref={destinationRef}
          id="sim-destination"
          className="dest-field"
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-labelledby="destination-label"
          aria-describedby="destination-help"
          data-placeholder="Pasted clips land here. You can also type."
          onInput={updateFieldState}
          onPaste={handleDestinationPaste}
          spellCheck={false}
        />

        <div className="sim-controls">
          <button
            ref={openBtnRef}
            type="button"
            className="btn btn-primary"
            aria-expanded={open}
            aria-controls={open ? "clipnest-shelf" : undefined}
            aria-keyshortcuts="Alt+V"
            onClick={() => toggleFromTrigger("open")}
          >
            <Icon name="clipboard" className="h-4 w-4" />
            Open ClipNest
          </button>
          <p className="sim-shortcut">
            or press <kbd className="kbd">Option</kbd> + <kbd className="kbd">V</kbd>
          </p>
        </div>

        <p
          className={`sim-status is-${status.tone}`}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {status.text}
        </p>

        {open && (
          <div
            id="clipnest-shelf"
            ref={popoverRef}
            role="dialog"
            aria-labelledby="shelf-title"
            tabIndex={-1}
            className="shelf-pop"
            onMouseDown={handlePopoverMouseDown}
            onBlur={handlePopoverBlur}
          >
            <div className="shelf-head">
              <span className="shelf-head-icon" aria-hidden="true">
                <Icon name="clipboard" className="h-5 w-5" />
              </span>
              <h3 id="shelf-title" className="shelf-title">
                Clipboard Shelf
              </h3>
              <span className="shelf-demo-tag">Demo</span>
              <button
                type="button"
                className={`icon-btn shelf-gear ${view === "settings" ? "is-active" : ""}`}
                aria-label={view === "settings" ? "Close settings" : "Open settings"}
                aria-expanded={view === "settings"}
                onClick={toggleSettings}
              >
                <Icon name="gear" className="h-5 w-5" />
              </button>
            </div>

            {view === "shelf" ? (
              <>
                <div className="shelf-search">
                  <label htmlFor="shelf-search-input" className="shelf-field-label">
                    Search
                  </label>
                  <div className="shelf-search-wrap">
                    <input
                      ref={searchRef}
                      id="shelf-search-input"
                      type="text"
                      role="searchbox"
                      className="shelf-input"
                      placeholder="Search clipboard history"
                      autoComplete="off"
                      spellCheck={false}
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      onKeyDown={handleSearchKeyDown}
                      aria-controls={filtered.length > 0 ? "shelf-list" : undefined}
                    />
                    {query !== "" && (
                      <button
                        type="button"
                        className="icon-btn shelf-search-clear"
                        aria-label="Clear search"
                        onClick={clearSearch}
                      >
                        <Icon name="x" className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="shelf-body">
                  {filtered.length === 0 ? (
                    <div className="shelf-empty">
                      <Icon name="clipboard" className="h-8 w-8" />
                      <p className="shelf-empty-title">
                        {query !== "" ? "No matching items" : "Your clipboard is empty"}
                      </p>
                      <p className="shelf-empty-note">
                        {query !== ""
                          ? "Try a different search, or clear the search field."
                          : "Open settings and choose Reset demo to bring the sample clips back."}
                      </p>
                    </div>
                  ) : (
                    <ul id="shelf-list" className="shelf-list" aria-label="Clipboard history">
                      {filtered.map((clip) => (
                        <li key={clip.id} className="shelf-row">
                          <button
                            type="button"
                            ref={registerPaste(clip.id)}
                            className="clip-paste"
                            onClick={() => handlePaste(clip)}
                            onKeyDown={(event) => handlePasteKeyDown(event, clip.id)}
                          >
                            <span className="sr-only">
                              Paste {clip.kind === "image" ? "image clip" : "clip"} into the destination
                              field:{" "}
                            </span>
                            {clip.kind === "image" ? (
                              <span className="clip-image-row">
                                {clip.imageDataUrl && (
                                  <img
                                    className="clip-thumb"
                                    src={clip.imageDataUrl}
                                    alt=""
                                    width={54}
                                    height={36}
                                  />
                                )}
                                <span className="clip-image-name">Image</span>
                              </span>
                            ) : (
                              <span className="clip-text">{clip.text.replace(/\s+/g, " ")}</span>
                            )}{" "}
                            <span className="clip-meta">
                              {relativeTime(clip.createdAt, Date.now())}
                            </span>
                          </button>
                          <button
                            type="button"
                            className="icon-btn clip-copy"
                            aria-label={`Copy only: ${
                              clip.kind === "image"
                                ? `image ${clip.imageAlt ?? "Image"}`
                                : summarize(clip.text, 60)
                            }`}
                            title="Copy only"
                            onClick={() => {
                              void handleCopy(clip);
                            }}
                          >
                            <Icon name="copy" className="h-5 w-5" />
                          </button>
                          <button
                            type="button"
                            ref={registerTrash(clip.id)}
                            className="icon-btn clip-delete"
                            aria-label={`Delete clip: ${
                              clip.kind === "image"
                                ? `image ${clip.imageAlt ?? "Image"}`
                                : summarize(clip.text, 60)
                            }`}
                            title="Delete from history"
                            onClick={() => handleDelete(clip)}
                          >
                            <Icon name="trash" className="h-5 w-5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            ) : (
              <div className="shelf-body settings-body">
                {confirmClear ? (
                  <div
                    className="confirm-box"
                    role="alertdialog"
                    aria-labelledby="clear-title"
                    aria-describedby="clear-desc"
                  >
                    <h4 id="clear-title" className="confirm-title">
                      Clear clipboard history?
                    </h4>
                    <p id="clear-desc" className="confirm-text">
                      The {clips.length} demo {clips.length === 1 ? "clip" : "clips"} will be removed
                      from this shelf. Your real clipboard and destination field are not changed.
                    </p>
                    <div className="confirm-actions">
                      <button
                        ref={cancelRef}
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={cancelClear}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={confirmClearHistory}
                      >
                        Clear history
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <fieldset className="limit-set">
                      <legend className="settings-heading">History limit</legend>
                      <div className="limit-grid">
                        {LIMITS.map((value) => (
                          <label key={value} className="limit-chip">
                            <input
                              type="radio"
                              name="history-limit"
                              value={value}
                              checked={limit === value}
                              onChange={() => handleLimit(value)}
                              className="sr-only"
                            />
                            <span className="limit-chip-face" aria-hidden="true">
                              {value}
                            </span>
                            <span className="sr-only">{value} items</span>
                          </label>
                        ))}
                      </div>
                      <p className="settings-note">
                        Lowering the limit drops the oldest clips beyond it. Default: 100 items.
                      </p>
                    </fieldset>

                    <div className="settings-actions">
                      <button
                        ref={clearTriggerRef}
                        type="button"
                        className="btn btn-danger-outline btn-sm btn-block"
                        onClick={askClear}
                        disabled={clips.length === 0}
                      >
                        <Icon name="trash" className="h-4 w-4" />
                        Clear history…
                      </button>
                      <button
                        ref={resetRef}
                        type="button"
                        className="btn btn-secondary btn-sm btn-block"
                        onClick={resetDemo}
                      >
                        <Icon name="reset" className="h-4 w-4" />
                        Reset demo
                      </button>
                    </div>

                    <button
                      type="button"
                      className="btn btn-primary btn-sm btn-block settings-done"
                      onClick={closeSettings}
                    >
                      Back to history
                    </button>
                  </>
                )}
              </div>
            )}

            {view === "shelf" && notice && (
              <p className={`pop-notice ${notice.tone === "error" ? "is-error" : "is-ok"}`} role="status">
                <Icon name={notice.tone === "error" ? "info" : "check"} className="h-4 w-4 shrink-0" />
                <span>{notice.text}</span>
              </p>
            )}

            <div className="shelf-foot">
              <span>{view === "shelf" ? "Click an item to paste" : "Changes apply to this demo"}</span>
              <span className="shelf-count">
                {clips.length} / {limit}
              </span>
            </div>

            <p className="sr-only" aria-live="polite">
              {resultAnnounce}
            </p>
            <p className="sr-only" aria-live="polite">
              {actionAnnounce}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
