"use client";

import type { Step, SingleChoiceStep, TextStep, TextareaStep } from "@/lib/questions";
import type { Answers } from "@/lib/form-state";

interface QuestionStepProps {
  step: Step;
  value: string | string[] | undefined;
  onChange: (value: string | string[]) => void;
  autoFocus?: boolean;
}

function SingleChoiceQuestion({
  step,
  value,
  onChange,
  autoFocus,
}: QuestionStepProps & { step: SingleChoiceStep }) {
  const current = typeof value === "string" ? value : undefined;
  return (
    <fieldset className="space-y-3">
      <legend className="text-lg font-medium text-neutral-900 sr-only">
        {step.question}
      </legend>
      <p className="text-lg font-medium text-neutral-900" aria-hidden>
        {step.question}
      </p>
      <div className="flex flex-col gap-2" role="radiogroup" aria-label={step.question}>
        {step.options.map((opt) => (
          <label
            key={opt.value}
            className="flex items-center gap-3 p-3 rounded-lg border border-neutral-200 bg-white cursor-pointer hover:bg-neutral-50 min-h-[44px] touch-manipulation"
          >
            <input
              type="radio"
              name={step.id}
              value={opt.value}
              checked={current === opt.value}
              onChange={() => onChange(opt.value)}
              className="w-4 h-4 text-neutral-700"
              autoFocus={autoFocus}
            />
            <span className="text-neutral-800">{opt.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function TextQuestion({
  step,
  value,
  onChange,
  autoFocus,
}: QuestionStepProps & { step: TextStep }) {
  const v = typeof value === "string" ? value : "";
  return (
    <div className="space-y-2">
      <label htmlFor={step.id} className="block text-lg font-medium text-neutral-900">
        {step.question}
      </label>
      <input
        id={step.id}
        type="text"
        value={v}
        onChange={(e) => onChange(e.target.value)}
        placeholder={step.placeholder}
        className="w-full px-3 py-3 rounded-lg border border-neutral-200 bg-white text-neutral-900 placeholder-neutral-400 min-h-[44px]"
        autoFocus={autoFocus}
        autoComplete="off"
      />
    </div>
  );
}

function TextareaQuestion({
  step,
  value,
  onChange,
  autoFocus,
}: QuestionStepProps & { step: TextareaStep }) {
  const v = typeof value === "string" ? value : "";
  return (
    <div className="space-y-2">
      <label htmlFor={step.id} className="block text-lg font-medium text-neutral-900">
        {step.question}
      </label>
      <textarea
        id={step.id}
        value={v}
        onChange={(e) => onChange(e.target.value)}
        placeholder={step.placeholder}
        rows={4}
        className="w-full px-3 py-3 rounded-lg border border-neutral-200 bg-white text-neutral-900 placeholder-neutral-400 resize-y min-h-[44px]"
        autoFocus={autoFocus}
      />
    </div>
  );
}

export function QuestionStep(props: QuestionStepProps) {
  const { step } = props;
  if (step.type === "single-choice") {
    return <SingleChoiceQuestion {...props} step={step} />;
  }
  if (step.type === "text") {
    return <TextQuestion {...props} step={step} />;
  }
  if (step.type === "textarea") {
    return <TextareaQuestion {...props} step={step} />;
  }
  return null;
}
