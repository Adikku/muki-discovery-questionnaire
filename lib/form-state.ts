"use client";

import { useCallback, useMemo, useState } from "react";
import {
  getStepsForPath,
  questionsConfig,
  type Step,
} from "@/lib/questions";

export type Answers = Record<string, string | string[]>;

export function useFormState() {
  const [pathAnswer, setPathAnswer] = useState<string | undefined>(undefined);
  const [answers, setAnswersState] = useState<Answers>({});
  const [currentIndex, setCurrentIndex] = useState(0);

  const steps = useMemo(
    () => getStepsForPath(pathAnswer, questionsConfig),
    [pathAnswer]
  );

  const setAnswer = useCallback((stepId: string, value: string | string[]) => {
    setAnswersState((prev) => ({ ...prev, [stepId]: value }));
    if (stepId === questionsConfig.initial.id && typeof value === "string") {
      setPathAnswer(value);
    }
  }, []);

  const goNext = useCallback(() => {
    setCurrentIndex((i) => Math.min(i + 1, steps.length - 1));
  }, [steps.length]);

  const goPrev = useCallback(() => {
    setCurrentIndex((i) => Math.max(i - 1, 0));
  }, []);

  const goToStep = useCallback(
    (index: number) => {
      setCurrentIndex(Math.max(0, Math.min(index, steps.length - 1)));
    },
    [steps.length]
  );

  const skipped = useMemo(() => {
    const set = new Set<string>();
    steps.forEach((s) => {
      const v = answers[s.id];
      if (v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) {
        set.add(s.id);
      }
    });
    return set;
  }, [steps, answers]);

  const answeredCount = steps.length - skipped.size;
  const progress = steps.length ? answeredCount / steps.length : 0;

  const currentStep = steps[currentIndex] ?? null;
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === steps.length - 1;

  return {
    steps,
    currentIndex,
    currentStep,
    answers,
    setAnswer,
    goNext,
    goPrev,
    goToStep,
    skipped,
    answeredCount,
    totalSteps: steps.length,
    progress,
    isFirst,
    isLast,
  };
}
