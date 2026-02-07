"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getSteps, questionsConfig, type Step } from "@/lib/questions";

const STORAGE_KEY = "discovery-form";

export type Answers = Record<string, string | string[]>;

function loadPersisted(): { answers: Answers; currentIndex: number; skippedIds: string[] } {
  if (typeof window === "undefined") return { answers: {}, currentIndex: 0, skippedIds: [] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { answers: {}, currentIndex: 0, skippedIds: [] };
    const data = JSON.parse(raw);
    const answers = data.answers && typeof data.answers === "object" ? data.answers : {};
    const currentIndex = typeof data.currentIndex === "number" ? data.currentIndex : 0;
    const skippedIds = Array.isArray(data.skippedIds) ? data.skippedIds : [];
    return { answers, currentIndex, skippedIds };
  } catch {
    return { answers: {}, currentIndex: 0, skippedIds: [] };
  }
}

function savePersisted(answers: Answers, currentIndex: number, skippedIds: string[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ answers, currentIndex, skippedIds })
    );
  } catch {
    // ignore
  }
}

function hasAnswer(answers: Answers, stepId: string): boolean {
  const v = answers[stepId];
  if (v === undefined || v === "") return false;
  if (Array.isArray(v)) return v.length > 0;
  return true;
}

export function useFormState() {
  const [answers, setAnswersState] = useState<Answers>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [skippedIds, setSkippedIds] = useState<string[]>([]);
  const hasLoadedFromStorage = useRef(false);
  const hasUserInteracted = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined" || hasLoadedFromStorage.current) return;
    hasLoadedFromStorage.current = true;
    const { answers: a, currentIndex: c, skippedIds: s } = loadPersisted();
    setAnswersState(a);
    setCurrentIndex(c);
    setSkippedIds(s);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !hasUserInteracted.current) return;
    savePersisted(answers, currentIndex, skippedIds);
  }, [answers, currentIndex, skippedIds]);

  const steps = useMemo(() => {
    const industry =
      typeof answers["industry"] === "string" ? answers["industry"] : undefined;
    const stage =
      typeof answers["stage"] === "string" ? answers["stage"] : undefined;
    return getSteps(industry, stage, questionsConfig);
  }, [answers["industry"], answers["stage"]]);

  /** Steps shown in progress (fixed + industry + stage branches only; excludes industry & stage questions) */
  const formSteps = useMemo(() => steps.slice(2), [steps]);
  const showProgress = !!answers["industry"] && !!answers["stage"];

  useEffect(() => {
    setCurrentIndex((i) => Math.min(i, Math.max(0, steps.length - 1)));
  }, [steps.length]);

  useEffect(() => {
    savePersisted(answers, currentIndex, skippedIds);
  }, [answers, currentIndex, skippedIds]);

  const addSkipped = useCallback((stepId: string) => {
    setSkippedIds((prev) => (prev.includes(stepId) ? prev : [...prev, stepId]));
  }, []);

  const removeSkipped = useCallback((stepId: string) => {
    setSkippedIds((prev) => prev.filter((id) => id !== stepId));
  }, []);

  const setAnswer = useCallback(
    (stepId: string, value: string | string[]) => {
      hasUserInteracted.current = true;
      setAnswersState((prev) => ({ ...prev, [stepId]: value }));
      const filled =
        value !== undefined &&
        value !== "" &&
        (Array.isArray(value) ? value.length > 0 : true);
      if (filled) removeSkipped(stepId);
    },
    [removeSkipped]
  );

  const navigate = useCallback(
    (nextIndex: number) => {
      hasUserInteracted.current = true;
      const current = steps[currentIndex];
      if (current && !hasAnswer(answers, current.id)) {
        addSkipped(current.id);
      }
      setCurrentIndex(nextIndex);
    },
    [steps, currentIndex, answers, addSkipped]
  );

  const goNext = useCallback(() => {
    const next = Math.min(currentIndex + 1, steps.length - 1);
    navigate(next);
  }, [currentIndex, steps.length, navigate]);

  const goPrev = useCallback(() => {
    navigate(Math.max(currentIndex - 1, 0));
  }, [currentIndex, navigate]);

  const goToStep = useCallback(
    (index: number) => {
      navigate(Math.max(0, Math.min(index, steps.length - 1)));
    },
    [steps.length, navigate]
  );

  /** Jump to a form step by index (0 = first question after industry/stage). Only valid when showProgress. */
  const goToFormStep = useCallback(
    (formIndex: number) => {
      const next = 2 + Math.max(0, Math.min(formIndex, formSteps.length - 1));
      navigate(next);
    },
    [formSteps.length, navigate]
  );

  const skippedIdsSet = useMemo(() => new Set(skippedIds), [skippedIds]);

  /** Only form steps that the user has explicitly skipped (left without answering) */
  const skippedForm = useMemo(() => {
    const set = new Set<string>();
    formSteps.forEach((s) => {
      if (skippedIdsSet.has(s.id)) set.add(s.id);
    });
    return set;
  }, [formSteps, skippedIdsSet]);

  const answeredCount = useMemo(() => {
    let n = 0;
    steps.forEach((s) => {
      if (hasAnswer(answers, s.id)) n++;
    });
    return n;
  }, [steps, answers]);

  const formAnsweredCount = useMemo(() => {
    let n = 0;
    formSteps.forEach((s) => {
      if (hasAnswer(answers, s.id)) n++;
    });
    return n;
  }, [formSteps, answers]);

  const progress = steps.length ? answeredCount / steps.length : 0;
  const currentFormStepIndex =
    currentIndex <= 1 ? 0 : Math.min(currentIndex - 2, formSteps.length - 1);

  const currentStep = steps[currentIndex] ?? null;
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === steps.length - 1;

  const canGoNext = useMemo(() => {
    if (currentIndex === 0) return hasAnswer(answers, "industry");
    if (currentIndex === 1) return hasAnswer(answers, "stage");
    return true;
  }, [currentIndex, answers]);

  return {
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
    goToStep,
    goToFormStep,
    skippedForm,
    answeredCount,
    formAnsweredCount,
    totalSteps: steps.length,
    progress,
    isFirst,
    isLast,
    canGoNext,
  };
}
