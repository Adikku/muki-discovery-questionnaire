/**
 * Question config: initial option (branching), fixed steps, and branch blocks.
 * Flattened steps are built at runtime from the initial answer.
 */

export type QuestionType = "single-choice" | "text" | "textarea";

export interface BaseStep {
  id: string;
  type: QuestionType;
  question: string;
  /** Short label for progress list (optional; falls back to question) */
  label?: string;
}

export interface SingleChoiceStep extends BaseStep {
  type: "single-choice";
  options: { value: string; label: string }[];
  /** Key in step: answer value -> branch ID. Only one branch block is appended. */
  branchKey?: string;
}

export interface TextStep extends BaseStep {
  type: "text";
  placeholder?: string;
}

export interface TextareaStep extends BaseStep {
  type: "textarea";
  placeholder?: string;
}

export type Step = SingleChoiceStep | TextStep | TextareaStep;

/** Branch ID -> extra steps shown only when that option is chosen */
export type BranchMap = Record<string, Step[]>;

/** Config: initial question (with branchKey), fixed steps, and branch blocks */
export interface QuestionsConfig {
  /** First question: single-choice; its answer selects which branch to append */
  initial: SingleChoiceStep;
  /** Steps shown to everyone after the initial question */
  fixed: Step[];
  /** Branch ID -> steps to append after fixed (selected by initial answer) */
  branches: BranchMap;
}

export const questionsConfig: QuestionsConfig = {
  initial: {
    id: "path",
    type: "single-choice",
    question: "What best describes you?",
    label: "Path",
    options: [
      { value: "founder", label: "Founder / building a product" },
      { value: "team", label: "Part of a team or company" },
      { value: "exploring", label: "Just exploring" },
    ],
    branchKey: "path",
  },
  fixed: [
    {
      id: "name",
      type: "text",
      question: "What should we call you?",
      label: "Name",
      placeholder: "Your name or nickname",
    },
    {
      id: "email",
      type: "text",
      question: "What's your email?",
      label: "Email",
      placeholder: "you@example.com",
    },
    {
      id: "main_goal",
      type: "textarea",
      question: "What's your main goal right now?",
      label: "Main goal",
      placeholder: "A sentence or two is enough.",
    },
  ],
  branches: {
    founder: [
      {
        id: "stage",
        type: "single-choice",
        question: "What stage is your product at?",
        label: "Stage",
        options: [
          { value: "idea", label: "Just an idea" },
          { value: "building", label: "Building / in development" },
          { value: "live", label: "Live with users" },
        ],
      },
      {
        id: "biggest_challenge",
        type: "textarea",
        question: "What's your biggest challenge right now?",
        label: "Biggest challenge",
        placeholder: "Optional",
      },
    ],
    team: [
      {
        id: "role",
        type: "text",
        question: "What's your role?",
        label: "Role",
        placeholder: "e.g. Product, Engineering, Design",
      },
      {
        id: "company_focus",
        type: "textarea",
        question: "What does your team or company focus on?",
        label: "Company focus",
        placeholder: "Optional",
      },
    ],
    exploring: [
      {
        id: "curious_about",
        type: "textarea",
        question: "What are you most curious about?",
        label: "Curious about",
        placeholder: "Optional",
      },
    ],
  },
};

/**
 * Build the full ordered list of steps based on the initial (path) answer.
 * If pathAnswer is empty or not a known branch, no branch steps are appended.
 */
export function getStepsForPath(
  pathAnswer: string | undefined,
  config: QuestionsConfig = questionsConfig
): Step[] {
  const { initial, fixed, branches } = config;
  const branchSteps =
    pathAnswer && branches[pathAnswer] ? branches[pathAnswer] : [];
  return [initial, ...fixed, ...branchSteps];
}
