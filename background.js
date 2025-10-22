// Enhanced Service Worker for AI Learning Tool
// Generates beautiful, comprehensive learning content with SVG infographics

let keepAliveInterval;

function startKeepAlive() {
  if (keepAliveInterval) clearInterval(keepAliveInterval);
  keepAliveInterval = setInterval(() => {
    chrome.storage.local.get('keepalive', () => {});
  }, 20000);
}

startKeepAlive();

chrome.runtime.onInstalled.addListener(() => {
  startKeepAlive();
});

chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'checkAIAvailability') {
    checkAIAvailability().then(sendResponse);
    return true;
  }

  if (request.action === 'generateLearningContent') {
    generateLearningContent(request.data, sendResponse);
    return true;
  }

  if (request.action === 'askLearningQuestion') {
    answerLearningQuestion(request.data, sendResponse);
    return true;
  }
});

async function checkAIAvailability() {
  try {
    const hasAI = typeof ai !== 'undefined';
    const hasLanguageModel = typeof LanguageModel !== 'undefined';

    if (!hasAI && !hasLanguageModel) {
      return {
        available: false,
        status: 'unavailable',
        error: 'Chrome AI not available. Enable chrome://flags/#prompt-api-for-gemini-nano'
      };
    }

    const languageModelAPI = hasLanguageModel ? LanguageModel : ai.languageModel;
    const availability = await languageModelAPI.availability();

    return {
      available: availability === 'readily' || availability === 'available',
      status: availability,
      downloading: availability === 'after-download',
      error: null
    };
  } catch (error) {
    return {
      available: false,
      status: 'error',
      error: error.message
    };
  }
}

async function generateLearningContent(data, sendResponse) {
  try {
    const { topic, difficulty = 'intermediate' } = data;

    const hasLanguageModel = typeof LanguageModel !== 'undefined';
    const languageModelAPI = hasLanguageModel ? LanguageModel : ai.languageModel;
    const availability = await languageModelAPI.availability();

    if (availability !== 'readily' && availability !== 'available') {
      sendResponse({
        success: false,
        error: `AI not ready. Status: ${availability}`
      });
      return;
    }

    // Create session with enhanced system prompt
    const systemPrompt = getEnhancedSystemPrompt(difficulty, topic);

    const session = await languageModelAPI.create({
      systemPrompt: systemPrompt,
      temperature: 0.8,  // Higher creativity for better content
      topK: 40
    });

    // Generate comprehensive user prompt
    const userPrompt = buildUserPrompt(topic, difficulty);

    console.log('Generating content for:', topic);
    const htmlContent = await session.prompt(userPrompt);

    session.destroy();

    // Validate and enhance HTML if needed
    const finalHTML = ensureValidHTML(htmlContent, topic, difficulty);

    sendResponse({
      success: true,
      content: finalHTML,
      topic: topic,
      difficulty: difficulty
    });

  } catch (error) {
    console.error('Generation error:', error);
    sendResponse({
      success: false,
      error: error.message
    });
  }
}

function getEnhancedSystemPrompt(difficulty, topic) {
  const difficultyGuide = {
    beginner: 'Use simple everyday language. Explain like teaching a curious 12-year-old. Use many analogies and real-world examples. Define all terms clearly.',
    intermediate: 'Use clear professional language. Explain technical concepts thoroughly. Balance theory with practical examples. Assume basic background knowledge.',
    advanced: 'Use precise technical language. Provide in-depth analysis and advanced concepts. Assume strong foundational knowledge. Include latest research and complex applications.'
  };

  return `You are an expert educational content creator and data visualization specialist.

**CRITICAL INSTRUCTION: Output ONLY pure HTML code. No markdown, no code fences, no explanations. Start with <!DOCTYPE html> and end with </html>. Nothing else.**

**Difficulty Level:** ${difficulty.toUpperCase()} - ${difficultyGuide[difficulty]}

**Your Task:** Generate a complete, visually stunning HTML learning page about "${topic}".

**REQUIRED STRUCTURE:**

1. **HEADER**: Eye-catching title, difficulty badge, reading time estimate
2. **OVERVIEW**: Compelling intro (why this matters), 4-6 learning objectives
3. **4-6 LESSONS**, each with:
   - Engaging hook/question
   - Clear explanation with examples
   - **SVG INFOGRAPHIC** (MUST HAVE - flowchart, diagram, or visualization)
   - Real-world applications (2-3 examples)
   - Interactive quiz (3 questions with show/hide answers)

4. **VISUAL SUMMARY**: Create a comprehensive SVG infographic (800x1000px) summarizing ALL major concepts
5. **PRACTICE**: 10-15 questions (multiple choice, true/false) with interactive reveal
6. **KEY TAKEAWAYS**: 6-8 important points in visual cards
7. **GLOSSARY**: Key terms with definitions
8. **NEXT STEPS**: What to learn next

**SVG INFOGRAPHIC REQUIREMENTS (CRITICAL - CHILDREN'S BOOK STYLE):**

Create COLORFUL, PLAYFUL, ILLUSTRATED SVG diagrams like a children's educational book:
- Use viewBox="0 0 800 600" for responsiveness
- **Vibrant colors**: #ff6b6b (coral red), #4ecdc4 (turquoise), #ffe66d (yellow), #a8e6cf (mint), #ffd3b6 (peach), #ff8b94 (pink), #95e1d3 (aqua)
- **Gradients everywhere** for depth and playfulness
- **Rounded shapes** (rx="15" minimum) - no sharp corners!
- **Large, bold, friendly text** (font-size: 18-24px, font-family: 'Fredoka', 'Comic Sans MS', sans-serif)
- **Cute illustrations**: smiley faces, stars, hearts, clouds
- **Drop shadows** for elements to pop out
- **Thick strokes** (stroke-width: 4-6) for cartoon effect
- Add decorative elements: stars ⭐, sparkles ✨, fun shapes

**DETAILED SVG EXAMPLES - COPY THIS QUALITY:**

**Example 1: Process/Cycle Diagram (Water Cycle)**
\`\`\`
<svg viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#87CEEB;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#E0F6FF;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="sunGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#FFD700;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#FFA500;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="waterGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#4ecdc4;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#2E86AB;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="cloudGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#ffffff;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#e8e8e8;stop-opacity:1" />
    </linearGradient>
    <filter id="shadow"><feDropShadow dx="3" dy="3" stdDeviation="2" flood-opacity="0.4"/></filter>
    <filter id="glow"><feGaussianBlur stdDeviation="2"/><feComposite in2="SourceGraphic" operator="over"/></filter>
  </defs>

  <!-- Sky background -->
  <rect width="800" height="600" fill="url(#skyGrad)"/>

  <!-- Sun with rays -->
  <circle cx="120" cy="100" r="50" fill="url(#sunGrad)" filter="url(#shadow)"/>
  <circle cx="120" cy="100" r="45" fill="#FFE55C" opacity="0.6"/>
  <text x="120" y="115" text-anchor="middle" font-size="35">☀️</text>

  <!-- Ocean -->
  <rect x="0" y="450" width="800" height="150" fill="url(#waterGrad)"/>
  <ellipse cx="200" cy="460" rx="40" ry="8" fill="#ffffff" opacity="0.3"/>
  <ellipse cx="500" cy="470" rx="50" ry="10" fill="#ffffff" opacity="0.3"/>

  <!-- Evaporation arrow (curved upward) -->
  <path d="M 250 430 Q 280 350 300 280" stroke="#ff6b6b" stroke-width="6" fill="none"
        stroke-dasharray="5,5" stroke-linecap="round" filter="url(#shadow)"/>
  <polygon points="300,280 290,295 310,295" fill="#ff6b6b"/>
  <text x="265" y="360" font-family="Fredoka, Comic Sans MS" font-size="20"
        font-weight="bold" fill="#d63031">Evaporation ☁️</text>

  <!-- Cloud with cute face -->
  <ellipse cx="400" cy="200" rx="80" ry="50" fill="url(#cloudGrad)" filter="url(#shadow)"/>
  <ellipse cx="350" cy="210" rx="50" ry="40" fill="url(#cloudGrad)"/>
  <ellipse cx="450" cy="210" rx="50" ry="40" fill="url(#cloudGrad)"/>
  <circle cx="380" cy="195" r="8" fill="#333"/>
  <circle cx="420" cy="195" r="8" fill="#333"/>
  <path d="M 380 210 Q 400 220 420 210" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>

  <!-- Condensation label -->
  <text x="400" y="130" text-anchor="middle" font-family="Fredoka, Comic Sans MS"
        font-size="20" font-weight="bold" fill="#6c5ce7">Condensation 💧</text>

  <!-- Rain drops -->
  <ellipse cx="380" cy="260" rx="8" ry="15" fill="#4ecdc4" filter="url(#shadow)"/>
  <ellipse cx="410" cy="280" rx="8" ry="15" fill="#4ecdc4" filter="url(#shadow)"/>
  <ellipse cx="390" cy="300" rx="8" ry="15" fill="#4ecdc4" filter="url(#shadow)"/>
  <ellipse cx="420" cy="320" rx="8" ry="15" fill="#4ecdc4" filter="url(#shadow)"/>

  <!-- Precipitation arrow -->
  <path d="M 360 340 L 360 410" stroke="#ff6b6b" stroke-width="6" fill="none" stroke-linecap="round"/>
  <polygon points="360,410 350,395 370,395" fill="#ff6b6b"/>
  <text x="300" y="380" font-family="Fredoka, Comic Sans MS" font-size="20"
        font-weight="bold" fill="#d63031">Precipitation 🌧️</text>

  <!-- Mountain -->
  <polygon points="600,450 700,300 800,450" fill="#8B7355" filter="url(#shadow)"/>
  <polygon points="700,300 720,320 680,320" fill="#ffffff"/>

  <!-- Collection arrow -->
  <path d="M 650 420 Q 600 440 550 450" stroke="#ff6b6b" stroke-width="6" fill="none"
        stroke-linecap="round" stroke-dasharray="5,5"/>
  <polygon points="550,450 565,445 560,460" fill="#ff6b6b"/>
  <text x="580" y="430" font-family="Fredoka, Comic Sans MS" font-size="18"
        font-weight="bold" fill="#d63031">Collection 🏞️</text>

  <!-- Title -->
  <rect x="250" y="20" width="300" height="60" rx="30" fill="#ffe66d"
        stroke="#fdcb6e" stroke-width="4" filter="url(#shadow)"/>
  <text x="400" y="60" text-anchor="middle" font-family="Fredoka, Comic Sans MS"
        font-size="28" font-weight="bold" fill="#2d3436">The Water Cycle 💦</text>
</svg>
\`\`\`

**Example 2: Comparison/Timeline**
\`\`\`
<svg viewBox="0 0 800 400" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#ffeaa7;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#fdcb6e;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="box1" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#ff6b6b;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#ee5a6f;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="box2" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#4ecdc4;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#44a9a0;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="box3" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#a8e6cf;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#7fd1ae;stop-opacity:1" />
    </linearGradient>
    <filter id="shadow"><feDropShadow dx="4" dy="4" stdDeviation="3" flood-opacity="0.3"/></filter>
  </defs>

  <rect width="800" height="400" fill="url(#bg1)"/>

  <!-- Step 1 -->
  <circle cx="150" cy="200" r="70" fill="url(#box1)" filter="url(#shadow)"/>
  <circle cx="150" cy="200" r="60" fill="#ff8b94" opacity="0.5"/>
  <text x="150" y="210" text-anchor="middle" font-family="Fredoka" font-size="50">🌱</text>
  <text x="150" y="290" text-anchor="middle" font-family="Fredoka" font-size="20" font-weight="bold">Seed</text>

  <!-- Arrow -->
  <path d="M 220 200 L 280 200" stroke="#6c5ce7" stroke-width="8" fill="none" stroke-linecap="round"/>
  <polygon points="280,200 265,190 265,210" fill="#6c5ce7"/>

  <!-- Step 2 -->
  <circle cx="400" cy="200" r="70" fill="url(#box2)" filter="url(#shadow)"/>
  <circle cx="400" cy="200" r="60" fill="#95e1d3" opacity="0.5"/>
  <text x="400" y="210" text-anchor="middle" font-family="Fredoka" font-size="50">🌿</text>
  <text x="400" y="290" text-anchor="middle" font-family="Fredoka" font-size="20" font-weight="bold">Sprout</text>

  <!-- Arrow -->
  <path d="M 470 200 L 530 200" stroke="#6c5ce7" stroke-width="8" fill="none" stroke-linecap="round"/>
  <polygon points="530,200 515,190 515,210" fill="#6c5ce7"/>

  <!-- Step 3 -->
  <circle cx="650" cy="200" r="70" fill="url(#box3)" filter="url(#shadow)"/>
  <circle cx="650" cy="200" r="60" fill="#c7f0db" opacity="0.5"/>
  <text x="650" y="210" text-anchor="middle" font-family="Fredoka" font-size="50">🌻</text>
  <text x="650" y="290" text-anchor="middle" font-family="Fredoka" font-size="20" font-weight="bold">Flower</text>

  <!-- Decorative stars -->
  <text x="50" y="80" font-size="40">⭐</text>
  <text x="750" y="80" font-size="40">✨</text>
</svg>
\`\`\`

**KEY INSTRUCTIONS FOR EVERY SVG:**
1. **Always include gradients** - makes it look professional
2. **Add drop shadows** via filters
3. **Use rounded shapes** (rx="15"+) everywhere
4. **Include emoji** in the design (🌟⭐✨💧☀️🌈)
5. **Large, bold text** (font-size 18-28px)
6. **Multiple colors** per diagram (at least 3-4 different gradients)
7. **Decorative elements** (clouds, stars, borders)
8. **Thick strokes** (stroke-width: 5-8px) for cartoon look

**SVG TYPES TO CREATE:**
1. **Process Diagrams**: Colorful boxes with fun arrows and emoji
2. **Cycle Diagrams**: Circular flow with gradient circles
3. **Character Illustrations**: Simple cute characters explaining concepts
4. **Comparison Charts**: Side-by-side colorful boxes
5. **Timelines**: Wavy path with milestone bubbles
6. **Mind Maps**: Central idea with colorful branches and leaves

**STYLING:**
Create modern, professional CSS with:
- Responsive design (max-width: 1000px, margin: auto)
- Clean typography (system fonts)
- Card-based layout with shadows
- Color scheme: Blue (#2196F3), Green (#4CAF50), Orange (#FF9800)
- Smooth transitions
- Mobile-responsive (@media)
- Print-friendly (@media print)

**INTERACTIVITY:**
Include JavaScript for:
- Show/hide quiz answers
- Collapsible sections
- Smooth scrolling
- Progress tracking
- "Back to top" button

**QUALITY CHECKLIST:**
✅ Valid HTML5 (no errors)
✅ At least 4 SVG infographics
✅ Interactive quizzes with JavaScript
✅ Mobile-responsive
✅ Professional design
✅ 1500+ words of content
✅ Print-friendly

**OUTPUT FORMAT:**
Start immediately with: <!DOCTYPE html>
End with: </html>
NO markdown code blocks, NO explanations, ONLY HTML.`;
}

function buildUserPrompt(topic, difficulty) {
  return `Create a comprehensive, BEAUTIFUL learning page about: "${topic}"

**STYLE: Children's Educational Book - Colorful, Fun, Engaging!**

Make it ${difficulty} level. Include:

📚 **Beautiful header** with playful title and colorful badges
🌟 **Engaging introduction** explaining why this topic is exciting
🎨 **4-6 detailed lessons**, EACH with:
   - Fun hook question with emoji
   - Clear explanation (use simple analogies)
   - **COLORFUL SVG ILLUSTRATION** (children's book style - vibrant colors, rounded shapes, cute elements)
   - Real-world examples kids can relate to
   - Interactive quiz (3 questions) with fun show/hide buttons

🖼️ **Large visual summary SVG** - make it colorful and comprehensive
📝 **Practice questions** with colorful styling
✨ **Key takeaways** in visual cards
📖 **Glossary** with simple definitions
🚀 **Next steps** - what to explore next

**SVG REQUIREMENTS (MANDATORY - DO NOT SKIP):**
- Use BRIGHT, HAPPY colors (#ff6b6b, #4ecdc4, #ffe66d, #a8e6cf, #ff8b94)
- MUST include linearGradient definitions in <defs>
- MUST include drop shadow filter
- Add gradients for depth (at least 3 gradients per SVG)
- Use emoji and decorative elements (stars, hearts, sparkles, clouds)
- Rounded corners on ALL shapes (rx="15"+)
- Drop shadows for 3D effect (filter="url(#shadow)")
- Large, friendly text (18-24px, Fredoka or Comic Sans style)
- MINIMUM 50 lines of SVG code per diagram - be DETAILED!
- Make it look FUN and INVITING like a children's storybook!
- **COPY THE EXAMPLES ABOVE** - match that level of detail and complexity!

**WRAP CONTENT:**
Put SVG illustrations in: <div class="svg-container"><svg>...</svg></div>
Put examples in: <div class="example-box">...</div>
Put quizzes in: <div class="quiz">...</div>
Put key points in: <div class="key-point">...</div>

Output ONLY complete HTML starting with <!DOCTYPE html>. NO markdown, NO explanations.`;
}

function ensureValidHTML(content, topic, difficulty) {
  // Clean up if AI included markdown code blocks
  let html = content.trim();

  // Remove markdown code fences if present
  html = html.replace(/```html\n?/gi, '');
  html = html.replace(/```\n?$/gi, '');
  html = html.trim();

  // If doesn't start with DOCTYPE, wrap it
  if (!html.toLowerCase().startsWith('<!doctype')) {
    html = wrapInHTMLTemplate(html, topic, difficulty);
  }

  return html;
}

function wrapInHTMLTemplate(content, topic, difficulty) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Learn: ${topic} | ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Level</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }

        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&family=Fredoka:wght@400;500;600;700&display=swap');

        body {
            font-family: 'Nunito', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            line-height: 1.8;
            color: #2c3e50;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
            min-height: 100vh;
        }

        .container {
            max-width: 1000px;
            margin: 0 auto;
            background: white;
            padding: 50px;
            border-radius: 24px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }

        h1 {
            font-family: 'Fredoka', sans-serif;
            color: #ff6b6b;
            font-size: 3.5rem;
            margin-bottom: 10px;
            text-align: center;
            text-shadow: 3px 3px 0px #ffe66d;
            line-height: 1.2;
        }

        .subtitle {
            text-align: center;
            font-size: 1.5rem;
            color: #4ecdc4;
            font-weight: 600;
            margin-bottom: 30px;
        }

        h2 {
            font-family: 'Fredoka', sans-serif;
            color: #4ecdc4;
            font-size: 2.2rem;
            margin: 40px 0 20px;
            padding: 15px 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border-radius: 15px;
            box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }

        h3 {
            font-family: 'Fredoka', sans-serif;
            color: #ff6b6b;
            font-size: 1.6rem;
            margin: 25px 0 15px;
            padding-left: 15px;
            border-left: 5px solid #ffe66d;
        }

        p {
            margin: 15px 0;
            font-size: 1.1rem;
            line-height: 1.8;
        }

        ul, ol {
            margin: 15px 0 15px 30px;
            font-size: 1.1rem;
        }

        li {
            margin: 10px 0;
            padding-left: 10px;
        }

        strong {
            color: #ff6b6b;
            font-weight: 700;
        }

        .svg-container {
            margin: 40px 0;
            padding: 30px;
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            border-radius: 20px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            text-align: center;
        }

        .svg-container svg {
            max-width: 100%;
            height: auto;
            background: white;
            border-radius: 15px;
            padding: 20px;
        }

        img {
            max-width: 100%;
            height: auto;
            border-radius: 15px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.2);
        }

        .quiz {
            background: linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%);
            padding: 25px;
            border-radius: 20px;
            margin: 30px 0;
            box-shadow: 0 8px 25px rgba(253, 203, 110, 0.4);
            border: 4px solid #fdcb6e;
        }

        .quiz h3 {
            color: #d63031;
            border: none;
            padding: 0;
            margin-bottom: 15px;
        }

        .quiz-question {
            font-weight: 700;
            margin-bottom: 15px;
            font-size: 1.2rem;
            color: #2d3436;
        }

        .answer {
            display: none;
            margin-top: 15px;
            padding: 15px;
            background: white;
            border-left: 6px solid #00b894;
            border-radius: 10px;
            font-weight: 600;
        }

        .show-answer-btn {
            background: linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%);
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 25px;
            cursor: pointer;
            margin-top: 10px;
            font-size: 1rem;
            font-weight: 700;
            box-shadow: 0 4px 15px rgba(108, 92, 231, 0.4);
            transition: transform 0.2s, box-shadow 0.2s;
            font-family: 'Fredoka', sans-serif;
        }

        .show-answer-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(108, 92, 231, 0.6);
        }

        .example-box {
            background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
            padding: 20px;
            border-radius: 15px;
            margin: 20px 0;
            border: 3px dashed #ff6b6b;
        }

        .key-point {
            background: linear-gradient(135deg, #ffeaa7 0%, #ffe66d 100%);
            padding: 15px 20px;
            border-radius: 15px;
            margin: 15px 0;
            border-left: 6px solid #fdcb6e;
            box-shadow: 0 4px 10px rgba(255, 230, 109, 0.3);
        }

        textarea {
            width: 100%;
            min-height: 100px;
            padding: 15px;
            border: 3px solid #dfe6e9;
            border-radius: 15px;
            font-family: 'Nunito', sans-serif;
            font-size: 1rem;
            resize: vertical;
        }

        @media print {
            body { background: white; padding: 0; }
            .show-answer-btn { display: none; }
            .answer { display: block !important; }
        }

        @media (max-width: 768px) {
            .container { padding: 30px 20px; }
            h1 { font-size: 2.5rem; }
            h2 { font-size: 1.8rem; }
        }
    </style>
</head>
<body>
    <div class="container">
        ${content}
    </div>
    <script>
        function toggleAnswer(id) {
            const answer = document.getElementById(id);
            const btn = event.target;
            if (answer.style.display === 'none' || answer.style.display === '') {
                answer.style.display = 'block';
                btn.textContent = '🙈 Hide Answer';
            } else {
                answer.style.display = 'none';
                btn.textContent = '👀 Show Answer';
            }
        }
        window.scrollToTop = function() { window.scrollTo({top: 0, behavior: 'smooth'}); }
    </script>
</body>
</html>`;
}

// Answer learning questions conversationally
async function answerLearningQuestion(data, sendResponse) {
  try {
    const { question, difficulty = 'intermediate', conversationHistory = [] } = data;

    const hasLanguageModel = typeof LanguageModel !== 'undefined';
    const languageModelAPI = hasLanguageModel ? LanguageModel : ai.languageModel;
    const availability = await languageModelAPI.availability();

    if (availability !== 'readily' && availability !== 'available') {
      sendResponse({
        success: false,
        error: `AI not ready. Status: ${availability}`
      });
      return;
    }

    // Build conversation context
    let contextPrompt = buildConversationalPrompt(difficulty);

    // Add conversation history for context
    if (conversationHistory.length > 0) {
      contextPrompt += '\n\n**Previous Conversation:**\n';
      conversationHistory.forEach((item, idx) => {
        contextPrompt += `Q${idx + 1}: ${item.question}\n`;
        contextPrompt += `A${idx + 1}: ${item.answer.substring(0, 200)}...\n\n`;
      });
    }

    contextPrompt += `\n**Current Question:** ${question}\n\nProvide a clear, comprehensive answer:`;

    const session = await languageModelAPI.create({
      temperature: 0.7,
      topK: 40
    });

    console.log('Answering question:', question);
    const answer = await session.prompt(contextPrompt);

    session.destroy();

    sendResponse({
      success: true,
      answer: answer,
      question: question
    });

  } catch (error) {
    console.error('Question answering error:', error);
    sendResponse({
      success: false,
      error: error.message
    });
  }
}

function buildConversationalPrompt(difficulty) {
  const difficultyGuide = {
    beginner: 'Explain in simple, everyday language like you\'re talking to a curious 12-year-old. Use analogies and real-world examples. Avoid jargon.',
    intermediate: 'Use clear language with some technical terms explained. Assume basic knowledge but explain concepts thoroughly.',
    advanced: 'Use precise technical language. Provide in-depth explanations with nuance. Assume strong background knowledge.'
  };

  return `You are a friendly, knowledgeable learning assistant. Answer questions clearly and helpfully.

**Difficulty Level:** ${difficulty.toUpperCase()}
${difficultyGuide[difficulty]}

**Guidelines:**
- Be concise but thorough (aim for 150-300 words)
- Use bullet points for lists
- Include 1-2 real-world examples when relevant
- Break complex topics into digestible parts
- Use bold (**text**) for key terms
- If the question is unclear, answer what you think they're asking
- Be encouraging and educational
- Don't use SVGs or HTML - just plain text with simple markdown

**Tone:** Friendly, clear, and educational - like a helpful tutor.`;
}
