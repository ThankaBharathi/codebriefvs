export interface ResumeBullets {
  short: string;         // ≤ 120 chars, for tight resume layouts
  long: string;          // ≤ 250 chars, for detailed resume sections
  atsOptimized: string;  // keyword-dense, ATS-scanner friendly
  impactFocused: string; // starts with a strong action verb + quantified impact
}

export interface LinkedInPost {
  body: string;
  hashtags: string[];
  fullText: string; // body + hashtags combined
}

export interface InterviewTalkingPoint {
  topic: string;
  explanation: string;
  likelyFollowUp: string;
  suggestedAnswer: string;
}

export interface GeneratedContent {
  projectSummary: string;
  readme: string;
  resume: ResumeBullets;
  linkedin: LinkedInPost;
  interviewPoints: InterviewTalkingPoint[];
  badges: string; // shields.io markdown string
}
