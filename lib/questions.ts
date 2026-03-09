/**
 * Question config: industry + stage (branching), fixed steps (Sections 1-7), and branch blocks.
 * Flattened steps = [industry, stage, ...fixed, ...industryBranch, ...stageBranch].
 */

export type QuestionType = "single-choice" | "text" | "textarea";

export interface BaseStep {
  id: string;
  type: QuestionType;
  question: string;
  label?: string;
  description?: string;
  /** Section heading for grouping in progress overview (e.g. "SECTION 1: BUSINESS FOUNDATION") */
  sectionTitle?: string;
}

export interface SingleChoiceStep extends BaseStep {
  type: "single-choice";
  options: { value: string; label: string }[];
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
export type BranchMap = Record<string, Step[]>;

export interface QuestionsConfig {
  /** First two steps: industry then stage; answers select which branch blocks to append */
  initial: [SingleChoiceStep, SingleChoiceStep];
  fixed: Step[];
  industryBranches: BranchMap;
  stageBranches: BranchMap;
}

const industryStep: SingleChoiceStep = {
  id: "industry",
  type: "single-choice",
  question: "What industry best describes you?",
  label: "Industry",
  options: [
    { value: "b2b_saas", label: "B2B SaaS" },
    { value: "consumer", label: "Consumer / B2C" },
    { value: "climate_tech", label: "Climate Tech / Impact" },
    { value: "healthcare", label: "Healthcare / Regulated" },
    { value: "marketplace", label: "Marketplace / Platform" },
  ],
  branchKey: "industry",
};

const stageStep: SingleChoiceStep = {
  id: "stage",
  type: "single-choice",
  question: "What stage are you at?",
  label: "Stage",
  options: [
    { value: "pre_product", label: "Pre-product / Beta (0–10 customers)" },
    { value: "early_traction", label: "Early traction (10–50 customers)" },
    { value: "growing_fast", label: "Growing fast (50+ customers, scaling)" },
    { value: "pivoting", label: "Pivoting" },
    { value: "fundraising", label: "Fundraising" },
  ],
  branchKey: "stage",
};

const SECTION_1 = "SECTION 1: BUSINESS FOUNDATION";
const SECTION_2 = "SECTION 2: CUSTOMER UNDERSTANDING";
const SECTION_3 = "SECTION 3: BRAND PERCEPTION";
const SECTION_4 = "SECTION 4: COMPETITIVE LANDSCAPE";
const SECTION_5 = "SECTION 5: CURRENT STATE";
const SECTION_6 = "SECTION 6: INTERNAL CONTEXT";
const SECTION_7 = "SECTION 7: BUSINESS MODEL & GO-TO-MARKET";

/** Section 1–7 fixed questions with descriptions */
const fixedSteps: Step[] = [
  {
    id: "s1_1",
    type: "textarea",
    question: "What problem does your company solve?",
    label: "1.1",
    description: "Keep this to 2-3 sentences. Be specific.",
    sectionTitle: SECTION_1,
  },
  {
    id: "s1_2",
    type: "textarea",
    question: "Who is your ideal customer today?",
    label: "1.2",
    description: "Be as specific as possible: role, company size, industry, context",
    sectionTitle: SECTION_1,
  },
  {
    id: "s1_3",
    type: "textarea",
    question: "How do customers currently solve this problem without you?",
    label: "1.3",
    description: "What's the alternative? What are they doing now?",
    sectionTitle: SECTION_1,
  },
  {
    id: "s1_4",
    type: "textarea",
    question: "What's your unfair advantage?",
    label: "1.4",
    description: "What do you have/know/do that's genuinely hard to replicate?",
    sectionTitle: SECTION_1,
  },
  {
    id: "s1_5",
    type: "textarea",
    question: "What does success look like in 18 months?",
    label: "1.5",
    description: "Specific metrics: revenue, customers, market position, team size",
    sectionTitle: SECTION_1,
  },
  {
    id: "s2_1",
    type: "textarea",
    question: "When customers describe you to others, what do they say?",
    label: "2.1",
    description: "If you don't know, write \"unknown\" - we'll find out in interviews",
    sectionTitle: SECTION_2,
  },
  {
    id: "s2_2",
    type: "textarea",
    question: "What objections do prospects raise most often?",
    label: "2.2",
    description: "Why do people NOT buy? What holds them back?",
    sectionTitle: SECTION_2,
  },
  {
    id: "s2_3",
    type: "textarea",
    question: "Who do prospects compare you to?",
    label: "2.3",
    description: "What else are they evaluating? What category do they put you in?",
    sectionTitle: SECTION_2,
  },
  {
    id: "s2_4",
    type: "textarea",
    question: "What do customers love most about your product/service?",
    label: "2.4",
    description: "Specific features, experiences, or outcomes",
    sectionTitle: SECTION_2,
  },
  {
    id: "s2_5",
    type: "textarea",
    question: "What do customers complain about or request most?",
    label: "2.5",
    description: "What's missing? What's frustrating?",
    sectionTitle: SECTION_2,
  },
  {
    id: "s3_1",
    type: "textarea",
    question: "What words do you WANT people to use when describing your company?",
    label: "3.1",
    description: "List 5-7 adjectives or short phrases",
    sectionTitle: SECTION_3,
  },
  {
    id: "s3_2",
    type: "textarea",
    question: "What words do you NOT want used?",
    label: "3.2",
    description: "What would signal we're off-brand?",
    sectionTitle: SECTION_3,
  },
  {
    id: "s3_3",
    type: "textarea",
    question: "If your company was a person at a dinner party, who would they be?",
    label: "3.3",
    description: "Get specific: profession, personality, how they interact",
    sectionTitle: SECTION_3,
  },
  {
    id: "s3_4",
    type: "textarea",
    question: "What brands do you admire (in any industry)?",
    label: "3.4",
    description: "List 3-5 with brief explanation of why",
    sectionTitle: SECTION_3,
  },
  {
    id: "s3_5",
    type: "textarea",
    question: "What climate/category conventions do you want to avoid?",
    label: "3.5",
    description: "What does \"every other company in your category\" do that you don't want to do?",
    sectionTitle: SECTION_3,
  },
  {
    id: "s4_1",
    type: "textarea",
    question: "Who are your top 3-5 competitors?",
    label: "4.1",
    description: "Include both direct competitors and alternative solutions",
    sectionTitle: SECTION_4,
  },
  {
    id: "s4_2",
    type: "textarea",
    question: "What do competitors do better than you?",
    label: "4.2",
    description: "Be honest - where do you lose deals?",
    sectionTitle: SECTION_4,
  },
  {
    id: "s4_3",
    type: "textarea",
    question: "What do you do better than competitors?",
    label: "4.3",
    description: "Where do you win? What's your edge?",
    sectionTitle: SECTION_4,
  },
  {
    id: "s4_4",
    type: "textarea",
    question: "How do competitors position themselves?",
    label: "4.4",
    description: "Summarize their messaging/positioning if you know it",
    sectionTitle: SECTION_4,
  },
  {
    id: "s4_5",
    type: "textarea",
    question: "Is there a competitor whose brand you respect (even if you don't like them)?",
    label: "4.5",
    description: "Who's doing brand well in your category?",
    sectionTitle: SECTION_4,
  },
  {
    id: "s5_1",
    type: "textarea",
    question: "Do you have existing brand materials?",
    label: "5.1",
    description: "Logo, website, pitch deck, etc. - provide links or files",
    sectionTitle: SECTION_5,
  },
  {
    id: "s5_2",
    type: "textarea",
    question: "What's worked well in your current brand/messaging?",
    label: "5.2",
    description: "What should we keep or build on?",
    sectionTitle: SECTION_5,
  },
  {
    id: "s5_3",
    type: "textarea",
    question: "What hasn't worked?",
    label: "5.3",
    description: "What have you tried that fell flat?",
    sectionTitle: SECTION_5,
  },
  {
    id: "s5_4",
    type: "textarea",
    question: "Have you done any brand work before?",
    label: "5.4",
    description: "Agencies, consultants, internal attempts? What happened?",
    sectionTitle: SECTION_5,
  },
  {
    id: "s5_5",
    type: "textarea",
    question: "What's prompting this brand work NOW?",
    label: "5.5",
    description: "Fundraising? Growth? Pivot? Hiring? Just feels wrong?",
    sectionTitle: SECTION_5,
  },
  {
    id: "s6_1",
    type: "textarea",
    question: "Who are the key decision-makers for this project?",
    label: "6.1",
    description: "Names, roles, and their involvement level",
    sectionTitle: SECTION_6,
  },
  {
    id: "s6_2",
    type: "textarea",
    question: "Is there internal alignment on brand direction?",
    label: "6.2",
    description: "Are founders/leadership on the same page? Where's disagreement?",
    sectionTitle: SECTION_6,
  },
  {
    id: "s6_3",
    type: "textarea",
    question: "What constraints should we know about?",
    label: "6.3",
    description: "Budget, timeline, non negotiables, technical limitations",
    sectionTitle: SECTION_6,
  },
  {
    id: "s6_4",
    type: "textarea",
    question: "How will brand success be measured?",
    label: "6.4",
    description: "What metrics matter? How will you know this worked?",
    sectionTitle: SECTION_6,
  },
  {
    id: "s7_1",
    type: "textarea",
    question: "What's your business model?",
    label: "7.1",
    description: "How do you make money? Pricing structure?",
    sectionTitle: SECTION_7,
  },
  {
    id: "s7_2",
    type: "textarea",
    question: "What's your current go-to-market motion?",
    label: "7.2",
    description: "Sales-led? Product-led? Channel partners? How do customers find/buy?",
    sectionTitle: SECTION_7,
  },
  {
    id: "s7_3",
    type: "textarea",
    question: "What's your average deal size and sales cycle length?",
    label: "7.3",
    description: "Helps understand buyer behavior and decision-making",
    sectionTitle: SECTION_7,
  },
  {
    id: "s7_4",
    type: "textarea",
    question: "Who's the economic buyer vs. the end user?",
    label: "7.4",
    description: "Who pays? Who uses? Are they the same person?",
    sectionTitle: SECTION_7,
  },
];

const INDUSTRY_SECTION = "INDUSTRY-SPECIFIC";
const STAGE_SECTION = "STAGE-SPECIFIC";

const industryBranches: BranchMap = {
  b2b_saas: [
    { id: "ind_b2b_1", type: "textarea", question: "What integrations/partnerships matter most?", label: "B2B 1", sectionTitle: INDUSTRY_SECTION },
    { id: "ind_b2b_2", type: "textarea", question: "Is this a vitamin or painkiller for your customer?", label: "B2B 2", sectionTitle: INDUSTRY_SECTION },
    { id: "ind_b2b_3", type: "textarea", question: "How technical is your buyer?", label: "B2B 3", sectionTitle: INDUSTRY_SECTION },
  ],
  consumer: [
    { id: "ind_b2c_1", type: "textarea", question: "What's the emotional job your product does?", label: "B2C 1", sectionTitle: INDUSTRY_SECTION },
    { id: "ind_b2c_2", type: "textarea", question: "Where does your customer discover products like yours?", label: "B2C 2", sectionTitle: INDUSTRY_SECTION },
    { id: "ind_b2c_3", type: "textarea", question: "What influencers/communities matter to your audience?", label: "B2C 3", sectionTitle: INDUSTRY_SECTION },
  ],
  climate_tech: [
    { id: "ind_climate_1", type: "textarea", question: "How important is 'impact' to your customer's purchase decision?", label: "Climate 1", sectionTitle: INDUSTRY_SECTION },
    { id: "ind_climate_2", type: "textarea", question: "Do buyers lead with values or pragmatism?", label: "Climate 2", sectionTitle: INDUSTRY_SECTION },
    { id: "ind_climate_3", type: "textarea", question: "How do you talk about impact without sounding preachy?", label: "Climate 3", sectionTitle: INDUSTRY_SECTION },
  ],
  healthcare: [
    { id: "ind_health_1", type: "textarea", question: "What compliance/regulatory constraints affect messaging?", label: "Healthcare 1", sectionTitle: INDUSTRY_SECTION },
    { id: "ind_health_2", type: "textarea", question: "How much do you need to educate vs. persuade?", label: "Healthcare 2", sectionTitle: INDUSTRY_SECTION },
    { id: "ind_health_3", type: "textarea", question: "Who are the gatekeepers (beyond economic buyer)?", label: "Healthcare 3", sectionTitle: INDUSTRY_SECTION },
  ],
  marketplace: [
    { id: "ind_mkt_1", type: "textarea", question: "Who's the harder side to attract: supply or demand?", label: "Marketplace 1", sectionTitle: INDUSTRY_SECTION },
    { id: "ind_mkt_2", type: "textarea", question: "How do you message differently to each side?", label: "Marketplace 2", sectionTitle: INDUSTRY_SECTION },
    { id: "ind_mkt_3", type: "textarea", question: "What's the chicken-and-egg challenge?", label: "Marketplace 3", sectionTitle: INDUSTRY_SECTION },
  ],
};

const stageBranches: BranchMap = {
  pre_product: [
    { id: "stage_pre_1", type: "textarea", question: "What assumptions about your customer have you validated so far?", label: "Pre-product 1", sectionTitle: STAGE_SECTION },
    { id: "stage_pre_2", type: "textarea", question: "What's the riskiest assumption you're still testing?", label: "Pre-product 2", sectionTitle: STAGE_SECTION },
    { id: "stage_pre_3", type: "textarea", question: "How have you validated product-market fit?", label: "Pre-product 3", sectionTitle: STAGE_SECTION },
  ],
  early_traction: [
    { id: "stage_early_1", type: "textarea", question: "What patterns are you seeing in who buys vs. who churns?", label: "Early 1", sectionTitle: STAGE_SECTION },
    { id: "stage_early_2", type: "textarea", question: "How consistent is your messaging across sales, marketing, and product?", label: "Early 2", sectionTitle: STAGE_SECTION },
    { id: "stage_early_3", type: "textarea", question: "What's the biggest bottleneck to growth right now?", label: "Early 3", sectionTitle: STAGE_SECTION },
  ],
  growing_fast: [
    { id: "stage_grow_1", type: "textarea", question: "How has your ideal customer profile evolved as you've grown?", label: "Growing 1", sectionTitle: STAGE_SECTION },
    { id: "stage_grow_2", type: "textarea", question: "Where is brand inconsistency causing friction?", label: "Growing 2", sectionTitle: STAGE_SECTION },
    { id: "stage_grow_3", type: "textarea", question: "What worked at 10 customers that doesn't work at 50+?", label: "Growing 3", sectionTitle: STAGE_SECTION },
    { id: "stage_grow_4", type: "textarea", question: "How do different customer segments perceive you?", label: "Growing 4", sectionTitle: STAGE_SECTION },
  ],
  pivoting: [
    { id: "stage_pivot_1", type: "textarea", question: "What's changing? Product? Market? Positioning?", label: "Pivot 1", sectionTitle: STAGE_SECTION },
    { id: "stage_pivot_2", type: "textarea", question: "What from the old positioning should be preserved?", label: "Pivot 2", sectionTitle: STAGE_SECTION },
    { id: "stage_pivot_3", type: "textarea", question: "What baggage do you need to shed?", label: "Pivot 3", sectionTitle: STAGE_SECTION },
    { id: "stage_pivot_4", type: "textarea", question: "Who knows about the pivot? Who doesn't yet?", label: "Pivot 4", sectionTitle: STAGE_SECTION },
  ],
  fundraising: [
    { id: "stage_fund_1", type: "textarea", question: "What's your fundraising timeline and target?", label: "Fundraising 1", sectionTitle: STAGE_SECTION },
    { id: "stage_fund_2", type: "textarea", question: "What story are you telling investors currently?", label: "Fundraising 2", sectionTitle: STAGE_SECTION },
    { id: "stage_fund_3", type: "textarea", question: "What objections have you gotten from VCs?", label: "Fundraising 3", sectionTitle: STAGE_SECTION },
    { id: "stage_fund_4", type: "textarea", question: "How do you want investors to categorize you?", label: "Fundraising 4", sectionTitle: STAGE_SECTION },
  ],
};

export const questionsConfig: QuestionsConfig = {
  initial: [industryStep, stageStep],
  fixed: fixedSteps,
  industryBranches,
  stageBranches,
};

/**
 * Build the full ordered list of steps: industry → stage → fixed → industryBranch → stageBranch.
 */
export function getSteps(
  industryAnswer: string | undefined,
  stageAnswer: string | undefined,
  config: QuestionsConfig = questionsConfig
): Step[] {
  const [industryStep, stageStep] = config.initial;
  const industrySteps =
    industryAnswer && config.industryBranches[industryAnswer]
      ? config.industryBranches[industryAnswer]
      : [];
  const stageSteps =
    stageAnswer && config.stageBranches[stageAnswer]
      ? config.stageBranches[stageAnswer]
      : [];
  return [
    industryStep,
    stageStep,
    ...config.fixed,
    ...industrySteps,
    ...stageSteps,
  ];
}

/** @deprecated Use getSteps(industry, stage) instead. Kept for backwards compatibility. */
export function getStepsForPath(
  _pathAnswer: string | undefined,
  config: QuestionsConfig = questionsConfig
): Step[] {
  return getSteps(undefined, undefined, config);
}
