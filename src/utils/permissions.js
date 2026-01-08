/**
 * Permissions Utility - Handle file:// access and host permissions
 */

export const Permissions = {
    /**
     * Check if extension has access to file:// URLs
     */
    async checkFileAccess() {
        try {
            const isAllowed = await chrome.extension.isAllowedFileSchemeAccess();
            return isAllowed;
        } catch (e) {
            console.error('Failed to check file access:', e);
            // Fallback: assume false if check fails
            return false;
        }
    },

    /**
     * Check if we have permission for a specific origin
     */
    async checkOriginAccess(url) {
        try {
            const origin = new URL(url).origin + '/*';
            return await chrome.permissions.contains({
                origins: [origin]
            });
        } catch (e) {
            return false;
        }
    },

    /**
     * Request permission for an origin
     */
    async requestOriginAccess(url) {
        try {
            const origin = new URL(url).origin + '/*';
            const granted = await chrome.permissions.request({
                origins: [origin]
            });
            return granted;
        } catch (e) {
            console.error('Permission request failed:', e);
            return false;
        }
    },

    /**
     * Get list of all granted origins
     */
    async getAllGrantedOrigins() {
        try {
            const response = await chrome.permissions.getAll();
            return response.origins || [];
        } catch (e) {
            return [];
        }
    },

    /**
     * Remove permission for an origin
     */
    async removeOriginAccess(origin) {
        try {
            const removed = await chrome.permissions.remove({
                origins: [origin]
            });
            return removed;
        } catch (e) {
            return false;
        }
    },

    /**
     * Open the browser's extension management page for this extension
     * to allow user to enable "Allow access to file URLs"
     */
    openExtensionSettings() {
        const extensionId = chrome.runtime.id;
        chrome.tabs.create({
            url: `chrome://extensions/?id=${extensionId}`
        });
    }
};

export default Permissions;
