"use client";

import { useState } from "react";
import type { Step } from "@/lib/questions";

interface ProgressStepperProps {
  steps: Step[];
  currentIndex: number;
  skipped: Set<string>;
  onStepClick: (index: number) => void;
}

function stepLabel(step: Step): string {
  return step.label ?? step.question;
}

export function ProgressStepper({
  steps,
  currentIndex,
  skipped,
  onStepClick,
}: ProgressStepperProps) {
  const [listOpen, setListOpen] = useState(false);
  return (
    <nav aria-label="Form progress" className="w-full">
      <p className="text-sm text-neutral-600 mb-2">
        Step {currentIndex + 1} of {steps.length}
      </p>
      <div className="flex gap-1 flex-wrap">
        {steps.map((step, i) => {
          const isCurrent = i === currentIndex;
          const isSkipped = skipped.has(step.id);
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onStepClick(i)}
              aria-current={isCurrent ? "step" : undefined}
              aria-label={`${stepLabel(step)}${isSkipped ? ", skipped" : ""}`}
              className={`
                min-w-[44px] min-h-[44px] rounded-lg text-sm font-medium touch-manipulation
                ${isCurrent ? "bg-neutral-900 text-white ring-2 ring-offset-2 ring-neutral-900" : ""}
                ${!isCurrent && isSkipped ? "bg-amber-100 text-amber-800 border border-amber-300" : ""}
                ${!isCurrent && !isSkipped ? "bg-neutral-200 text-neutral-700 hover:bg-neutral-300" : ""}
              `}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <p className="text-sm text-neutral-500 mt-2">
        {steps.length - skipped.size} of {steps.length} answered
      </p>
      <details
        className="mt-2 sm:mt-3"
        open={listOpen}
        onToggle={(e) => {
          const el = e.target as HTMLDetailsElement;
          if (el.tagName === "DETAILS") setListOpen(el.open);
        }}
      >
        <summary className="text-sm font-medium text-neutral-600 cursor-pointer hover:text-neutral-900 list-none touch-manipulation min-h-[44px] flex items-center">
          <span className="inline-block w-4 h-4 mr-1" aria-hidden>{listOpen ? "−" : "+"}</span>
          View all steps
        </summary>
        <ul className="mt-2 space-y-1 text-sm text-neutral-600 pl-5">
          {steps.map((step, i) => {
            const isCurrent = i === currentIndex;
            const isSkipped = skipped.has(step.id);
            return (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => {
                    onStepClick(i);
                    setListOpen(false);
                  }}
                  className={`text-left w-full py-1.5 px-2 rounded touch-manipulation min-h-[44px] flex items-center ${
                    isCurrent ? "font-medium text-neutral-900 bg-neutral-100" : "hover:bg-neutral-100"
                  }`}
                >
                  <span className="mr-2 text-neutral-400">{i + 1}.</span>
                  {stepLabel(step)}
                  {isSkipped && (
                    <span className="ml-2 text-amber-600 text-xs">(skipped)</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </details>
    </nav>
  );
}
