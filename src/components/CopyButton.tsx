"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

interface CopyButtonProps {
  value: string;
  children?: ReactNode;
  label?: string;
  title?: string;
  variant?: "chip" | "button";
}

const VARIANTS = {
  chip: "rounded-sm border border-rule px-1.5 py-0.5 font-mono text-xs text-ink-2 hover:border-strong hover:text-ink",
  button:
    "rounded-sm border border-strong px-2.5 py-1 text-xs font-medium text-ink hover:bg-sunk",
} as const;

export function CopyButton({
  value,
  children,
  label = "Copy",
  title,
  variant = "chip",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1400);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        title={title ?? label}
        className={`inline-flex items-center gap-1.5 transition-colors ${VARIANTS[variant]}`}
      >
        {children ?? (copied ? "Copied" : label)}
        {copied ? (
          <Check className="size-3.5 text-ok" />
        ) : (
          <Copy className="size-3.5 opacity-60" />
        )}
      </button>
      <span role="status" className="sr-only">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </>
  );
}
