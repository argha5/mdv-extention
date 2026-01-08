/**
 * Obsidian Features Handler
 * Implements Wikilinks, Frontmatter parsing, and specialized path resolution
 */

export class ObsidianFeatures {
    constructor(options = {}) {
        this.options = options;
    }

    /**
     * Pre-process content before markdown parsing
     * Handles Frontmatter stripping and Wikilink transformation
     */
    process(content) {
        let processed = content;
        const metadata = this.parseFrontmatter(content);

        // Strip frontmatter from display content if requested
        if (metadata.hasFrontmatter) {
            processed = processed.replace(/^---[\s\S]+?---\n/, '');
        }

        // Transform Wikilinks [[Link]] -> [Link](Link)
        processed = this.transformWikilinks(processed);

        // Transform Callouts/Admonitions (Obsidian style)
        processed = this.transformCallouts(processed);

        return {
            content: processed,
            metadata: metadata.data
        };
    }

    /**
     * Transform [[Link]] to standard markdown links
     */
    transformWikilinks(content) {
        // Regex for [[Link]] or [[Link|Label]]
        return content.replace(/\[\[([^\]]+)\]\]/g, (match, text) => {
            const parts = text.split('|');
            const link = parts[0].trim();
            const label = parts[1] ? parts[1].trim() : link;

            // Simple resolution: assume relative link with .md extension if missing
            let href = link;
            if (!href.startsWith('http') && !href.startsWith('/') && !href.includes('.')) {
                href += '.md';
            }

            // Handle anchor links in wikilinks [[Link#Heading]]
            href = href.replace('#', '.md#');

            return `[${label}](${href})`;
        });
    }

    /**
     * Parse YAML Frontmatter
     */
    parseFrontmatter(content) {
        const frontmatterRegex = /^---\n([\s\S]+?)\n---/;
        const match = content.match(frontmatterRegex);

        if (!match) {
            return { hasFrontmatter: false, data: {} };
        }

        const yamlStr = match[1];
        const data = {};

        // Simple YAML parser (since we don't have a full YAML lib yet)
        // Supports key: value lines
        yamlStr.split('\n').forEach(line => {
            const parts = line.split(':');
            if (parts.length >= 2) {
                const key = parts[0].trim();
                const value = parts.slice(1).join(':').trim().replace(/^['"]|['"]$/g, ''); // strip quotes
                data[key] = value;
            }
        });

        return { hasFrontmatter: true, data };
    }

    /**
     * Transform Obsidian Callouts
     * > [!INFO] Title
     * > Content
     */
    transformCallouts(content) {
        const calloutRegex = /^>\s*\[!([a-zA-Z-]+)\](.*)\n((?:>\s*.*\n?)*)/gm;

        return content.replace(calloutRegex, (match, type, title, body) => {
            const typeClass = type.toLowerCase();
            const displayTitle = title.trim() || type.charAt(0).toUpperCase() + type.slice(1);

            // Clean up body (remove > prefix)
            const cleanBody = body.replace(/^>\s?/gm, '');

            return `<div class="mv-callout mv-callout-${typeClass}">
<div class="mv-callout-title">${displayTitle}</div>
<div class="mv-callout-content">

${cleanBody}

</div>
</div>`;
        });
    }
}

export const obsidianFeatures = new ObsidianFeatures();
export default obsidianFeatures;
