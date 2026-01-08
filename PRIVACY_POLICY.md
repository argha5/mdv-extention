# Privacy Policy for Next-Gen Markdown Viewer

**Effective Date:** January 8, 2026

## 1. Introduction
Welcome to **Next-Gen Markdown Viewer**. This Privacy Policy explains how we handle your information when you use our Chrome Extension. We are committed to protecting your privacy and ensuring you have complete control over your data.

**Project Homepage:** [https://github.com/argha5/mdv-extention](https://github.com/argha5/mdv-extention)

## 2. Data Collection
We employ a **Local-First** approach.
*   **No Remote Server:** We do not operate a backend server. Your files and data are processed entirely within your browser on your local machine.
*   **No Analytics:** We do not use Google Analytics, Mixpanel, or any other tracking software.

## 3. permissions Usage
*   **File Access (`file://`):** We request access to file URLs solely to render Markdown files located on your computer. This access is optional and must be explicitly granted by you.
*   **Browsing History:** This permission is technically required by Chrome to detect when you navigate to a `.md` file so we can trigger the viewer. We do *not* read, store, or transmit your browsing history.
*   **Storage:** We use local storage (`chrome.storage`) to save your preferences (e.g., Dark Mode) and remember your scroll position.

## 4. Third-Party Services
This extension is standalone. It loads libraries (`mermaid.js`, `katex`, etc.) from local files included in the extension package, not from CDNs. This ensures no third party can track your usage.

## 5. Contact
If you have questions about this policy, please open an issue on our [GitHub Repository](https://github.com/argha5/mdv-extention).
