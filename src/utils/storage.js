/**
 * Storage utility - Wrapper for chrome.storage API
 */

const DEFAULT_SETTINGS = {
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

export const Storage = {
    // Get settings from sync storage
    async getSettings() {
        try {
            const response = await chrome.runtime.sendMessage({ type: 'GET_SETTINGS' });
            return response?.settings || DEFAULT_SETTINGS;
        } catch (e) {
            console.log('Service worker not available, using defaults');
            // Fallback: Try direct storage access
            try {
                const { settings } = await chrome.storage.sync.get('settings');
                return settings || DEFAULT_SETTINGS;
            } catch (err) {
                return DEFAULT_SETTINGS;
            }
        }
    },

    // Save settings to sync storage
    async saveSettings(settings) {
        try {
            return await chrome.runtime.sendMessage({
                type: 'SAVE_SETTINGS',
                settings
            });
        } catch (e) {
            console.log('Service worker not available, saving directly');
            // Fallback: Save directly to storage
            try {
                const { settings: current } = await chrome.storage.sync.get('settings');
                const merged = { ...current, ...settings };
                await chrome.storage.sync.set({ settings: merged });
                return { success: true, settings: merged };
            } catch (err) {
                return { success: false, error: err.message };
            }
        }
    },

    // Get scroll position for URL
    async getScrollPosition(url) {
        try {
            const response = await chrome.runtime.sendMessage({
                type: 'GET_SCROLL_POSITION',
                url
            });
            return response?.position || 0;
        } catch (e) {
            return 0;
        }
    },

    // Save scroll position for URL
    async saveScrollPosition(url, position) {
        try {
            return await chrome.runtime.sendMessage({
                type: 'SAVE_SCROLL_POSITION',
                url,
                position
            });
        } catch (e) {
            return { success: false };
        }
    },

    // Check file access permission
    async checkFileAccess() {
        try {
            const response = await chrome.runtime.sendMessage({ type: 'CHECK_FILE_ACCESS' });
            return response?.hasFileAccess || false;
        } catch (e) {
            // Fallback: Check directly
            try {
                return await chrome.extension.isAllowedFileSchemeAccess();
            } catch (err) {
                return false;
            }
        }
    }
};

export default Storage;
