"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { Step } from "@/lib/questions";

interface ProgressStepperProps {
  steps: Step[];
  currentIndex: number;
  skipped: Set<string>;
  answeredCount: number;
  onStepClick: (index: number) => void;
}

function stepLabel(step: Step): string {
  return step.label ?? step.question;
}

/** Group steps by sectionTitle, preserving each step's flat index for onStepClick */
function groupStepsBySection(steps: Step[]): { sectionTitle: string; entries: { step: Step; index: number }[] }[] {
  const map = new Map<string, { step: Step; index: number }[]>();
  steps.forEach((step, index) => {
    const title = step.sectionTitle ?? "Other";
    if (!map.has(title)) map.set(title, []);
    map.get(title)!.push({ step, index });
  });
  return Array.from(map.entries()).map(([sectionTitle, entries]) => ({ sectionTitle, entries }));
}

export function ProgressStepper({
  steps,
  currentIndex,
  skipped,
  answeredCount,
  onStepClick,
}: ProgressStepperProps) {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const grouped = useMemo(() => groupStepsBySection(steps), [steps]);

  useEffect(() => {
    if (!popoverOpen) return;
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        popoverRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      )
        return;
      setPopoverOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [popoverOpen]);

  const progressPercent = steps.length > 0 ? ((currentIndex + 1) / steps.length) * 100 : 0;

  return (
    <nav aria-label="Form progress" className="w-full flex flex-col items-center min-w-0 relative">
      <div className="w-full h-2 rounded-full bg-neutral-700 overflow-hidden mb-3" role="progressbar" aria-valuenow={currentIndex + 1} aria-valuemin={1} aria-valuemax={steps.length} aria-label={`Step ${currentIndex + 1} of ${steps.length}`}>
        <div
          className="h-full rounded-full bg-teal-400 transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
      <div className="relative">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setPopoverOpen((open) => !open)}
          className="text-sm font-medium text-neutral-400 hover:text-neutral-100 touch-manipulation min-h-[44px] px-3 py-2 rounded-lg border border-neutral-600 bg-neutral-800 hover:bg-neutral-700 flex items-center justify-center gap-1.5"
          aria-expanded={popoverOpen}
          aria-haspopup="dialog"
        >
          View all <span className="font-normal text-neutral-500">({steps.length} steps)</span>
        </button>
        {popoverOpen && (
          <div
            ref={popoverRef}
            role="dialog"
            aria-label="All steps"
            className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-[min(90vw,480px)] max-h-[65vh] overflow-auto rounded-xl border border-neutral-700 bg-neutral-800 shadow-lg pt-6 pb-3 z-50"
          >
            <div className="px-3">
              {grouped.map(({ sectionTitle, entries }, groupIndex) => (
                <Fragment key={sectionTitle}>
                  {groupIndex > 0 && (
                    <hr className="my-6 border-0 border-t border-neutral-700" />
                  )}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400 mb-1.5 px-2">
                      {sectionTitle}
                    </p>
                  <ul className="space-y-1 text-sm text-neutral-400">
                    {entries.map(({ step, index }) => {
                      const isCurrentStep = index === currentIndex;
                      const isSkippedStep = skipped.has(step.id);
                      return (
                        <li key={step.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onStepClick(index);
                              setPopoverOpen(false);
                            }}
                            className={`text-left w-full py-1.5 px-2 rounded touch-manipulation min-h-[44px] flex flex-col items-start gap-0.5 ${
                              isCurrentStep ? "font-medium text-neutral-100 bg-neutral-900" : "hover:bg-neutral-900"
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              {stepLabel(step)}
                              {isSkippedStep && (
                                <span className="text-amber-400 text-xs">(skipped)</span>
                              )}
                            </span>
                            {step.label && step.question && (
                              <span className="text-xs text-neutral-500 font-normal block pr-1">
                                {step.question}
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
