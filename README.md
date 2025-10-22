# 🎓 AI Learning Tool - Chrome Extension

Generate comprehensive, interactive learning content on any topic using Chrome's built-in AI (Gemini Nano).

## ✨ Features

- **AI-Powered Content Generation**: Create complete learning pages on any topic
- **Difficulty Levels**: Beginner, Intermediate, or Advanced content
- **Interactive Learning**: Generated pages include quizzes, examples, and practice exercises
- **Visual Learning**: AI generates SVG diagrams and infographics for key concepts
- **Offline-First**: Uses Chrome's built-in AI (runs locally after initial model download)
- **Privacy-Friendly**: All processing happens on your device
- **Save Locally**: Export learning content as standalone HTML files

## 🚀 Installation

### Prerequisites

1. **Chrome 128 or later** (Canary/Dev recommended)
2. **Enable Chrome AI flags**:
   - Navigate to: `chrome://flags/#prompt-api-for-gemini-nano`
   - Set to **Enabled**
   - Relaunch Chrome

### Install the Extension

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top-right)
4. Click **Load unpacked**
5. Select the `learning-tool` folder

### First-Time Setup

On first use, Chrome will download the AI model (~1.5 GB):
- This is a one-time download
- Takes 5-10 minutes depending on your connection
- Runs in the background - you can continue using Chrome
- The extension will show download status

## 📖 How to Use

1. **Click the extension icon** in your Chrome toolbar
2. **Enter a topic** you want to learn about
   - Examples: "Photosynthesis", "JavaScript Promises", "World War II"
3. **Select difficulty level**:
   - **Beginner**: Simple language, foundational concepts
   - **Intermediate**: Technical terms with explanations
   - **Advanced**: In-depth coverage, assumes background knowledge
4. **Click "Generate Learning Content"**
   - Wait 20-40 seconds for AI to create your content
5. **Click "Save to File"**
   - Choose where to save your HTML learning page
   - Open it in any browser - it works offline!

## 🎨 Generated Content Includes

Each learning page contains:
- **Overview** with clear learning objectives
- **3-5 Structured Lessons** with:
  - Engaging introductions
  - Clear explanations with examples
  - SVG diagrams and visual aids
  - Practice activities
  - Knowledge check questions
- **Practice Section** with quiz questions
- **Summary** with key takeaways
- **Glossary** of important terms
- **Interactive elements** with immediate feedback

## 🏗️ Project Structure

```
learning-tool/
├── manifest.json           # Extension configuration
├── background.js          # Service worker & AI integration
├── sidepanel/
│   ├── sidepanel.html    # UI layout
│   ├── sidepanel.css     # Styles
│   └── sidepanel.js      # UI logic & file saving
├── utils/
│   ├── ai-session.js     # AI session management
│   └── prompts.js        # System prompts
├── templates/
│   ├── base-template.html     # HTML template
│   └── lesson-section.html    # Lesson structure
└── images/
    └── icon.svg          # Extension icon
```

## 🔧 Technical Details

### Chrome Built-in AI APIs Used

- **Prompt API**: Generates learning content using Gemini Nano
- **Language Model API**: Manages AI sessions and context
- **Downloads API**: Saves generated files locally
- **File System Access API**: Lets users choose save location

### System Prompt Design

The AI uses a comprehensive system prompt based on:
- **Bloom's Taxonomy** for cognitive progression
- **5E Instructional Model** (Engage, Explore, Explain, Elaborate, Evaluate)
- **Cognitive Load Theory** for effective chunking
- **Scaffolding principles** for gradual complexity
- **Active learning** strategies

### Content Structure

Generated HTML pages are:
- **Standalone**: Work offline, no external dependencies
- **Responsive**: Mobile, tablet, and desktop friendly
- **Accessible**: Semantic HTML, ARIA labels, keyboard navigation
- **Interactive**: JavaScript-powered quizzes with feedback
- **Print-friendly**: Optimized for printing/PDF conversion

## 🎯 Use Cases

- **Self-Study**: Learn new topics at your own pace
- **Exam Prep**: Generate comprehensive study guides
- **Teaching**: Create lesson materials quickly
- **Homeschooling**: Custom educational content
- **Corporate Training**: Quick reference materials
- **Research**: Understand new fields or concepts

## 📝 Example Topics

- **Science**: Photosynthesis, Quantum Mechanics, Climate Change
- **Technology**: Machine Learning, Blockchain, REST APIs
- **History**: Ancient Rome, World War II, Renaissance
- **Math**: Calculus, Linear Algebra, Statistics
- **Languages**: Spanish Grammar, Japanese Writing Systems
- **Business**: Project Management, Marketing Strategies

## ⚙️ Configuration

### Difficulty Levels

**Beginner**:
- Simple, everyday language
- Extensive explanations
- Many examples
- Foundational concepts only

**Intermediate**:
- Professional language
- Technical terms with definitions
- Thorough explanations
- Balanced complexity

**Advanced**:
- Precise technical language
- In-depth analysis
- Advanced concepts
- Assumes prior knowledge

## 🐛 Troubleshooting

### "AI Unavailable" Error

1. Check Chrome flags: `chrome://flags/#prompt-api-for-gemini-nano`
2. Ensure you're on Chrome 128+ (check `chrome://version`)
3. Try Chrome Canary/Dev channel for latest features
4. Restart Chrome after enabling flags

### "Downloading" Status

- First-time setup downloads AI model (~1.5 GB)
- Takes 5-10 minutes
- Check progress in Chrome DevTools console
- Don't interrupt the download

### Generated Content Issues

- **Incomplete content**: Try regenerating with more specific topic
- **Too simple/complex**: Adjust difficulty level
- **Missing diagrams**: Some topics may not generate SVG diagrams

### File Saving Issues

- **Permission denied**: Check browser download settings
- **File not saving**: Try the Downloads API fallback
- **Large files**: Some complex topics generate larger HTML files

## 🔒 Privacy & Security

- **100% Local Processing**: AI runs on your device
- **No Data Sent**: Nothing uploaded to external servers
- **No Tracking**: No analytics or telemetry
- **Offline Capable**: Works without internet (after model download)
- **Open Source**: Code is transparent and auditable

## 🚧 Limitations

- **AI Model Size**: Requires ~1.5 GB disk space
- **Generation Time**: 20-40 seconds per topic
- **Token Limit**: Context window of ~4,096 tokens
- **Chrome Only**: Requires Chrome 128+ with AI features
- **Desktop Only**: Not available on mobile Chrome
- **Factual Accuracy**: AI may occasionally make mistakes - verify critical information

## 🛠️ Development

### Testing Locally

1. Make changes to source files
2. Go to `chrome://extensions/`
3. Click **Reload** on the extension card
4. Test changes in the side panel

### Debugging

- **Open DevTools** on the side panel: Right-click → Inspect
- **Service Worker logs**: chrome://extensions/ → inspect background.js
- **AI Status**: Check `await LanguageModel.availability()` in console

### Customization

**Change system prompt**: Edit `background.js` → `getSystemPrompt()`
**Modify UI**: Edit `sidepanel/sidepanel.css`
**Add features**: Extend `sidepanel/sidepanel.js`
**Template styling**: Edit `templates/base-template.html`

## 📚 Resources

- [Chrome AI Documentation](https://developer.chrome.com/docs/ai)
- [Prompt API Guide](https://developer.chrome.com/docs/ai/prompt-api)
- [Built-in AI APIs](https://developer.chrome.com/docs/ai/built-in-apis)
- [Extension Development](https://developer.chrome.com/docs/extensions/)

## 🤝 Contributing

Ideas for improvements:
- Add more topic suggestion categories
- Implement user history/favorites
- Add PDF export option
- Create template themes
- Multi-language support
- Collaborative learning features

## 📄 License

MIT License - Feel free to use and modify!

## 🙏 Acknowledgments

- Built with Chrome's built-in AI (Gemini Nano)
- Inspired by modern learning platforms
- Instructional design based on research-backed pedagogical frameworks

---

**Made with ❤️ for learners everywhere**

Generate comprehensive learning content on any topic, anytime, anywhere - all running locally on your device!
