/**
 * File Detector - Detects markdown files by extension and MIME type
 */

const MARKDOWN_EXTENSIONS = ['.md', '.markdown', '.mkd', '.mdwn'];
const MARKDOWN_MIME_TYPES = ['text/markdown', 'text/x-markdown'];

export const FileDetector = {
    /**
     * Check if URL points to a markdown file by extension
     */
    hasMarkdownExtension(url) {
        try {
            const parsedUrl = new URL(url);
            const pathname = parsedUrl.pathname.toLowerCase();
            // Remove query string and hash for extension check
            const cleanPath = pathname.split('?')[0].split('#')[0];
            return MARKDOWN_EXTENSIONS.some(ext => cleanPath.endsWith(ext));
        } catch (e) {
            return false;
        }
    },

    /**
     * Check if content type indicates markdown
     */
    isMarkdownMimeType(contentType) {
        if (!contentType) return false;
        const mimeType = contentType.split(';')[0].trim().toLowerCase();
        return MARKDOWN_MIME_TYPES.includes(mimeType);
    },

    /**
     * Determine document type based on URL and content
     */
    getDocumentType(url) {
        if (url.startsWith('file://')) {
            return 'local';
        } else if (url.includes('github.com') || url.includes('raw.githubusercontent.com')) {
            return 'github';
        } else if (url.includes('gitlab.com')) {
            return 'gitlab';
        } else if (url.startsWith('http')) {
            return 'remote';
        }
        return 'unknown';
    },

    /**
     * Check if current page content is likely markdown
     */
    isMarkdownContent(content) {
        if (!content || typeof content !== 'string') return false;

        // Check for common markdown patterns
        const markdownPatterns = [
            /^#{1,6}\s+.+$/m,           // Headers
            /^\s*[-*+]\s+.+$/m,          // Unordered lists
            /^\s*\d+\.\s+.+$/m,          // Ordered lists
            /\[.+\]\(.+\)/,              // Links
            /```[\s\S]*?```/,            // Fenced code blocks
            /^\s*>\s+.+$/m,              // Block quotes
            /\*\*.+\*\*|\*.+\*/,         // Bold/Italic
            /^\s*[-*_]{3,}\s*$/m,        // Horizontal rules
            /^\|.+\|$/m                  // Tables
        ];

        let matchCount = 0;
        for (const pattern of markdownPatterns) {
            if (pattern.test(content)) {
                matchCount++;
            }
        }

        // If 3+ patterns match, likely markdown
        return matchCount >= 3;
    },

    /**
     * Get file name from URL
     */
    getFileName(url) {
        try {
            const parsedUrl = new URL(url);
            const pathname = parsedUrl.pathname;
            const segments = pathname.split('/');
            return segments[segments.length - 1] || 'untitled.md';
        } catch (e) {
            return 'untitled.md';
        }
    },

    /**
     * Get file extension from URL
     */
    getExtension(url) {
        const fileName = this.getFileName(url);
        const dotIndex = fileName.lastIndexOf('.');
        return dotIndex > 0 ? fileName.slice(dotIndex) : '';
    }
};

export default FileDetector;
