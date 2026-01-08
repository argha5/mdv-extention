/**
 * Next-Gen Markdown Viewer - Service Worker
 * Event-driven background script for MV3 compliance
 */

// Default settings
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

// Initialize extension on install
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    // Set default settings
    await chrome.storage.sync.set({ settings: DEFAULT_SETTINGS });
    console.log('Next-Gen Markdown Viewer installed with default settings');
  } else if (details.reason === 'update') {
    // Merge new defaults with existing settings
    const { settings } = await chrome.storage.sync.get('settings');
    const mergedSettings = { ...DEFAULT_SETTINGS, ...settings };
    await chrome.storage.sync.set({ settings: mergedSettings });
    console.log('Next-Gen Markdown Viewer updated');
  }
});

// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message, sender).then(sendResponse);
  return true; // Keep channel open for async response
});

async function handleMessage(message, sender) {
  switch (message.type) {
    case 'GET_SETTINGS':
      return await getSettings();

    case 'SAVE_SETTINGS':
      return await saveSettings(message.settings);

    case 'CHECK_FILE_ACCESS':
      return await checkFileAccess();

    case 'DETECT_MARKDOWN':
      return await detectMarkdownFile(message.url);

    case 'GET_SCROLL_POSITION':
      return await getScrollPosition(message.url);

    case 'SAVE_SCROLL_POSITION':
      return await saveScrollPosition(message.url, message.position);

    case 'INJECT_MARKDOWN_VIEWER':
      return await injectMarkdownViewer(sender.tab.id);

    case 'OPEN_EDITOR':
      chrome.tabs.create({ url: 'src/editor/editor.html' });
      return { success: true };

    default:
      console.warn('Unknown message type:', message.type);
      return { error: 'Unknown message type' };
  }
}

// Get current settings
async function getSettings() {
  const { settings } = await chrome.storage.sync.get('settings');
  return { settings: settings || DEFAULT_SETTINGS };
}

// Save settings
async function saveSettings(newSettings) {
  const { settings } = await chrome.storage.sync.get('settings');
  const mergedSettings = { ...settings, ...newSettings };
  await chrome.storage.sync.set({ settings: mergedSettings });

  // Notify all tabs about settings change
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    try {
      await chrome.tabs.sendMessage(tab.id, {
        type: 'SETTINGS_UPDATED',
        settings: mergedSettings
      });
    } catch (e) {
      // Tab might not have content script
    }
  }

  return { success: true, settings: mergedSettings };
}

// Check if extension has file:// access
async function checkFileAccess() {
  try {
    const hasAccess = await chrome.extension.isAllowedFileSchemeAccess();
    return { hasFileAccess: hasAccess };
  } catch (e) {
    return { hasFileAccess: false, error: e.message };
  }
}

// Detect if URL is a markdown file
async function detectMarkdownFile(url) {
  const mdExtensions = ['.md', '.markdown', '.mkd', '.mdwn'];
  const parsedUrl = new URL(url);
  const pathname = parsedUrl.pathname.toLowerCase();

  // Check extension
  const hasMarkdownExtension = mdExtensions.some(ext => pathname.endsWith(ext));
  if (hasMarkdownExtension) {
    return { isMarkdown: true, method: 'extension' };
  }

  // MIME type detection removed to prevent CORS errors and improve performance
  // Users can manually render via popup for non-standard extensions

  return { isMarkdown: false };
}

// Store scroll positions per URL
async function getScrollPosition(url) {
  const { scrollPositions = {} } = await chrome.storage.local.get('scrollPositions');
  return { position: scrollPositions[url] || 0 };
}

async function saveScrollPosition(url, position) {
  const { scrollPositions = {} } = await chrome.storage.local.get('scrollPositions');
  scrollPositions[url] = position;

  // Keep only last 100 URLs to prevent storage bloat
  const keys = Object.keys(scrollPositions);
  if (keys.length > 100) {
    delete scrollPositions[keys[0]];
  }

  await chrome.storage.local.set({ scrollPositions });
  return { success: true };
}

// Programmatically inject content script
async function injectMarkdownViewer(tabId) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: [
        'vendor/marked.min.js',
        'vendor/highlight.min.js',
        'vendor/mermaid.min.js',
        'vendor/katex.min.js',
        'vendor/katex-auto-render.min.js',
        'src/content/content-script.js'
      ]
    });
    await chrome.scripting.insertCSS({
      target: { tabId },
      files: ['src/content/styles/base.css']
    });
    return { success: true };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Listen for tab updates to detect markdown files dynamically
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    const result = await detectMarkdownFile(tab.url);
    if (result.isMarkdown) {
      // Check if it's a file:// URL
      if (tab.url.startsWith('file://')) {
        // Check file access permission
        const hasAccess = await chrome.extension.isAllowedFileSchemeAccess();

        if (!hasAccess) {
          // Show permission instructions instead
          try {
            await chrome.scripting.executeScript({
              target: { tabId },
              files: ['src/content/permission-check.js']
            });
          } catch (e) {
            console.error('Failed to inject permission check:', e);
          }
          return;
        }
      }

      // Has permission, inject the viewer
      try {
        await chrome.tabs.sendMessage(tabId, { type: 'RENDER_MARKDOWN' });
      } catch (e) {
        // Content script not loaded yet, inject it
        await injectMarkdownViewer(tabId);
      }
    }
  }
});

console.log('Next-Gen Markdown Viewer service worker loaded');
