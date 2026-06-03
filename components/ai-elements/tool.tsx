"use client";

import { useState } from "react";
import {
  CheckCircle2Icon,
  ChevronDownIcon,
  CircleDashedIcon,
  WrenchIcon,
  XCircleIcon,
} from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

type ToolState =
  | "input-streaming"
  | "input-available"
  | "approval-requested"
  | "approval-responded"
  | "output-available"
  | "output-error"
  | "output-denied";

export type ToolPartProps = {
  /** Tool name, e.g. "weatherTool" */
  name: string;
  state: ToolState;
  input?: unknown;
  output?: unknown;
  errorText?: string;
};

const STATE_META: Record<
  ToolState,
  { label: string; icon: React.ReactNode }
> = {
  "input-streaming": {
    label: "Preparing",
    icon: <Spinner className="size-3.5 text-muted-foreground" />,
  },
  "input-available": {
    label: "Running",
    icon: <Spinner className="size-3.5 text-muted-foreground" />,
  },
  "approval-requested": {
    label: "Awaiting approval",
    icon: <CircleDashedIcon className="size-3.5 animate-pulse text-amber-500" />,
  },
  "approval-responded": {
    label: "Running",
    icon: <Spinner className="size-3.5 text-muted-foreground" />,
  },
  "output-available": {
    label: "Completed",
    icon: <CheckCircle2Icon className="size-3.5 text-emerald-500" />,
  },
  "output-error": {
    label: "Failed",
    icon: <XCircleIcon className="size-3.5 text-destructive" />,
  },
  "output-denied": {
    label: "Denied",
    icon: <XCircleIcon className="size-3.5 text-destructive" />,
  },
};

function prettyJson(value: unknown): string {
  if (value === undefined) return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function CodeBlock({ label, value }: { label: string; value: unknown }) {
  const text = prettyJson(value);
  if (!text) return null;
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <pre className="overflow-x-auto rounded-md bg-muted/60 p-3 text-xs leading-relaxed text-foreground">
        <code>{text}</code>
      </pre>
    </div>
  );
}

export function ToolPart({
  name,
  state,
  input,
  output,
  errorText,
}: ToolPartProps) {
  const isRunning = state === "input-streaming" || state === "input-available";
  const [open, setOpen] = useState(false);
  const meta = STATE_META[state];

  return (
    <div className="w-full overflow-hidden rounded-lg border border-border bg-card/50">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left transition-colors hover:bg-muted/50"
      >
        <WrenchIcon className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="font-mono text-sm font-medium text-foreground">
          {name}
        </span>
        <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
          {meta.icon}
          {meta.label}
        </span>
        <ChevronDownIcon
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {open ? (
        <div className="flex flex-col gap-3 border-t border-border px-3 py-3">
          <CodeBlock label="Input" value={input} />
          {state === "output-error" ? (
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Error
              </span>
              <pre className="overflow-x-auto rounded-md bg-destructive/10 p-3 text-xs leading-relaxed text-destructive">
                <code>{errorText ?? "Unknown error"}</code>
              </pre>
            </div>
          ) : state === "output-available" ? (
            <CodeBlock label="Output" value={output} />
          ) : (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <CircleDashedIcon className="size-3.5 animate-pulse" />
              Waiting for result…
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
