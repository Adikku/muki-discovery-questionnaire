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
      <legend className="text-lg font-medium text-neutral-100 sr-only">
        {step.question}
      </legend>
      <p className="text-xl font-medium text-neutral-100" aria-hidden>
        {step.question}
      </p>
      {step.description && (
        <p className="text-sm text-neutral-500 italic" aria-hidden>
          {step.description}
        </p>
      )}
      <div className="flex flex-col gap-2" role="radiogroup" aria-label={step.question}>
        {step.options.map((opt) => (
          <label
            key={opt.value}
            className="flex items-center gap-3 p-3 rounded-lg border border-neutral-900 bg-neutral-900 cursor-pointer hover:bg-neutral-700 min-h-[44px] touch-manipulation"
          >
            <input
              type="radio"
              name={step.id}
              value={opt.value}
              checked={current === opt.value}
              onChange={() => onChange(opt.value)}
              className="w-4 h-4 accent-teal-500"
              autoFocus={autoFocus}
            />
            <span className="text-neutral-200">{opt.label}</span>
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
      <label htmlFor={step.id} className="block text-2xl font-medium text-neutral-100">
        {step.question}
      </label>
      {step.description && (
        <p className="text-base text-neutral-500 italic">{step.description}</p>
      )}
      <input
        id={step.id}
        type="text"
        value={v}
        onChange={(e) => onChange(e.target.value)}
        placeholder={step.placeholder}
        className="w-full px-3 py-3 rounded-lg border border-neutral-600 bg-neutral-800 text-neutral-100 placeholder-neutral-500 min-h-[44px]"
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
      <label htmlFor={step.id} className="block text-2xl font-medium text-neutral-100 mt-[32px] mb-[8px]">
        {step.question}
      </label>
      {step.description && (
        <p className="text-base text-neutral-500 italic">{step.description}</p>
      )}
      <textarea
        id={step.id}
        value={v}
        onChange={(e) => onChange(e.target.value)}
        placeholder={step.placeholder}
        rows={4}
        className="w-full px-3 py-3 rounded-lg border border-neutral-900 bg-neutral-900 text-neutral-100 placeholder-neutral-500 resize-y min-h-[44px]"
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
