import { Fragment, useEffect, useRef, useState } from "react";
import { copyText } from "../lib/clipboard";
import { Icon } from "./Icon";

type CodeBlockProps = {
  label: string;
  code: string;
  className?: string;
};

type CopyState = "idle" | "ok" | "error";

export function CodeBlock({ label, code, className = "" }: CodeBlockProps) {
  const [state, setState] = useState<CopyState>("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const handleCopy = async () => {
    const result = await copyText(code);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    if (result.ok) {
      setState("ok");
      timerRef.current = window.setTimeout(() => setState("idle"), 5000);
    } else {
      setState("error");
    }
  };

  return (
    <div className={`code-block on-dark ${className}`}>
      <div className="code-block-head">
        <span className="code-block-label">{label}</span>
        <button
          type="button"
          className="code-copy"
          onClick={() => {
            void handleCopy();
          }}
          aria-label={state === "ok" ? `${label}: copied to clipboard` : `Copy ${label} to clipboard`}
        >
          <Icon name={state === "ok" ? "check" : "copy"} className="h-4 w-4" />
          <span>{state === "ok" ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="code-pre">
        <code>
          {code.split(/(\s+)/).map((part, index) => {
            if (/^\s*$/.test(part)) return <Fragment key={index}>{part}</Fragment>;
            if (part.length <= 20) {
              return (
                <span key={index} className="code-token">
                  {part}
                </span>
              );
            }
            // Long paths wrap after /; slash-free tokens may also wrap after dots.
            const pieces = part.includes("/")
              ? (part.match(/[^/]+[/]*|[/]+/g) ?? [part])
              : (part.match(/[^/.]+[/.]*|[/.]+/g) ?? [part]);
            return (
              <span key={index} className="code-token-break">
                {pieces.map((piece, pieceIndex) => (
                  <Fragment key={pieceIndex}>
                    {piece}
                    {pieceIndex < pieces.length - 1 && <wbr />}
                  </Fragment>
                ))}
              </span>
            );
          })}
        </code>
      </pre>
      <p
        className={`code-feedback ${state === "ok" ? "is-ok" : ""} ${state === "error" ? "is-error" : ""}`}
        role="status"
        aria-live="polite"
      >
        {state === "ok" && "Copied to your clipboard."}
        {state === "error" &&
          "Couldn't copy: this browser blocked clipboard access. Select the command above and copy it manually, or allow clipboard access for this site and try again."}
      </p>
    </div>
  );
}
