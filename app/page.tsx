"use client";

import { useRef, useEffect, useState } from "react";
import { useFormState } from "@/lib/form-state";
import { QuestionStep } from "@/app/components/QuestionStep";
import { ProgressStepper } from "@/app/components/ProgressStepper";
import type { Step } from "@/lib/questions";

function buildSubmitPayload(
  steps: Step[],
  answers: Record<string, string | string[]>
) {
  return { steps, answers };
}

export default function Home() {
  const {
    steps,
    currentIndex,
    currentStep,
    answers,
    setAnswer,
    goNext,
    goPrev,
    goToStep,
    skipped,
    isFirst,
    isLast,
  } = useFormState();

  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const questionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    questionRef.current?.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea, [type=radio]")?.focus();
  }, [currentIndex]);

  const handleSubmit = async () => {
    setSubmitStatus("sending");
    setErrorMessage("");
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildSubmitPayload(steps, answers)),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitStatus("error");
        setErrorMessage(data.error ?? `Request failed (${res.status})`);
        return;
      }
      setSubmitStatus("success");
    } catch (err) {
      setSubmitStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  if (submitStatus === "success") {
    return (
      <main className="min-h-screen flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-xl text-center">
          <h1 className="text-xl font-semibold text-neutral-900 mb-2">
            Thank you
          </h1>
          <p className="text-neutral-600">
            Your answers have been submitted. We&apos;ll be in touch.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center p-4 sm:p-6">
      <div className="w-full max-w-xl flex flex-col gap-6">
        <header className="text-center">
          <h1 className="text-xl sm:text-2xl font-semibold text-neutral-900">
            Discovery questionnaire
          </h1>
        </header>

        <ProgressStepper
          steps={steps}
          currentIndex={currentIndex}
          skipped={skipped}
          onStepClick={goToStep}
        />

        <section
          ref={questionRef}
          className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-6 shadow-sm"
          aria-live="polite"
          aria-label={`Question ${currentIndex + 1} of ${steps.length}`}
        >
          {currentStep ? (
            <QuestionStep
              step={currentStep}
              value={answers[currentStep.id]}
              onChange={(value) => setAnswer(currentStep.id, value)}
              autoFocus
            />
          ) : null}
        </section>

        <div className="flex flex-wrap gap-3 justify-between items-center">
          <button
            type="button"
            onClick={goPrev}
            disabled={isFirst}
            className="min-h-[44px] min-w-[44px] px-4 py-2 rounded-lg font-medium bg-neutral-200 text-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-300 touch-manipulation"
            aria-label="Previous question"
          >
            Back
          </button>
          {!isLast ? (
            <button
              type="button"
              onClick={goNext}
              className="min-h-[44px] px-4 py-2 rounded-lg font-medium bg-neutral-900 text-white hover:bg-neutral-800 touch-manipulation"
              aria-label="Next question"
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitStatus === "sending"}
              className="min-h-[44px] px-4 py-2 rounded-lg font-medium bg-neutral-900 text-white hover:bg-neutral-800 disabled:opacity-70 touch-manipulation"
              aria-label="Submit form"
            >
              {submitStatus === "sending" ? "Sending…" : "Submit"}
            </button>
          )}
        </div>

        {submitStatus === "error" && (
          <p className="text-red-600 text-sm" role="alert">
            {errorMessage}
          </p>
        )}
      </div>
    </main>
  );
}
