# Installation Checklist - Markdown Viewer Extension

## ✅ Step-by-Step Installation Guide

Follow these steps **in order** to get your extension working:

### Step 1: Load Extension in Chrome
1. Open Chrome browser
2. Type `chrome://extensions/` in the address bar (or go to Menu → Extensions → Manage Extensions)
3. **Enable "Developer mode"** - Toggle switch in the top-right corner
4. Click **"Load unpacked"** button
5. Navigate to and select: `c:\markdownviewextention`
6. You should see "Next-Gen Markdown Viewer" appear in your extensions list

**✓ Verify**: The extension card should show:
- Name: "Next-Gen Markdown Viewer"
- Version: 1.0.0
- Status: "On" (blue toggle)

---

### Step 2: Enable File URL Access ⚠️ CRITICAL
**This is the most important step!** Without this, local files won't render.

1. In `chrome://extensions/`, find "Next-Gen Markdown Viewer"
2. Click the **"Details"** button
3. Scroll down to **"Allow access to file URLs"**
4. **Toggle it ON** (should turn blue)

**✓ Verify**: The toggle should be blue/enabled

---

### Step 3: Pin the Extension (Optional but Recommended)
1. Click the puzzle icon 🧩 in Chrome's toolbar (next to your profile)
2. Find "Next-Gen Markdown Viewer"
3. Click the pin icon 📌 to pin it to your toolbar

---

### Step 4: Test with a Markdown File

**Try opening your file:**
```
file:///C:/Users/argha/Downloads/document.md
```

**What should happen:**
- ✅ The file should render with beautiful formatting
- ✅ You should see styled headers, lists, code blocks, etc.
- ✅ NOT plain text!

**If you still see plain text, continue to troubleshooting below...**

---

## 🔍 Troubleshooting

### Issue: File shows as plain text

**Check #1: Is the extension enabled?**
- Go to `chrome://extensions/`
- Make sure "Next-Gen Markdown Viewer" toggle is **ON** (blue)

**Check #2: Is file URL access enabled?**
- In `chrome://extensions/`, click "Details" on your extension
- Scroll down - is "Allow access to file URLs" **ON**?
- This is the #1 reason files don't render!

**Check #3: Is the file extension correct?**
- File must end with: `.md`, `.markdown`, `.mkd`, or `.mdwn`
- Check your file: `document.md` ✅

**Check #4: Reload the extension**
1. Go to `chrome://extensions/`
2. Click the refresh icon 🔄 on the extension card
3. Reload your markdown file in the browser

**Check #5: Check browser console**
1. Open your markdown file in Chrome
2. Press `F12` to open Developer Tools
3. Click "Console" tab
4. Look for any red error messages
5. Share them if you need help debugging

**Check #6: Try a different file**
Create a simple test file to rule out file-specific issues:

1. Create `test.md` with this content:
```markdown
# Test File
This is a **test**.
```

2. Open it: `file:///C:/Users/argha/Downloads/test.md`

---

## 🎯 Quick Diagnostic

Run through this quickly:

- [ ] Extension appears in `chrome://extensions/`
- [ ] Extension toggle is ON (blue)
- [ ] "Allow access to file URLs" is ON (blue)
- [ ] File has `.md` extension
- [ ] Using `file:///` URL format
- [ ] Tried reloading the extension
- [ ] Tried reloading the browser tab

---

## 🚨 Common Mistakes

1. **Forgetting to enable "Allow access to file URLs"** ← Most common!
2. Opening the file before the extension was installed
3. Extension is installed but toggle is OFF
4. File has wrong extension (e.g., `.txt` instead of `.md`)
5. Not in Developer Mode

---

## 🆘 Still Not Working?

If you've checked everything above and it still doesn't work:

1. **Completely remove and reinstall:**
   - Remove the extension from `chrome://extensions/`
   - Close Chrome completely
   - Reopen Chrome
   - Follow Steps 1-4 again

2. **Check extension errors:**
   - In `chrome://extensions/`, look for a red "Errors" button
   - Click it to see what's wrong

3. **Check file permissions:**
   - Make sure the file at `C:/Users/argha/Downloads/document.md` actually exists
   - Try copying it to another location

---

## ✨ Success Indicators

You'll know it's working when:
- ✅ Markdown files show with beautiful formatting
- ✅ Code blocks have syntax highlighting
- ✅ Headers are styled properly
- ✅ Links are clickable and blue
- ✅ Images render (if any)
- ✅ Extension icon appears in toolbar

---

## 📧 Need More Help?

Visit: [markdownviewer.dev](https://www.markdownviewer.dev/)
