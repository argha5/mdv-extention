
import Storage from '../utils/storage.js';
import Permissions from '../utils/permissions.js';

document.addEventListener('DOMContentLoaded', async () => {
    // Navigation
    const navItems = document.querySelectorAll('.nav li');
    const sections = document.querySelectorAll('.section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // Deactivate all
            navItems.forEach(i => i.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));

            // Activate clicked
            item.classList.add('active');
            const sectionId = item.dataset.section;
            document.getElementById(sectionId).classList.add('active');
        });
    });

    // Controls Elements
    const controls = {
        autoReload: document.getElementById('auto-reload'),
        scrollMemory: document.getElementById('scroll-memory'),
        enableToc: document.getElementById('enable-toc'),
        theme: document.getElementById('theme'),
        darkMode: document.getElementById('dark-mode'),
        readingWidth: document.getElementById('reading-width'),
        enableMermaid: document.getElementById('enable-mermaid'),
        enableMath: document.getElementById('enable-math'),
        enableEmoji: document.getElementById('enable-emoji'),
        parserEngine: document.getElementById('parser-engine'),
        resetBtn: document.getElementById('reset-settings'),
        btnFileAccess: document.getElementById('btn-file-access'),
        fileAccessText: document.getElementById('file-access-text'),
        fileAccessStatus: document.getElementById('file-access-status').querySelector('.status-indicator')
    };

    // Load Settings
    await loadAllSettings();

    // Load Permissions Status
    await updatePermissionStatus();

    // Change Listeners
    const checkboxes = ['autoReload', 'scrollMemory', 'enableToc', 'darkMode', 'enableMermaid', 'enableMath', 'enableEmoji'];
    checkboxes.forEach(key => {
        controls[key].addEventListener('change', async (e) => {
            await Storage.saveSettings({ [key]: e.target.checked });
            showSavedToast();
        });
    });

    const inputs = ['theme', 'readingWidth', 'parserEngine'];
    inputs.forEach(key => {
        controls[key].addEventListener('change', async (e) => {
            let value = e.target.value;
            if (key === 'readingWidth') value = parseInt(value, 10);

            await Storage.saveSettings({ [key]: value });
            showSavedToast();
        });
    });

    // Button Listeners
    controls.resetBtn.addEventListener('click', async () => {
        if (confirm('Are you sure you want to reset all settings to default?')) {
            const DEFAULT_SETTINGS = {
                theme: 'github',
                darkMode: false,
                parser: 'marked',
                autoReload: true,
                scrollMemory: true,
                focusMode: false,
                readingWidth: 720,
                enableMermaid: true,
                enableMath: true,
                enableEmoji: true,
                enableToc: true
            };
            await Storage.saveSettings(DEFAULT_SETTINGS);
            await loadAllSettings();
        }
    });

    controls.btnFileAccess.addEventListener('click', () => {
        Permissions.openExtensionSettings();
    });

    // Helper functions
    async function loadAllSettings() {
        const settings = await Storage.getSettings();

        controls.autoReload.checked = settings.autoReload;
        controls.scrollMemory.checked = settings.scrollMemory;
        controls.enableToc.checked = settings.enableToc;

        controls.theme.value = settings.theme;
        controls.darkMode.checked = settings.darkMode;
        controls.readingWidth.value = settings.readingWidth;

        controls.enableMermaid.checked = settings.enableMermaid;
        controls.enableMath.checked = settings.enableMath;
        controls.enableEmoji.checked = settings.enableEmoji;
        controls.parserEngine.value = settings.parser;
    }

    async function updatePermissionStatus() {
        const hasAccess = await Permissions.checkFileAccess();
        if (hasAccess) {
            controls.fileAccessText.textContent = 'Allowed';
            controls.fileAccessText.style.color = '#2da44e';
            controls.fileAccessStatus.className = 'status-indicator success';
        } else {
            controls.fileAccessText.textContent = 'Restricted';
            controls.fileAccessText.style.color = '#bf8700';
            controls.fileAccessStatus.className = 'status-indicator warning';
        }
    }

    function showSavedToast() {
        // Simple toast could be added here
        console.log('Settings saved');
    }

    // Poll for permission changes (in case user changes them in another tab)
    window.addEventListener('focus', updatePermissionStatus);
});
