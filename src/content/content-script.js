/**
 * Content Script - Main entry point for markdown rendering
 */

/**
 * Content Script - Main entry point for markdown rendering
 */

(async function () {
    'use strict';

    // Prevent double initialization with a more robust check
    if (window.__markdownViewerInitialized) {
        console.log('[Markdown Viewer] Already initialized, skipping');
        return;
    }

    console.log('[Markdown Viewer] Content script starting...');

    // Mark as initialized immediately
    window.__markdownViewerInitialized = true;

    // Freeze the flag to prevent tampering
    Object.defineProperty(window, '__markdownViewerInitialized', {
        value: true,
        writable: false,
        configurable: false
    });

    /**
     * Main Markdown Renderer Class
     */
    class MarkdownRenderer {
        constructor(settings) {
            this.settings = settings;
            this.rawContent = '';
            this.container = null;
            this.isRawView = false;
            this.tocItems = [];
        }

        async render(content) {
            this.rawContent = content;

            // Create main container
            this.container = document.createElement('div');
            this.container.id = 'markdown-viewer-root';
            this.container.className = `mv-container theme-${this.settings.theme}`;
            if (this.settings.darkMode) {
                this.container.classList.add('dark-mode');
            }
            if (this.settings.focusMode) {
                this.container.classList.add('focus-mode');
            }

            // Create wrapper for content
            const wrapper = document.createElement('div');
            wrapper.className = 'mv-wrapper';
            wrapper.style.maxWidth = `${this.settings.readingWidth}px`;

            // Create content area
            const contentArea = document.createElement('article');
            contentArea.className = 'mv-content markdown-body';

            // Load parser and render
            await this.loadParser();
            const parsed = await this.parseContent(content);
            contentArea.innerHTML = parsed.html;

            // Extract TOC
            this.extractToc(contentArea);

            // Add TOC sidebar if enabled
            if (this.settings.enableToc && this.tocItems.length > 2) {
                const toc = this.createTocSidebar();
                this.container.appendChild(toc);
            }

            wrapper.appendChild(contentArea);
            this.container.appendChild(wrapper);

            // Create toolbar
            const toolbar = this.createToolbar();
            this.container.appendChild(toolbar);

            // Replace body content
            document.body.innerHTML = '';
            document.body.appendChild(this.container);

            // Set page title from first H1
            this.setPageTitle(contentArea);

            // Post-process: Load Mermaid/Math if needed
            await this.postProcess(contentArea, parsed.features);

            // Add syntax highlighting
            if (parsed.features.includes('highlight')) {
                await this.highlightCode(contentArea);
            }
        }

        async loadParser() {
            // Parser is now preloaded via manifest
            if (typeof marked === 'undefined') {
                console.error('[Markdown Viewer] FATAL: marked library not found!');
                throw new Error('marked library not loaded');
            }
        }

        async parseContent(content) {
            // Ensure marked is available
            if (typeof marked === 'undefined') {
                throw new Error('marked library not loaded');
            }

            // Configure marked
            marked.setOptions({
                gfm: true,
                breaks: false,
                headerIds: true,
                mangle: false
            });

            let html = marked.parse(content);

            // Process emoji
            if (this.settings.enableEmoji) {
                html = this.processEmoji(html);
            }

            // Detect features needed
            const features = ['gfm', 'highlight'];
            if (/graph\s+TD|sequenceDiagram|flowchart|gantt|pie|classDiagram/i.test(content)) {
                features.push('mermaid');
            }
            if (/\$\$[\s\S]+?\$\$|\$[^$\n]+\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]/m.test(content)) {
                features.push('math');
            }

            return { html, features };
        }

        processEmoji(html) {
            const emojiMap = {
                ':smile:': '😄', ':laughing:': '😆', ':blush:': '😊',
                ':heart:': '❤️', ':star:': '⭐', ':fire:': '🔥',
                ':thumbsup:': '👍', ':thumbsdown:': '👎', ':clap:': '👏',
                ':rocket:': '🚀', ':warning:': '⚠️', ':bulb:': '💡',
                ':memo:': '📝', ':book:': '📖', ':link:': '🔗',
                ':check:': '✅', ':x:': '❌', ':question:': '❓',
                ':info:': 'ℹ️', ':sparkles:': '✨', ':zap:': '⚡',
                ':bug:': '🐛', ':gear:': '⚙️', ':lock:': '🔒',
                ':key:': '🔑', ':eyes:': '👀', ':wave:': '👋',
                ':100:': '💯', ':tada:': '🎉', ':party:': '🎊'
            };
            return html.replace(/:[\w+-]+:/g, match => emojiMap[match] || match);
        }

        extractToc(container) {
            this.tocItems = [];
            const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
            headings.forEach((heading, index) => {
                const level = parseInt(heading.tagName.charAt(1));
                const text = heading.textContent;
                let id = heading.id;

                if (!id) {
                    id = text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-') || `heading-${index}`;
                    heading.id = id;
                }

                this.tocItems.push({ level, text, id });
            });
        }

        createTocSidebar() {
            const sidebar = document.createElement('nav');
            sidebar.className = 'mv-toc';
            sidebar.innerHTML = '<h4>Table of Contents</h4>';

            const list = document.createElement('ul');
            this.tocItems.forEach(item => {
                const li = document.createElement('li');
                li.className = `toc-level-${item.level}`;
                li.innerHTML = `<a href="#${item.id}">${item.text}</a>`;
                list.appendChild(li);
            });

            sidebar.appendChild(list);
            return sidebar;
        }

        createToolbar() {
            const toolbar = document.createElement('div');
            toolbar.className = 'mv-toolbar';
            toolbar.innerHTML = `
          <button class="mv-btn" id="mv-toggle-raw" title="Toggle Raw/Rendered">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M4.708 5.578L2.061 8.224l2.647 2.646-.708.708-3-3V7.87l3-3 .708.708zm7.292 5.584l2.647-2.646-2.647-2.646.708-.708 3 3v.708l-3 3-.708-.708zM5.5 3h1l4 10h-1L5.5 3z"/>
            </svg>
          </button>
          <button class="mv-btn" id="mv-toggle-dark" title="Toggle Dark Mode">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0 1a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM8 0a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 0zm0 13a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 13zm8-5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 .5.5zM3 8a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2A.5.5 0 0 1 3 8z"/>
            </svg>
          </button>
          <button class="mv-btn" id="mv-toggle-toc" title="Toggle TOC">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M2 2h12v2H2V2zm0 4h12v2H2V6zm0 4h8v2H2v-2z"/>
            </svg>
          </button>
          <button class="mv-btn" id="mv-toggle-focus" title="Focus Mode">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 3.5a.5.5 0 0 0-1 0V9H2.5a.5.5 0 0 0 0 1H7v5.5a.5.5 0 0 0 1 0V10h4.5a.5.5 0 0 0 0-1H8V3.5z"/>
            </svg>
          </button>
          <div style="width: 1px; height: 24px; background: #d0d7de; margin: 0 4px;"></div>
          <button class="mv-btn" id="mv-edit-file" title="Edit File">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M11.013 1.427a1.75 1.75 0 012.474 0l1.086 1.086a1.75 1.75 0 010 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.928a.75.75 0 01-.927-.927l.928-3.251a1.75 1.75 0 01.445-.756l8.61-8.61zm1.414 1.06a.25.25 0 00-.354 0L10.811 3.75l1.439 1.44 1.263-1.263a.25.25 0 000-.354l-1.086-1.086zM11.189 6.25L9.75 4.81l-6.286 6.287a.25.25 0 00-.064.108l-.558 1.953 1.953-.558a.249.249 0 00.108-.064l6.286-6.286z"/>
            </svg>
          </button>
        `;

            // Event listeners
            toolbar.querySelector('#mv-toggle-raw').addEventListener('click', () => this.toggleRawView());
            toolbar.querySelector('#mv-toggle-dark').addEventListener('click', () => this.toggleDarkMode());
            toolbar.querySelector('#mv-toggle-toc').addEventListener('click', () => this.toggleToc());
            toolbar.querySelector('#mv-toggle-focus').addEventListener('click', () => this.toggleFocusMode());
            toolbar.querySelector('#mv-edit-file').addEventListener('click', () => this.openInEditor());

            return toolbar;
        }

        toggleRawView() {
            this.isRawView = !this.isRawView;
            const content = this.container.querySelector('.mv-content');
            if (this.isRawView) {
                content.innerHTML = `<pre class="raw-markdown">${this.escapeHtml(this.rawContent)}</pre>`;
            } else {
                this.render(this.rawContent);
            }
        }

        toggleDarkMode() {
            this.settings.darkMode = !this.settings.darkMode;
            this.container.classList.toggle('dark-mode');
            try {
                chrome.runtime.sendMessage({ type: 'SAVE_SETTINGS', settings: { darkMode: this.settings.darkMode } });
            } catch (e) {
                console.log('Could not save settings:', e);
            }
        }

        toggleToc() {
            const toc = this.container.querySelector('.mv-toc');
            if (toc) {
                toc.classList.toggle('hidden');
            }
        }

        toggleFocusMode() {
            this.settings.focusMode = !this.settings.focusMode;
            this.container.classList.toggle('focus-mode');
        }

        escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }

        setPageTitle(container) {
            const h1 = container.querySelector('h1');
            if (h1) {
                document.title = h1.textContent + ' - Markdown Viewer';
            }
        }

        async postProcess(container, features) {
            // Load Mermaid if needed
            if (features.includes('mermaid') && this.settings.enableMermaid) {
                await this.loadMermaid(container);
            }

            // Load Math if needed
            if (features.includes('math') && this.settings.enableMath) {
                await this.loadMath(container);
            }
        }

        async loadMermaid(container) {
            const codeBlocks = container.querySelectorAll('pre code.language-mermaid, pre code.mermaid');
            if (codeBlocks.length === 0) return;

            // Check for mermaid patterns in generic code blocks
            const genericBlocks = container.querySelectorAll('pre code');
            genericBlocks.forEach(block => {
                const text = block.textContent;
                if (/^(graph|sequenceDiagram|flowchart|gantt|pie|classDiagram)\s/m.test(text)) {
                    block.classList.add('language-mermaid');
                }
            });

            try {
                // Safely check for mermaid on window object
                if (typeof window.mermaid === 'undefined') {
                    console.error('[Markdown Viewer] Mermaid library not found on window object');
                    console.log('[Markdown Viewer] Window keys:', Object.keys(window).filter(k => k.startsWith('mer')));
                    return;
                }

                window.mermaid.initialize({
                    startOnLoad: false,
                    theme: this.settings.darkMode ? 'dark' : 'default'
                });

                const mermaidBlocks = container.querySelectorAll('pre code.language-mermaid');
                for (const block of mermaidBlocks) {
                    const pre = block.parentElement;
                    const div = document.createElement('div');
                    div.className = 'mermaid';
                    div.textContent = block.textContent;
                    pre.replaceWith(div);
                }

                await window.mermaid.run();
            } catch (e) {
                console.error('Mermaid loading failed:', e);
            }
        }

        async loadMath(container) {
            try {
                // Load KaTeX CSS if not already loaded
                if (!document.querySelector('link[href*="katex.min.css"]')) {
                    const link = document.createElement('link');
                    link.rel = 'stylesheet';
                    link.href = chrome.runtime.getURL('vendor/katex.min.css');
                    document.head.appendChild(link);
                }

                if (typeof window.renderMathInElement === 'undefined') {
                    console.error('[Markdown Viewer] KaTeX (renderMathInElement) not found');
                    return;
                }

                window.renderMathInElement(container, {
                    delimiters: [
                        { left: '$$', right: '$$', display: true },
                        { left: '$', right: '$', display: false },
                        { left: '\\[', right: '\\]', display: true },
                        { left: '\\(', right: '\\)', display: false }
                    ],
                    throwOnError: false
                });
            } catch (e) {
                console.error('KaTeX loading failed:', e);
            }
        }

        async highlightCode(container) {
            const codeBlocks = container.querySelectorAll('pre code:not(.language-mermaid)');
            if (codeBlocks.length === 0) return;

            try {
                // Load highlight.js CSS if not already loaded
                if (!document.querySelector('link[href*="highlight-"]')) {
                    const link = document.createElement('link');
                    link.rel = 'stylesheet';
                    link.href = chrome.runtime.getURL(`vendor/highlight-${this.settings.darkMode ? 'dark' : 'light'}.min.css`);
                    document.head.appendChild(link);
                }

                if (typeof window.hljs === 'undefined') {
                    console.error('[Markdown Viewer] Highlight.js library not found');
                    return;
                }

                codeBlocks.forEach(block => {
                    window.hljs.highlightElement(block);
                });
            } catch (e) {
                console.error('Highlight.js loading failed:', e);
            }
        }

        updateSettings(newSettings) {
            this.settings = { ...this.settings, ...newSettings };
            // Re-render with new settings
            this.render(this.rawContent);
        }

        openInEditor() {
            try {
                chrome.runtime.sendMessage({ type: 'OPEN_EDITOR' });
            } catch (e) {
                console.log('Could not open editor:', e);
            }
        }
    }

    /**
     * Check if current page is raw markdown content
     */
    function isRawMarkdownPage() {
        // Check content type meta
        const contentTypeMeta = document.querySelector('meta[http-equiv="content-type"]');
        if (contentTypeMeta) {
            const content = contentTypeMeta.getAttribute('content') || '';
            if (content.includes('text/html')) return false;
        }

        // Check if body only contains pre or text
        const children = document.body.children;
        if (children.length === 1 && children[0].tagName === 'PRE') {
            return true;
        }

        // Check if page looks like plain text (no real HTML structure)
        const htmlElements = document.querySelectorAll('div, span, section, article, nav, header, footer');
        if (htmlElements.length > 3) return false;

        return true;
    }

    /**
     * Default settings fallback
     */
    function getDefaultSettings() {
        return {
            theme: 'github',
            darkMode: false,
            parser: 'marked',
            autoReload: true,
            scrollMemory: true,
            focusMode: false,
            readingWidth: 750,
            codeTheme: 'github',
            enableMermaid: true,
            enableMath: true,
            enableEmoji: true,
            enableToc: true
        };
    }

    /**
     * Auto-reload on file changes
     */
    function setupAutoReload(renderer) {
        if (!window.location.protocol.startsWith('file')) return;

        let lastModified = null;

        setInterval(async () => {
            try {
                const response = await fetch(window.location.href, { cache: 'no-store' });
                const modified = response.headers.get('last-modified');

                if (lastModified && modified !== lastModified) {
                    const content = await response.text();
                    renderer.render(content);
                }
                lastModified = modified;
            } catch (e) {
                // File access error, ignore
            }
        }, 1000);
    }

    /**
     * Restore scroll position
     */
    async function restoreScrollPosition() {
        try {
            const response = await chrome.runtime.sendMessage({
                type: 'GET_SCROLL_POSITION',
                url: window.location.href
            });
            if (response.position > 0) {
                setTimeout(() => {
                    window.scrollTo(0, response.position);
                }, 100);
            }
        } catch (e) {
            // Ignore
        }
    }

    /**
     * Save scroll position on scroll
     */
    function setupScrollMemory() {
        let scrollTimeout;
        window.addEventListener('scroll', () => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                chrome.runtime.sendMessage({
                    type: 'SAVE_SCROLL_POSITION',
                    url: window.location.href,
                    position: window.scrollY
                });
            }, 300);
        });
    }

    // --- Main Execution ---

    // Get page content
    const body = document.body;
    console.log('[Markdown Viewer] Body found:', body); // DEBUG LOG

    const rawContent = body.innerText || body.textContent || '';

    // Check if this looks like a raw markdown file
    if (!isRawMarkdownPage()) {
        console.log('Not a raw markdown page, skipping render');
        return;
    }

    // Fetch settings
    let settings;
    try {
        const response = await chrome.runtime.sendMessage({ type: 'GET_SETTINGS' });
        settings = response.settings;
    } catch (e) {
        settings = getDefaultSettings();
    }

    // Initialize renderer
    const renderer = new MarkdownRenderer(settings);
    await renderer.render(rawContent);

    // Setup auto-reload if enabled
    if (settings.autoReload) {
        setupAutoReload(renderer);
    }

    // Restore scroll position
    if (settings.scrollMemory) {
        await restoreScrollPosition();
        setupScrollMemory();
    }

    // Listen for settings updates
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.type === 'SETTINGS_UPDATED') {
            renderer.updateSettings(message.settings);
            sendResponse({ success: true });
        } else if (message.type === 'RENDER_MARKDOWN') {
            renderer.render(rawContent);
            sendResponse({ success: true });
        } else if (message.type === 'TOGGLE_RAW_VIEW') {
            renderer.toggleRawView();
            sendResponse({ success: true });
        } else if (message.type === 'PING') {
            sendResponse({ active: true });
        }
        return true;
    });

})();

