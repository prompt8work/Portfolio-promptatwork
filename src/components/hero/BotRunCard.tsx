import { Layers } from "lucide-react";
import HeroCardShell, { WellStep, type StepStatus } from "./HeroCardShell";

/**
 * Home hero card (context file §7): the WhatsApp agent PromptAtWork builds.
 * A service blueprint with an illustrative chat, not a client project. The
 * steps, chat and chip come from the Home page document ("Hero card" and
 * "Hero" groups in Studio); title, kicker, pill and progress from its
 * Circuit hero. The last-but-one step shows as running, the rest as done or
 * queued, as in the design.
 */
export default function BotRunCard({
  title,
  kicker,
  badge,
  customer,
  reply,
  steps,
  footer,
  progress,
  chip,
  compact = false,
}: {
  title?: string;
  kicker?: string;
  badge?: string;
  customer?: string;
  reply?: string;
  steps: { label: string; note?: string }[];
  footer?: string;
  progress?: number;
  chip?: { title?: string; meta?: string };
  compact?: boolean;
}) {
  const running = Math.max(0, steps.length - 2);
  const status = (i: number): StepStatus => (i < running ? "DONE" : i === running ? "RUNNING" : "QUEUED");
  const shown = compact ? steps.filter((_, i) => i !== 1 || steps.length < 4) : steps;

  return (
    <div className="relative">
      <HeroCardShell title={title} kicker={kicker} badge={badge} compact={compact}>
        <div className="ch-well" data-theme="dark">
          {(customer || reply) && (
            <div className="flex flex-col gap-2 p-2 pb-2.5 mb-1 border-b border-[var(--well-border)]" aria-label="Sample chat">
              {customer && <p className="ch-bubble ch-bubble--user">{customer}</p>}
              {reply && <p className="ch-bubble ch-bubble--bot">{reply}</p>}
            </div>
          )}
          <ol className="m-0 p-0 list-none flex flex-col gap-0.5" aria-label="Workflow steps">
            {shown.map((s) => {
              const i = steps.indexOf(s);
              return <WellStep key={s.label} label={s.label} meta={s.note} status={status(i)} />;
            })}
          </ol>
        </div>
        {!compact && progress !== undefined && (
          <div>
            <div className="flex justify-between gap-3 font-mono text-[10.5px] tracking-[0.05em] uppercase text-muted mb-1.5">
              <span>{footer}</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-[var(--border-subtle)] overflow-hidden">
              <div className="h-full rounded-full bg-linear-to-r from-accent-blue to-accent-violet" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
      </HeroCardShell>

      {!compact && chip?.title && (
        <div className="ch-glass absolute -left-11 -bottom-[26px] flex items-center gap-3 px-3.5 py-2.5 rounded-[14px]">
          <span className="w-9 h-9 rounded-[10px] grid place-items-center text-white bg-linear-to-br from-accent-blue to-accent-violet">
            <Layers className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-semibold">{chip.title}</span>
            {chip.meta && <span className="block font-mono text-[10.5px] tracking-[0.05em] uppercase text-muted">{chip.meta}</span>}
          </span>
        </div>
      )}
    </div>
  );
}
