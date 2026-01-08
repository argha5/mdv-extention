
import parserManager from '../lib/parsers/parser-manager.js';
import Storage from '../utils/storage.js';
import DocumentOutline from '../content/outline.js';

// Application State
const state = {
    fileHandle: null,
    isUnsaved: false,
    content: '',
    settings: {},
    darkMode: false,
    searchResults: []
};

// Elements
const elements = {
    editor: document.getElementById('markdown-editor'),
    preview: document.getElementById('preview-content'),
    lineNumbers: document.getElementById('line-numbers'),
    fileName: document.getElementById('file-name'),
    unsavedIndicator: document.getElementById('unsaved-indicator'),
    sidebar: document.getElementById('sidebar'),

    // Toolbar
    btnOpen: document.getElementById('btn-open'),
    btnSave: document.getElementById('btn-save'),
    btnSaveAs: document.getElementById('btn-save-as'),
    btnTheme: document.getElementById('btn-theme'),
    btnSidebar: document.getElementById('btn-toggle-sidebar'),

    // Status Bar
    statusBar: {
        cursor: document.getElementById('cursor-pos'),
        words: document.getElementById('word-count'),
        msg: document.getElementById('status-msg')
    },

    // Search
    searchOverlay: document.getElementById('search-overlay'),
    searchInput: document.getElementById('search-input'),
    replaceRow: document.getElementById('replace-row'),
    replaceInput: document.getElementById('replace-input'),
    searchCount: document.getElementById('search-count'),
    btnToggleReplace: document.getElementById('btn-toggle-replace'),
    btnFindPrev: document.getElementById('btn-find-prev'),
    btnFindNext: document.getElementById('btn-find-next'),
    btnReplace: document.getElementById('btn-replace'),
    btnReplaceAll: document.getElementById('btn-replace-all'),
    btnSearchClose: document.getElementById('btn-search-close')
};

document.addEventListener('DOMContentLoaded', async () => {
    await initialize();
});

async function initialize() {
    // Load settings
    state.settings = await Storage.getSettings();
    state.darkMode = state.settings.darkMode;
    applyTheme();

    // Initialize parser
    await parserManager.initialize();

    // Event Listeners
    elements.editor.addEventListener('input', handleInput);
    elements.editor.addEventListener('scroll', handleScroll);
    elements.editor.addEventListener('keydown', handleKeydown);
    elements.editor.addEventListener('click', updateCursorStatus);
    elements.editor.addEventListener('keyup', updateCursorStatus);

    elements.btnOpen.addEventListener('click', openFile);
    elements.btnSave.addEventListener('click', saveFile);
    elements.btnSaveAs.addEventListener('click', saveFileAs);
    elements.btnTheme.addEventListener('click', toggleTheme);
    elements.btnSidebar.addEventListener('click', toggleSidebar);

    // Search Event Listeners
    elements.btnToggleReplace.addEventListener('click', () => {
        elements.replaceRow.classList.toggle('hidden');
    });
    elements.btnSearchClose.addEventListener('click', closeSearch);
    elements.searchInput.addEventListener('input', debounce(performSearch, 300));
    elements.btnFindNext.addEventListener('click', () => navigateSearch(1));
    elements.btnFindPrev.addEventListener('click', () => navigateSearch(-1));
    elements.btnReplace.addEventListener('click', replaceCurrent);
    elements.btnReplaceAll.addEventListener('click', replaceAll);

    // Setup Autosave / Render Loop
    setInterval(renderPreview, 300); // Debounced render

    // Initial Render
    renderPreview();
    updateLineNumbers();
}

/**
 * File Operations (File System Access API)
 */
async function openFile() {
    try {
        const [handle] = await window.showOpenFilePicker({
            types: [{
                description: 'Markdown Files',
                accept: { 'text/markdown': ['.md', '.markdown', '.mkd', '.mdwn'] }
            }],
            multiple: false
        });

        state.fileHandle = handle;
        const file = await handle.getFile();
        const text = await file.text();

        loadFile(file.name, text);
        setStatus('File opened successfully');
    } catch (e) {
        if (e.name !== 'AbortError') {
            console.error('Open failed:', e);
            setStatus('Failed to open file', true);
        }
    }
}

async function saveFile() {
    if (!state.fileHandle) {
        return saveFileAs();
    }

    try {
        const writable = await state.fileHandle.createWritable();
        await writable.write(elements.editor.value);
        await writable.close();

        state.isUnsaved = false;
        updateUI();
        setStatus('File saved');
    } catch (e) {
        console.error('Save failed:', e);
        setStatus('Failed to save file', true);
    }
}

async function saveFileAs() {
    try {
        const handle = await window.showSaveFilePicker({
            types: [{
                description: 'Markdown File',
                accept: { 'text/markdown': ['.md'] }
            }],
            suggestedName: state.fileHandle?.name || 'Untitled.md'
        });

        state.fileHandle = handle;
        await saveFile();

        const file = await handle.getFile();
        elements.fileName.textContent = file.name;
    } catch (e) {
        // Ignore abort
    }
}

function loadFile(name, content) {
    state.content = content;
    elements.editor.value = content;
    elements.fileName.textContent = name;
    state.isUnsaved = false;

    updateLineNumbers();
    updateCursorStatus();
    renderPreview(true); // Force render
    updateUI();
}

/**
 * Editor Logic
 */
function handleInput() {
    state.content = elements.editor.value;
    state.isUnsaved = true;
    updateUI();
    updateLineNumbers();
    updateStats();
}

let isRendering = false;
let lastRenderedContent = '';

async function renderPreview(force = false) {
    if (isRendering) return;
    const currentContent = elements.editor.value;

    if (!force && currentContent === lastRenderedContent) return;

    isRendering = true;
    const result = await parserManager.parse(currentContent, {
        profile: { features: ['gfm', 'mermaid', 'math', 'highlight', 'toc'] }
    });

    elements.preview.innerHTML = result.html;
    lastRenderedContent = currentContent;

    // Post-process features
    if (result.features.includes('mermaid')) initMermaid();
    if (result.features.includes('math')) initMath();
    if (result.features.includes('highlight')) initHighlight();

    // Update Outline
    updateOutline();

    isRendering = false;
}

function updateOutline() {
    if (!state.settings.enableToc) return;
    DocumentOutline.extract(elements.preview);
    const nav = DocumentOutline.render();
    elements.sidebar.innerHTML = '';
    elements.sidebar.appendChild(nav);
}

function toggleSidebar() {
    elements.sidebar.classList.toggle('hidden');
}

function updateLineNumbers() {
    const lines = elements.editor.value.split('\n').length;
    elements.lineNumbers.innerHTML = Array(lines)
        .fill(0)
        .map((_, i) => `<div>${i + 1}</div>`)
        .join('');
}

function handleScroll() {
    elements.lineNumbers.scrollTop = elements.editor.scrollTop;
    const percent = elements.editor.scrollTop / (elements.editor.scrollHeight - elements.editor.clientHeight);
    const previewScroll = percent * (elements.preview.scrollHeight - elements.preview.clientHeight);
    elements.preview.parentElement.scrollTop = previewScroll;
}

function handleKeydown(e) {
    if (e.key === 'Tab') {
        e.preventDefault();
        const start = this.selectionStart;
        const end = this.selectionEnd;
        this.value = this.value.substring(0, start) + '  ' + this.value.substring(end);
        this.selectionStart = this.selectionEnd = start + 2;
        handleInput();
    }

    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveFile();
    }

    if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        openSearch();
    }
}

function updateCursorStatus() {
    const pos = elements.editor.selectionStart;
    const textBefore = elements.editor.value.substring(0, pos);
    const line = textBefore.split('\n').length;
    const col = textBefore.split('\n').pop().length + 1;
    elements.statusBar.cursor.textContent = `Ln ${line}, Col ${col}`;
}

function updateStats() {
    const words = elements.editor.value.trim().split(/\s+/).filter(w => w.length > 0).length;
    elements.statusBar.words.textContent = `${words} words`;
}

function updateUI() {
    if (state.isUnsaved) {
        elements.unsavedIndicator.classList.remove('hidden');
        elements.fileName.style.fontStyle = 'italic';
    } else {
        elements.unsavedIndicator.classList.add('hidden');
        elements.fileName.style.fontStyle = 'normal';
    }
}

function toggleTheme() {
    state.darkMode = !state.darkMode;
    applyTheme();
}

function applyTheme() {
    if (state.darkMode) {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
}

function setStatus(msg, isError = false) {
    elements.statusBar.msg.textContent = msg;
    elements.statusBar.msg.style.color = isError ? '#ff7b72' : 'white';
    setTimeout(() => {
        elements.statusBar.msg.textContent = 'Ready';
        elements.statusBar.msg.style.color = 'white';
    }, 3000);
}

/**
 * Search & Replace
 */
function openSearch() {
    elements.searchOverlay.classList.remove('hidden');
    elements.searchInput.focus();
}

function closeSearch() {
    elements.searchOverlay.classList.add('hidden');
    elements.editor.focus();
}

let searchIndex = -1;

function performSearch() {
    const query = elements.searchInput.value;
    if (!query) {
        state.searchResults = [];
        elements.searchCount.textContent = '0/0';
        return;
    }

    const text = elements.editor.value;
    const regex = new RegExp(query, 'gi');
    state.searchResults = [];
    let match;

    while ((match = regex.exec(text)) !== null) {
        state.searchResults.push(match.index);
    }

    searchIndex = state.searchResults.length > 0 ? 0 : -1;
    updateSearchCount();
    highlightSearch();
}

function updateSearchCount() {
    const count = state.searchResults.length;
    const current = searchIndex >= 0 ? searchIndex + 1 : 0;
    elements.searchCount.textContent = `${current}/${count}`;
}

function navigateSearch(direction) {
    if (state.searchResults.length === 0) return;
    searchIndex = (searchIndex + direction + state.searchResults.length) % state.searchResults.length;
    updateSearchCount();
    highlightSearch();
}

function highlightSearch() {
    if (searchIndex < 0) return;
    const index = state.searchResults[searchIndex];
    const queryLength = elements.searchInput.value.length;

    elements.editor.focus();
    elements.editor.setSelectionRange(index, index + queryLength);

    // Scroll to selection
    const line = elements.editor.value.substring(0, index).split('\n').length;
    const lineHeight = 21; // Estimate
    elements.editor.scrollTop = (line * lineHeight) - 100;
}

function replaceCurrent() {
    if (searchIndex < 0) return;

    const replacement = elements.replaceInput.value;
    const start = elements.editor.selectionStart;
    const end = elements.editor.selectionEnd;

    elements.editor.setRangeText(replacement, start, end, 'select');
    handleInput();
    performSearch(); // Re-run search
}

function replaceAll() {
    if (!elements.searchInput.value) return;

    const query = new RegExp(elements.searchInput.value, 'gi');
    const replacement = elements.replaceInput.value;

    elements.editor.value = elements.editor.value.replace(query, replacement);
    handleInput();
    performSearch();
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Lazy Load Rendering Libs
 */
function initMermaid() {
    const blocks = elements.preview.querySelectorAll('.language-mermaid, .mermaid');
    if (blocks.length && typeof mermaid !== 'undefined') {
        mermaid.initialize({ startOnLoad: false, theme: state.darkMode ? 'dark' : 'default' });
        mermaid.run({ nodes: blocks });
    }
}

function initMath() {
    if (typeof renderMathInElement !== 'undefined') {
        renderMathInElement(elements.preview, {
            delimiters: [
                { left: '$$', right: '$$', display: true },
                { left: '$', right: '$', display: false }
            ]
        });
    }
}

function initHighlight() {
    if (typeof hljs !== 'undefined') {
        elements.preview.querySelectorAll('pre code').forEach(block => {
            hljs.highlightElement(block);
        });
    }
}
