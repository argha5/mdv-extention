/**
 * Document Outline Generator
 * Optimized for both Viewer and Editor use
 */

export class DocumentOutline {
    constructor() {
        this.tocItems = [];
        this.activeId = null;
    }

    /**
     * Extract headings from content container
     */
    extract(container) {
        this.tocItems = [];
        const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');

        headings.forEach((heading, index) => {
            const level = parseInt(heading.tagName.charAt(1));
            const text = heading.innerText || heading.textContent;

            // Ensure ID exists
            let id = heading.id;
            if (!id) {
                id = this.generateId(text, index);
                heading.id = id;
            }

            this.tocItems.push({ level, text, id, element: heading });
        });

        return this.tocItems;
    }

    /**
     * Generate robust slug ID
     */
    generateId(text, index) {
        return text
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            || `heading-${index}`;
    }

    /**
     * Render sidebar DOM
     */
    render() {
        const nav = document.createElement('nav');
        nav.className = 'mv-toc';

        const header = document.createElement('div');
        header.className = 'mv-toc-header';
        header.innerHTML = `
      <h4>Outline</h4>
      <button class="mv-btn-icon" id="toc-close">×</button>
    `;
        nav.appendChild(header);

        const list = document.createElement('ul');

        if (this.tocItems.length === 0) {
            list.innerHTML = '<li class="empty">No headings found</li>';
        } else {
            this.tocItems.forEach(item => {
                const li = document.createElement('li');
                li.className = `toc-level-${item.level}`;
                li.dataset.target = item.id;
                li.textContent = item.text;

                li.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.scrollTo(item.id);
                });

                list.appendChild(li);
            });
        }

        nav.appendChild(list);
        return nav;
    }

    /**
     * Scroll to target
     */
    scrollTo(id) {
        const el = document.getElementById(id);
        if (el) {
            // Find scrollable parent (editor uses pane, viewer uses window/body)
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });

            // Update URL hash without jumping
            history.pushState(null, null, `#${id}`);
            this.highlightActive(id);
        }
    }

    /**
     * Highlight active heading based on scroll position
     */
    highlightActive(id) {
        if (this.activeId === id) return;

        const prev = document.querySelector(`.mv-toc li.active`);
        if (prev) prev.classList.remove('active');

        const current = document.querySelector(`.mv-toc li[data-target="${id}"]`);
        if (current) {
            current.classList.add('active');
            current.scrollIntoView({ behavior: 'nearest', block: 'nearest' });
        }

        this.activeId = id;
    }

    /**
     * Auto-highlight visible heading
     */
    updateScrollSpy() {
        // Find first heading in viewport
        for (const item of this.tocItems) {
            const rect = item.element.getBoundingClientRect();
            if (rect.top >= 0 && rect.top < 300) {
                this.highlightActive(item.id);
                break;
            }
        }
    }
}

export default new DocumentOutline();
