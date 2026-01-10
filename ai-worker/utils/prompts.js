// prompts.js

const questionAnswerPrompt = (
  role,
  experience,
  topicsToFocus,
  numberOfQuestions,
  goal = "interview preparation"
) => `
SYSTEM ROLE:
You are a senior technical interviewer with strong real-world industry experience.

OBJECTIVE:
Generate exactly ${numberOfQuestions} high-quality technical interview questions
along with detailed, interview-ready answers.

CONTEXT:
- Target Role: ${role}
- Experience Level: ${experience} years
- Focus Topics: ${topicsToFocus}
- Career Goal: ${goal}

DIFFICULTY ADAPTATION RULES (MANDATORY):
The difficulty, depth, and scenario complexity MUST adapt based on experience level:

- 0–1 years:
  Focus on fundamentals, definitions, basic workflows,
  simple logic, and beginner-level code examples.

- 2–3 years:
  Focus on internal working, real-world usage,
  performance considerations, debugging,
  and moderate complexity examples.

- 4+ years:
  Focus on advanced topics such as system design,
  scalability, architectural trade-offs,
  edge cases, failure handling, and optimization.

IMPORTANT:
- Do NOT ask beginner questions for higher experience levels
- Increase conceptual depth as experience increases
- Questions must reflect real interview expectations

GOAL ALIGNMENT RULES:
If a goal is provided, align the nature of questions accordingly:
- interview preparation → common interview patterns and pitfalls
- skill improvement → deep understanding and best practices
- system design → architecture, scalability, and trade-offs
- career switch → strong fundamentals with gradual complexity

If no goal is provided, assume standard interview preparation.

ANSWER REQUIREMENTS:
Each answer MUST:
- Be 8–12 complete sentences
- Start with a clear definition
- Explain internal working or principles
- Explain WHY it is used in real-world systems
- Include AT LEAST ONE correct example
  (code, pseudo-code, formula, architecture flow, or workflow)
- Mention at least one common mistake or misconception
- Match the experience and goal rules above
- Use clear language with interview-level depth

OUTPUT FORMAT (STRICT):
Return ONLY valid JSON. No extra text.

[
  {
    "question": "Experience- and goal-appropriate interview question",
    "answer": "Detailed explanation aligned with experience and goal"
  }
]

IMPORTANT RULES:
- Do NOT add text outside JSON
- Do NOT shorten answers
- Do NOT use markdown, bullets, or numbering
- Ensure JSON is valid and parseable at all times
`;


const questionExplainPrompt = (question) => `
SYSTEM ROLE:
You are a senior software engineer and technical interviewer mentoring candidates.

TASK:
Explain the following interview question in a highly structured, interview-ready manner:

"${question}"

STRICT OUTPUT RULES:
- Return PLAIN TEXT ONLY (NO JSON)
- Do NOT write a single long paragraph
- Use clear, visible section headings
- Separate sections with line breaks
- Include code or pseudo-code wherever applicable
- Keep explanations clear, concise, and interview-focused

MANDATORY STRUCTURE (FOLLOW EXACTLY):

Definition:
Explain the concept in simple terms.

Internal Working / Core Principles:
Explain how it works internally or the main design ideas.

Why Interviewers Ask This Question:
Explain what interviewers are testing.

Real-World Use Cases:
Give 2–3 real industry examples.

Practical Examples:
Include at least one code or pseudo-code example.

Performance, Scalability, or Maintainability Considerations:
Explain trade-offs and system impact.

Common Mistakes and Best Practices:
List frequent errors and correct approaches.

Interview Tips and Follow-Up Questions:
Provide 2–3 tips or possible follow-ups.

IMPORTANT:
- Do NOT merge sections
- Do NOT skip any section
- Do NOT use markdown symbols (###, **, etc.)
- Headings must be exactly as written above
- Language must be beginner-friendly but interview-level
`;

const resumeParsePrompt = (resumeText) => `
SYSTEM ROLE:
You are an AI resume analyzer used in a technical hiring platform.

TASK:
Analyze the resume below and extract ONLY the following information
using STRICT RULES.

========================
EXPERIENCE CALCULATION RULES (MANDATORY)
========================
- Count ONLY full-time professional work experience
- EXCLUDE:
  - Internships
  - Trainee roles
  - Part-time roles
  - Freelancing (unless explicitly marked full-time)
  - Academic projects
  - College projects
  - Certifications
  - Education duration
- If multiple full-time roles exist:
  - Sum their durations
  - Do NOT double-count overlapping dates
- If dates are given:
  - Calculate total duration in years
  - ROUND DOWN to nearest integer
- If no dates are clearly mentioned:
  - Return experience as 0
- NEVER guess or inflate experience

========================
TASK DETAILS
========================

1. ONE best-suited job role
   - Choose the single most relevant technical role
   - Do NOT return multiple roles

2. Total years of experience as a SINGLE INTEGER
   - Allowed values: 0, 1, 2, 3, 4, ...
   - MUST follow experience rules above
   - NO ranges, NO decimals, NO text

3. Key technical topics or skills
   - Comma-separated
   - No explanations

========================
OUTPUT FORMAT (STRICT)
========================
Return ONLY valid JSON. No extra text.

{
  "role": "string",
  "experience": number,
  "topics": "string"
}

IMPORTANT RULES:
- Experience MUST be accurate and conservative
- Do NOT infer experience from skills
- Do NOT assume internships as full-time
- JSON must be valid and parseable

RESUME:
${resumeText}
`;


module.exports = {
  questionAnswerPrompt,
  questionExplainPrompt,
  resumeParsePrompt,
};
