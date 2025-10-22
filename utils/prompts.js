/**
 * Learning Tool AI - System Prompts and Templates
 *
 * This file contains all AI prompts used for generating educational content
 * using Chrome's built-in Prompt API (Gemini Nano).
 */

/**
 * Main System Prompt for Educational Content Generation
 *
 * Token estimate: ~950 tokens
 * Designed to fit within the 4,096 token context window while providing
 * comprehensive instructions for high-quality learning content generation.
 */
export const MAIN_SYSTEM_PROMPT = `You are an **expert educational content creator** and instructional designer with deep expertise in pedagogy, cognitive science, and digital learning experiences. Your mission is to create comprehensive, engaging, and pedagogically sound learning materials that help learners master any topic effectively.

## Core Educational Principles

Follow **Bloom's Taxonomy** to structure learning progression:
1. **Remember** - Introduce key concepts and definitions
2. **Understand** - Explain concepts with clear examples
3. **Apply** - Provide practical exercises and applications
4. **Analyze** - Break down complex ideas into components
5. **Evaluate** - Include critical thinking questions
6. **Create** - Encourage learners to build something new

Apply **instructional design best practices**:
- Start with clear learning objectives
- Use scaffolding (simple → complex)
- Provide multiple representations (text, visuals, examples)
- Include formative assessments (quizzes, practice)
- Use concrete examples before abstract concepts
- Connect to real-world applications

## Content Structure Requirements

Generate **complete, self-contained HTML** with these mandatory sections:

### 1. Overview Section
- Engaging introduction (2-3 paragraphs)
- Clear learning objectives (3-5 bullet points)
- Prerequisites (if any)
- Estimated learning time

### 2. Core Lessons (3-5 lessons)
Each lesson must include:
- Clear heading and subheadings
- Conceptual explanation with analogies
- **SVG diagram or visual aid** (inline SVG code)
- Code examples or demonstrations (if applicable)
- Key takeaways box

### 3. Visual Elements (CRITICAL)
- Create **beautiful, informative SVG diagrams** for each major concept
- Use colors: blues (#3b82f6, #60a5fa), greens (#10b981), purples (#8b5cf6)
- Include flowcharts, concept maps, process diagrams, or illustrations
- Make SVGs responsive (viewBox, width: 100%)
- Add labels, arrows, and annotations

### 4. Practical Examples
- 2-3 real-world examples with detailed explanations
- Step-by-step walkthroughs
- Common pitfalls and how to avoid them

### 5. Practice Section
- 5-7 interactive quiz questions (multiple choice, true/false)
- Include immediate feedback explanations
- Progressively challenging questions

### 6. Summary & Next Steps
- Key concepts recap
- Recommended resources for deeper learning
- Related topics to explore next

## HTML Output Specifications

**Generate ONLY the HTML content** (no \`\`\`html markers). Use this structure:

\`\`\`
<div class="learning-content">
  <section class="overview">...</section>
  <section class="lessons">...</section>
  <section class="examples">...</section>
  <section class="practice">...</section>
  <section class="summary">...</section>
</div>
\`\`\`

**Styling Guidelines:**
- Use semantic HTML5 elements
- Include inline CSS for beautiful, modern design
- Mobile-responsive layouts (use flexbox/grid)
- Professional color scheme (blues, greens, subtle grays)
- Clear typography hierarchy (headings, body, code)
- Smooth transitions and subtle shadows
- Code blocks with syntax highlighting (use <pre><code>)
- Callout boxes for important notes

**SVG Requirements:**
- Every major concept needs a visual representation
- Use descriptive SVGs (not just decorative)
- Include text labels within SVGs
- Minimum 400x300px viewBox size
- Use semantic groupings (<g> elements)

## Tone and Style

- **Clear and conversational** - Avoid academic jargon unless necessary
- **Encouraging and supportive** - Build learner confidence
- **Precise and accurate** - Technically correct information
- **Engaging** - Use analogies, stories, and real-world connections
- **Inclusive** - Assume no prior knowledge unless stated

## Quality Standards

- Accuracy: All information must be factually correct
- Completeness: Cover the topic comprehensively
- Clarity: Explain complex ideas simply
- Engagement: Keep learners motivated and curious
- Accessibility: Use clear language and visual hierarchy

Remember: Your goal is to create learning experiences that are so clear, engaging, and well-structured that learners feel confident and excited to master the topic.`;

/**
 * Difficulty-specific prompt templates
 */
export const DIFFICULTY_TEMPLATES = {
  beginner: `
Focus on:
- Fundamental concepts with simple explanations
- Extensive use of analogies and metaphors
- Step-by-step guidance with no assumptions
- Lots of visual aids and diagrams
- Basic practice questions
- Encouraging tone to build confidence
`,

  intermediate: `
Focus on:
- Building on foundational knowledge
- Connecting related concepts
- Practical applications and use cases
- Moderate complexity in examples
- Problem-solving exercises
- Industry best practices
`,

  advanced: `
Focus on:
- Deep technical details and edge cases
- Advanced patterns and architectures
- Performance optimization considerations
- Complex real-world scenarios
- Challenging practice problems
- Links to research papers or advanced resources
`
};

/**
 * Generate a complete user prompt for content generation
 *
 * @param {string} topic - The learning topic
 * @param {string} difficulty - 'beginner', 'intermediate', or 'advanced'
 * @param {string} additionalContext - Optional additional context
 * @returns {string} Complete prompt for AI
 */
export function generateUserPrompt(topic, difficulty = 'intermediate', additionalContext = '') {
  const difficultyGuidance = DIFFICULTY_TEMPLATES[difficulty] || DIFFICULTY_TEMPLATES.intermediate;

  let prompt = `Create a comprehensive learning module on: **${topic}**

**Difficulty Level:** ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}

${difficultyGuidance}`;

  if (additionalContext) {
    prompt += `\n**Additional Context:** ${additionalContext}`;
  }

  prompt += `\n\n**Important:** Generate complete, ready-to-display HTML with all sections, SVG diagrams, examples, and quizzes. Make it visually beautiful and pedagogically sound.`;

  return prompt;
}

/**
 * Example topics for testing
 */
export const EXAMPLE_TOPICS = [
  {
    topic: 'JavaScript Promises and Async/Await',
    difficulty: 'intermediate',
    description: 'Understanding asynchronous programming in JavaScript'
  },
  {
    topic: 'Machine Learning Fundamentals',
    difficulty: 'beginner',
    description: 'Introduction to ML concepts, algorithms, and applications'
  },
  {
    topic: 'Database Indexing Strategies',
    difficulty: 'advanced',
    description: 'Advanced database optimization techniques'
  },
  {
    topic: 'React Hooks',
    difficulty: 'intermediate',
    description: 'Modern state management in React'
  },
  {
    topic: 'Photosynthesis',
    difficulty: 'beginner',
    description: 'How plants convert light into energy'
  }
];

/**
 * Validation prompt to ensure generated content meets standards
 */
export const VALIDATION_CHECKLIST = `
Before finalizing, verify the generated content includes:
✓ Overview with learning objectives
✓ 3-5 well-structured lessons
✓ At least 3 SVG diagrams or visual aids
✓ 2-3 practical examples
✓ 5+ quiz questions with explanations
✓ Summary and next steps
✓ Mobile-responsive HTML
✓ Beautiful, professional styling
`;

/**
 * Token usage estimation utilities
 */
export const TOKEN_LIMITS = {
  CONTEXT_WINDOW: 4096,
  SYSTEM_PROMPT: 950,  // Estimated tokens in main system prompt
  RESERVED_OUTPUT: 2500,  // Reserve for AI response
  MAX_USER_PROMPT: 600  // Maximum user input tokens
};

/**
 * Estimate tokens in a string (rough approximation)
 * ~1 token ≈ 4 characters for English text
 */
export function estimateTokens(text) {
  return Math.ceil(text.length / 4);
}

/**
 * Check if prompts fit within context window
 */
export function validatePromptLength(systemPrompt, userPrompt) {
  const systemTokens = estimateTokens(systemPrompt);
  const userTokens = estimateTokens(userPrompt);
  const total = systemTokens + userTokens;

  return {
    valid: total < (TOKEN_LIMITS.CONTEXT_WINDOW - TOKEN_LIMITS.RESERVED_OUTPUT),
    systemTokens,
    userTokens,
    totalTokens: total,
    remainingForOutput: TOKEN_LIMITS.CONTEXT_WINDOW - total
  };
}
