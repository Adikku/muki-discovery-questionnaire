"use client";

import { useRef, useEffect, useLayoutEffect, useState, useCallback, memo } from "react";
import { useFormState } from "@/lib/form-state";
import { QuestionStep } from "@/app/components/QuestionStep";
import { ProgressStepper } from "@/app/components/ProgressStepper";
import type { Step } from "@/lib/questions";

const CARD_ANIM_DURATION_MS = 300;

function buildSubmitPayload(
  steps: Step[],
  answers: Record<string, string | string[]>
) {
  return { steps, answers };
}

type NavButtonsProps = {
  onPrev: () => void;
  onNext: () => void;
  onSubmit: () => void;
  isFirst: boolean;
  isLast: boolean;
  canGoNext: boolean;
  isAnimating: boolean;
  showProgress: boolean;
  currentIndex: number;
  formSteps: Step[];
  currentFormStepIndex: number;
  skippedForm: Set<string>;
  formAnsweredCount: number;
  onStepClick: (formIndex: number) => void;
  submitStatus: "idle" | "sending" | "success" | "error";
};

const NavButtons = memo(function NavButtons({
  onPrev,
  onNext,
  onSubmit,
  isFirst,
  isLast,
  canGoNext,
  isAnimating,
  showProgress,
  currentIndex,
  formSteps,
  currentFormStepIndex,
  skippedForm,
  formAnsweredCount,
  onStepClick,
  submitStatus,
}: NavButtonsProps) {
  return (
    <div className="flex flex-wrap gap-3 justify-between items-stretch w-full">
      <button
        type="button"
        onClick={onPrev}
        disabled={isFirst || isAnimating}
        className="min-h-[44px] min-w-[44px] px-4 py-2 rounded-lg font-medium bg-neutral-700 text-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-600 touch-manipulation shrink-0"
        aria-label="Previous question"
      >
        Back
      </button>
      {showProgress && currentIndex >= 2 ? (
        <div className="flex-1 flex justify-center min-w-0 px-2">
          <ProgressStepper
            steps={formSteps}
            currentIndex={currentFormStepIndex}
            skipped={skippedForm}
            answeredCount={formAnsweredCount}
            onStepClick={onStepClick}
          />
        </div>
      ) : (
        <div className="flex-1 min-w-0" aria-hidden />
      )}
      {!isLast ? (
        <button
          type="button"
          onClick={onNext}
          disabled={!canGoNext || isAnimating}
          className="min-h-[44px] px-4 py-2 rounded-lg font-medium bg-neutral-100 text-neutral-900 hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation shrink-0"
          aria-label="Next question"
        >
          Next
        </button>
      ) : (
        <button
          type="button"
          onClick={onSubmit}
          disabled={submitStatus === "sending"}
          className="min-h-[44px] px-4 py-2 rounded-lg font-medium bg-neutral-100 text-neutral-900 hover:bg-neutral-200 disabled:opacity-70 touch-manipulation shrink-0"
          aria-label="Submit form"
        >
          {submitStatus === "sending" ? "Sending…" : "Submit"}
        </button>
      )}
    </div>
  );
});

export default function Home() {
  const {
    steps,
    formSteps,
    showProgress,
    currentFormStepIndex,
    currentIndex,
    currentStep,
    answers,
    setAnswer,
    goNext,
    goPrev,
    goToFormStep,
    skippedForm,
    formAnsweredCount,
    isFirst,
    isLast,
    canGoNext,
  } = useFormState();

  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const questionRef = useRef<HTMLDivElement>(null);

  const [animPhase, setAnimPhase] = useState<"idle" | "exiting" | "entering">("idle");
  const [animDirection, setAnimDirection] = useState<"forward" | "back">("forward");
  const [enterActive, setEnterActive] = useState(false);
  const runNextRef = useRef<() => void>(() => {});
  const runPrevRef = useRef<() => void>(() => {});

  useLayoutEffect(() => {
    if (animPhase !== "entering") return;
    const frame = requestAnimationFrame(() => setEnterActive(true));
    return () => cancelAnimationFrame(frame);
  }, [animPhase]);

  useEffect(() => {
    if (animPhase !== "idle") return;
    questionRef.current?.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea, [type=radio]")?.focus();
  }, [currentIndex, animPhase]);

  const runNext = useCallback(() => {
    setAnimDirection("forward");
    setAnimPhase("exiting");
    setTimeout(() => {
      goNext();
      setEnterActive(false);
      setAnimPhase("entering");
      setTimeout(() => setAnimPhase("idle"), CARD_ANIM_DURATION_MS);
    }, CARD_ANIM_DURATION_MS);
  }, [goNext]);

  const runPrev = useCallback(() => {
    setAnimDirection("back");
    setAnimPhase("exiting");
    setTimeout(() => {
      goPrev();
      setEnterActive(false);
      setAnimPhase("entering");
      setTimeout(() => setAnimPhase("idle"), CARD_ANIM_DURATION_MS);
    }, CARD_ANIM_DURATION_MS);
  }, [goPrev]);

  runNextRef.current = runNext;
  runPrevRef.current = runPrev;

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (animPhase !== "idle") return;
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;
      if (e.key === "ArrowRight") {
        if (!isLast && canGoNext) {
          e.preventDefault();
          runNextRef.current();
        }
      } else if (e.key === "ArrowLeft") {
        if (!isFirst) {
          e.preventDefault();
          runPrevRef.current();
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [animPhase, isFirst, isLast, canGoNext]);

  const handleSubmit = useCallback(async () => {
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
      if (typeof window !== "undefined") {
        try {
          localStorage.removeItem("discovery-form");
        } catch {
          // ignore
        }
      }
    } catch (err) {
      setSubmitStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Something went wrong");
    }
  }, [steps, answers]);

  if (submitStatus === "success") {
    return (
      <main className="min-h-screen flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-xl text-center">
          <h1 className="text-xl font-semibold text-neutral-100 mb-2">
            Thank you
          </h1>
          <p className="text-neutral-400">
            Your answers have been submitted. We&apos;ll be in touch.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-xl flex flex-col gap-6">
        <header className="text-center">
          <h1 className="text-xl sm:text-2xl font-semibold text-neutral-100">
            Discovery questionnaire
          </h1>
        </header>

        <div className="w-full overflow-hidden">
          <section
            key={currentStep?.id ?? "none"}
            ref={questionRef}
            className={`rounded-xl border border-neutral-700 bg-neutral-800 p-4 sm:p-6 shadow-sm transition-[transform,opacity] duration-300 ease-out ${
              animPhase === "idle"
                ? "translate-x-0 opacity-100"
                : animPhase === "exiting"
                  ? animDirection === "forward"
                    ? "-translate-x-full opacity-0"
                    : "translate-x-full opacity-0"
                  : animPhase === "entering"
                    ? animDirection === "forward"
                      ? enterActive
                        ? "translate-x-0 opacity-100"
                        : "translate-x-full opacity-0"
                      : enterActive
                        ? "translate-x-0 opacity-100"
                        : "-translate-x-full opacity-0"
                    : ""
            }`}
            aria-live="polite"
            aria-label={
              showProgress
                ? `Question ${currentFormStepIndex + 1} of ${formSteps.length}`
                : `Question ${currentIndex + 1} of ${steps.length}`
            }
          >
            {currentStep ? (
              <>
                {"sectionTitle" in currentStep && currentStep.sectionTitle && (
                  <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400 mb-3">
                    {currentStep.sectionTitle}
                  </p>
                )}
                <QuestionStep
                  step={currentStep}
                  value={answers[currentStep.id]}
                  onChange={(value) => setAnswer(currentStep.id, value)}
                  autoFocus
                />
              </>
            ) : null}
          </section>
        </div>

        <NavButtons
          onPrev={runPrev}
          onNext={runNext}
          onSubmit={handleSubmit}
          isFirst={isFirst}
          isLast={isLast}
          canGoNext={canGoNext}
          isAnimating={animPhase !== "idle"}
          showProgress={showProgress}
          currentIndex={currentIndex}
          formSteps={formSteps}
          currentFormStepIndex={currentFormStepIndex}
          skippedForm={skippedForm}
          formAnsweredCount={formAnsweredCount}
          onStepClick={goToFormStep}
          submitStatus={submitStatus}
        />

        {submitStatus === "error" && (
          <p className="text-red-400 text-sm" role="alert">
            {errorMessage}
          </p>
        )}
      </div>
    </main>
  );
}
