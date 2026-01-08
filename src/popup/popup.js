import Storage from '../utils/storage.js';
import Permissions from '../utils/permissions.js';

document.addEventListener('DOMContentLoaded', async () => {

    // Elements
    const themeSelect = document.getElementById('theme-select');
    const darkModeToggle = document.getElementById('dark-mode');
    const rawViewToggle = document.getElementById('raw-view');
    const focusModeToggle = document.getElementById('focus-mode');
    const fileAccessSection = document.getElementById('file-access-section');
    const enableAccessBtn = document.getElementById('enable-file-access');
    const openSettingsBtn = document.getElementById('open-settings');

    // Init Logic

    // Check file access permission first
    const hasFileAccess = await Permissions.checkFileAccess();
    if (!hasFileAccess) {
        fileAccessSection.classList.add('visible');
    }

    // Load settings immediately
    await loadSettings();

    // --- Actions ---

    async function loadSettings() {
        // Load current settings
        const settings = await Storage.getSettings();

        // Set initial UI state
        themeSelect.value = settings.theme || 'github';
        darkModeToggle.checked = settings.darkMode || false;
        focusModeToggle.checked = settings.focusMode || false;

        // Active tab check for raw view
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab && tab.url && isMarkdownUrl(tab.url)) {
            rawViewToggle.disabled = false;
        } else {
            rawViewToggle.disabled = true;
        }
    }

    // Event Listeners (only attach if elements exist/visible)
    themeSelect.addEventListener('change', async (e) => {
        await updateSettings({ theme: e.target.value });
    });

    darkModeToggle.addEventListener('change', async (e) => {
        await updateSettings({ darkMode: e.target.checked });
    });

    focusModeToggle.addEventListener('change', async (e) => {
        await updateSettings({ focusMode: e.target.checked });
    });

    rawViewToggle.addEventListener('change', async () => {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab) {
            chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_RAW_VIEW' });
        }
    });

    enableAccessBtn.addEventListener('click', () => {
        Permissions.openExtensionSettings();
    });

    openSettingsBtn.addEventListener('click', () => {
        chrome.runtime.openOptionsPage();
    });

    // Helper: Update settings and notify
    async function updateSettings(newSettings) {
        await Storage.saveSettings(newSettings);
    }

    // Helper: is markdown URL
    function isMarkdownUrl(url) {
        if (!url) return false;
        return /\.(md|markdown|mkd|mdwn)$/i.test(url) ||
            url.startsWith('file:') ||
            url.includes('content-type=text/markdown'); // Basic check
    }
});
