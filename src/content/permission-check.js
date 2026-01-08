/**
 * Permission Check - Shows instruction if file access not enabled
 */

// Only run on file:// URLs
if (window.location.protocol === 'file:') {
    // Check if this is a markdown file
    const path = window.location.pathname.toLowerCase();
    const isMd = path.endsWith('.md') || path.endsWith('.markdown') || path.endsWith('.mkd') || path.endsWith('.mdwn');

    if (isMd) {
        // Show permission instruction
        showPermissionInstructions();
    }
}

function showPermissionInstructions() {
    // Create overlay
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        z-index: 999999;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    `;

    overlay.innerHTML = `
        <div style="
            background: white;
            border-radius: 16px;
            padding: 48px;
            max-width: 600px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            text-align: center;
        ">
            <div style="
                width: 80px;
                height: 80px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border-radius: 50%;
                margin: 0 auto 24px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 40px;
            ">
                🔒
            </div>
            
            <h1 style="
                margin: 0 0 16px;
                font-size: 28px;
                color: #1a202c;
                font-weight: 600;
            ">
                File Access Required
            </h1>
            
            <p style="
                margin: 0 0 32px;
                font-size: 16px;
                color: #4a5568;
                line-height: 1.6;
            ">
                To view this Markdown file, you need to enable <strong>"Allow access to file URLs"</strong> for the extension.
            </p>
            
            <div style="
                background: #f7fafc;
                border-radius: 12px;
                padding: 24px;
                margin-bottom: 32px;
                text-align: left;
            ">
                <h3 style="
                    margin: 0 0 16px;
                    font-size: 14px;
                    color: #2d3748;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                ">
                    📋 Quick Setup (3 steps):
                </h3>
                
                <ol style="
                    margin: 0;
                    padding-left: 20px;
                    color: #4a5568;
                    line-height: 1.8;
                ">
                    <li><strong>Open</strong> <code style="background:#e2e8f0;padding:2px 6px;border-radius:4px;font-size:13px;">chrome://extensions/</code> in a new tab</li>
                    <li><strong>Find</strong> "Next-Gen Markdown Viewer" and click <strong>"Details"</strong></li>
                    <li><strong>Enable</strong> "Allow access to file URLs" toggle</li>
                </ol>
            </div>
            
            <button onclick="window.location.href='chrome://extensions/?id=' + chrome.runtime.id" style="
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border: none;
                padding: 14px 32px;
                font-size: 16px;
                font-weight: 600;
                border-radius: 8px;
                cursor: pointer;
                transition: transform 0.2s, box-shadow 0.2s;
                box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
            " onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 6px 20px rgba(102, 126, 234, 0.5)'" onmouseout="this.style.transform='';this.style.boxShadow='0 4px 12px rgba(102, 126, 234, 0.4)'">
                Open Extension Settings
            </button>
            
            <p style="
                margin: 24px 0 0;
                font-size: 13px;
                color: #718096;
            ">
                After enabling, reload this page to view your Markdown file
            </p>
            
            <div style="
                margin-top: 32px;
                padding-top: 24px;
                border-top: 1px solid #e2e8f0;
            ">
                <a href="https://www.markdownviewer.dev/" target="_blank" style="
                    color: #667eea;
                    text-decoration: none;
                    font-size: 14px;
                    font-weight: 500;
                ">
                    Learn more at markdownviewer.dev →
                </a>
            </div>
        </div>
    `;

    document.body.innerHTML = '';
    document.body.appendChild(overlay);
    document.body.style.margin = '0';
    document.body.style.overflow = 'hidden';
}
