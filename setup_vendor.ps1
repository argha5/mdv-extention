$vendorDir = "c:\markdownviewextention\vendor"
$themesDir = "c:\markdownviewextention\src\content\styles\themes"

Write-Host "Downloading Vendor Libraries..."

# Marked.js
Invoke-WebRequest -Uri "https://cdn.jsdelivr.net/npm/marked/marked.min.js" -OutFile "$vendorDir\marked.min.js"
Write-Host "Downloaded marked.min.js"

# Markdown-it (Full bundle)
Invoke-WebRequest -Uri "https://cdn.jsdelivr.net/npm/markdown-it/dist/markdown-it.min.js" -OutFile "$vendorDir\markdown-it.min.js"
Write-Host "Downloaded markdown-it.min.js"

# Mermaid
Invoke-WebRequest -Uri "https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js" -OutFile "$vendorDir\mermaid.min.js"
Write-Host "Downloaded mermaid.min.js"

# KaTeX
Invoke-WebRequest -Uri "https://cdn.jsdelivr.net/npm/katex/dist/katex.min.js" -OutFile "$vendorDir\katex.min.js"
Invoke-WebRequest -Uri "https://cdn.jsdelivr.net/npm/katex/dist/katex.min.css" -OutFile "$vendorDir\katex.min.css"
Invoke-WebRequest -Uri "https://cdn.jsdelivr.net/npm/katex/dist/contrib/auto-render.min.js" -OutFile "$vendorDir\katex-auto-render.min.js"
Write-Host "Downloaded KaTeX"

# Highlight.js
Invoke-WebRequest -Uri "https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js" -OutFile "$vendorDir\highlight.min.js"
Invoke-WebRequest -Uri "https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github.min.css" -OutFile "$vendorDir\highlight-light.min.css"
Invoke-WebRequest -Uri "https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css" -OutFile "$vendorDir\highlight-dark.min.css"
Write-Host "Downloaded Highlight.js"

# Download some dummy themes (using GitHub CSS or similar as base)
Invoke-WebRequest -Uri "https://cdnjs.cloudflare.com/ajax/libs/github-markdown-css/5.5.0/github-markdown.min.css" -OutFile "$themesDir\github.css"
Invoke-WebRequest -Uri "https://cdnjs.cloudflare.com/ajax/libs/github-markdown-css/5.5.0/github-markdown-dark.min.css" -OutFile "$themesDir\github-dark.css"

Write-Host "Done!"
