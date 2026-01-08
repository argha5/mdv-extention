/**
 * Parser Manager - Multi-parser support with profile-based auto-selection
 */

import obsidianFeatures from '../obsidian-features.js';

// Parser configurations
const PARSERS = {
    marked: {
        name: 'Marked',
        description: 'Fast rendering for large files',
        filePattern: /\.(md|markdown)$/i,
        options: {
            gfm: true,
            breaks: false,
            pedantic: false,
            headerIds: true,
            mangle: false
        }
    },
    'markdown-it': {
        name: 'Markdown-It',
        description: 'Extensible with plugins',
        options: {
            html: true,
            linkify: true,
            typographer: true
        }
    }
};

// Parser profiles for different document types
const PROFILES = {
    technical: {
        name: 'Technical Docs',
        parser: 'marked',
        features: ['gfm', 'mermaid', 'math', 'highlight', 'toc'],
        patterns: [/graph\s+TD/i, /sequenceDiagram/i, /\$\$.+\$\$/s, /```\w+/]
    },
    creative: {
        name: 'Creative Writing',
        parser: 'marked',
        features: ['typography', 'emoji'],
        patterns: [/^#{1,2}\s+Chapter/im, /^>\s+".*"/m]
    },
    github: {
        name: 'GitHub README',
        parser: 'marked',
        features: ['gfm', 'emoji', 'highlight', 'toc'],
        patterns: [/!\[.*\]\(.*\)/m, /\[!\[.*\]\(.*\)\]\(.*\)/]
    },
    default: {
        name: 'Default',
        parser: 'marked',
        features: ['gfm', 'highlight', 'emoji']
    }
};

export class ParserManager {
    constructor() {
        this.currentParser = null;
        this.currentProfile = null;
        this.markedInstance = null;
    }

    /**
     * Initialize markdown parser
     */
    async initialize() {
        // Load marked.js (our primary parser)
        if (typeof marked === 'undefined') {
            await this.loadMarked();
        }
        this.markedInstance = marked;
        this.currentParser = 'marked';
    }

    /**
     * Load marked.js library
     */
    async loadMarked() {
        return new Promise((resolve, reject) => {
            if (typeof marked !== 'undefined') {
                resolve();
                return;
            }

            const script = document.createElement('script');
            script.src = chrome.runtime.getURL('vendor/marked.min.js');
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    /**
     * Detect profile based on content
     */
    detectProfile(content) {
        for (const [id, profile] of Object.entries(PROFILES)) {
            if (id === 'default') continue;

            const matchCount = profile.patterns?.filter(pattern =>
                pattern.test(content)
            ).length || 0;

            if (matchCount >= 2 || (profile.patterns?.length === 1 && matchCount === 1)) {
                return { id, ...profile };
            }
        }

        return { id: 'default', ...PROFILES.default };
    }

    /**
     * Configure parser based on profile
     */
    configureParser(profile) {
        if (!this.markedInstance) return;

        const options = {
            gfm: profile.features.includes('gfm'),
            breaks: false,
            headerIds: true,
            mangle: false
        };

        this.markedInstance.setOptions(options);
        this.currentProfile = profile;
    }

    /**
     * Parse markdown content
     */
    async parse(content, options = {}) {
        if (!this.markedInstance) {
            await this.initialize();
        }

        // Detect profile if not specified
        const profile = options.profile || this.detectProfile(content);
        this.configureParser(profile);

        // Pre-process Obsidian features (Wikilinks, Frontmatter)
        const processed = obsidianFeatures.process(content);
        let finalContent = processed.content;

        // Parse markdown
        let html = this.markedInstance.parse(finalContent);

        // Post-processing
        html = this.processEmoji(html, profile);
        html = this.addHeaderIds(html);

        return {
            html,
            profile,
            features: profile.features
        };
    }

    /**
     * Convert emoji shortcodes to unicode
     */
    processEmoji(html, profile) {
        if (!profile.features.includes('emoji')) return html;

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

    /**
     * Add IDs to headers for TOC linking
     */
    addHeaderIds(html) {
        let headingIndex = 0;
        return html.replace(/<h([1-6])([^>]*)>([^<]+)<\/h\1>/gi, (match, level, attrs, text) => {
            if (attrs.includes('id=')) return match;

            const id = text
                .toLowerCase()
                .replace(/[^\w\s-]/g, '')
                .replace(/\s+/g, '-')
                .replace(/-+/g, '-')
                .trim() || `heading-${++headingIndex}`;

            return `<h${level}${attrs} id="${id}">${text}</h${level}>`;
        });
    }

    /**
     * Get current parser info
     */
    getParserInfo() {
        return {
            parser: this.currentParser,
            profile: this.currentProfile,
            available: Object.keys(PARSERS)
        };
    }
}

export const parserManager = new ParserManager();
export default parserManager;
