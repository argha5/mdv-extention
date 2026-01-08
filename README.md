# Next-Gen Markdown Viewer

A powerful, fast, and privacy-first Chrome extension for viewing Markdown files with beautiful themes, diagrams, and math rendering.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

🌐 **Website**: [markdownviewer.dev](https://www.markdownviewer.dev/)

---

## ✨ Features

- 🎨 **6 Beautiful Themes** - GitHub, GitHub Dark, Solarized Light/Dark, Dracula, Monokai
- 🌙 **Dark Mode** - Easy on the eyes for late-night reading
- 📊 **Mermaid Diagrams** - Flowcharts, sequence diagrams, and more
- 🔢 **Math Rendering** - Beautiful LaTeX equations with KaTeX
- 💻 **Syntax Highlighting** - Code blocks with highlight.js
- 😊 **Emoji Support** - Convert `:smile:` to 😄
- 📑 **Table of Contents** - Auto-generated navigation
- ⚡ **Fast & Lightweight** - Optimized for performance
- 🔒 **Privacy-First** - All processing happens locally
- 📝 **Multi-Parser Support** - marked.js with markdown-it coming soon

---

## 🚀 Installation

### Method 1: From Chrome Web Store (Recommended)
*Coming soon after publishing*

1. Visit the [Chrome Web Store](#) *(link pending)*
2. Click "Add to Chrome"
3. Done! 🎉

### Method 2: Developer Mode (For Testing)

1. **Download the extension**
   - Download or clone this repository
   - Or extract the `Next-Gen-Markdown-Viewer.zip` file

2. **Open Chrome Extensions page**
   - Navigate to `chrome://extensions/`
   - Or click menu (⋮) → More Tools → Extensions

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the extension**
   - Click "Load unpacked"
   - Select the `markdownviewextention` folder
   - The extension icon should appear in your toolbar

5. **Enable File Access** ⚠️ **Important!**
   - In the extensions page, find "Next-Gen Markdown Viewer"
   - Click "Details"
   - Scroll down and enable **"Allow access to file URLs"**
   - This is required to view local `.md` files

---

## 📖 How to Use

### Viewing Local Markdown Files

1. **Create or locate a Markdown file**
   - Any file with `.md`, `.markdown`, `.mkd`, or `.mdwn` extension

2. **Open in Chrome**
   - Drag and drop the file into Chrome, OR
   - Right-click the file → Open with → Chrome, OR
   - Type `file:///` in Chrome's address bar and navigate to your file

3. **Enjoy the rendered view!**
   - The extension automatically detects and renders Markdown files
   - Click the extension icon to adjust settings

### Viewing Online Markdown Files

Simply navigate to any URL ending in `.md` or `.markdown`, and the extension will automatically render it!

---

## ⚙️ Settings & Customization

### Quick Settings (Popup)

Click the extension icon in your toolbar to access:

- **Theme**: Choose from 6 beautiful themes
- **Dark Mode**: Toggle dark mode on/off
- **Raw View**: Switch to see the original Markdown source
- **Focus Mode**: Distraction-free reading experience

### Advanced Settings

Click "More Settings" in the popup or right-click the extension icon → Options:

**General**
- 🔄 **Auto-Reload**: Automatically refresh when file changes
- 📍 **Remember Scroll Position**: Resume where you left off
- 📑 **Table of Contents**: Show/hide navigation sidebar

**Appearance**
- 🎨 **Color Theme**: 6 built-in themes
- 🌙 **Dark Mode**: System or manual toggle
- 📏 **Content Width**: Adjust reading width (400-2000px)

**Parsing & Rendering**
- 📊 **Mermaid Diagrams**: Enable/disable diagram rendering
- 🔢 **Math (KaTeX)**: Enable/disable LaTeX equations
- 😊 **Emoji Support**: Convert `:emoji:` codes

---

## 🎯 Example Markdown File

Create a file called `example.md` and paste this content:

```markdown
# Welcome to Markdown Viewer!

This is a **bold** statement and this is *italic*.

## Features Demo

### Code Block with Syntax Highlighting
\`\`\`javascript
function greet(name) {
  console.log(`Hello, ${name}!`);
}
greet("World");
\`\`\`

### Mermaid Diagram
\`\`\`mermaid
graph TD
    A[Start] --> B{Is it working?}
    B -->|Yes| C[Great!]
    B -->|No| D[Check settings]
    D --> A
\`\`\`

### Math Equation
Inline math: $E = mc^2$

Block math:
$$
\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}
$$

### Task List
- [x] Install extension
- [x] Open markdown file
- [ ] Customize theme
- [ ] Share with friends

### Emoji
I :heart: Markdown! :rocket: :star:

### Table
| Feature | Status |
|---------|--------|
| Themes | ✅ |
| Diagrams | ✅ |
| Math | ✅ |
```

Now open `example.md` in Chrome to see everything in action!

---

## 🛠️ Troubleshooting

### Markdown file shows as plain text
- **Solution**: Make sure "Allow access to file URLs" is enabled in `chrome://extensions/`

### Mermaid diagrams not rendering
- **Solution**: Enable "Mermaid Diagrams" in the extension settings

### Math equations not displaying
- **Solution**: Enable "Math (KaTeX)" in the extension settings

### Extension icon doesn't appear
- **Solution**: Pin the extension by clicking the puzzle icon in Chrome's toolbar

### File won't open
- **Solution**: Ensure the file has a valid Markdown extension (`.md`, `.markdown`, `.mkd`, `.mdwn`)

---

## 🎨 Supported Themes

1. **GitHub** - Classic GitHub style (light)
2. **GitHub Dark** - GitHub's dark mode
3. **Solarized Light** - Easy on the eyes
4. **Solarized Dark** - Dark variant of Solarized
5. **Dracula** - Popular dark theme
6. **Monokai** - Code editor inspired

---

## 📚 Supported Markdown Features

- ✅ Headers (H1-H6)
- ✅ Emphasis (bold, italic, strikethrough)
- ✅ Lists (ordered, unordered, task lists)
- ✅ Links and images
- ✅ Code blocks with syntax highlighting
- ✅ Tables
- ✅ Blockquotes
- ✅ Horizontal rules
- ✅ HTML (sanitized)
- ✅ Footnotes
- ✅ Mermaid diagrams
- ✅ LaTeX math equations
- ✅ Emoji shortcuts

---

## 🔐 Privacy & Security

- **100% Local Processing**: All Markdown rendering happens in your browser
- **No Data Collection**: We don't track or collect any user data
- **No External Requests**: Works completely offline
- **Open Source**: Review the code yourself

---

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🌐 Links

- **Website**: [markdownviewer.dev](https://www.markdownviewer.dev/)
- **Chrome Web Store**: *Coming soon*
- **Report Issues**: [GitHub Issues](#)
- **Documentation**: [Full Docs](https://www.markdownviewer.dev/docs)

---

## 💖 Support

If you find this extension helpful, please:
- ⭐ Star this repository
- 🐦 Share on social media
- ☕ [Buy me a coffee](#)
- ✍️ Leave a review on the Chrome Web Store

---

**Made with ❤️ by the Markdown Viewer Team**

*Enjoying beautiful Markdown files since 2026* ✨
