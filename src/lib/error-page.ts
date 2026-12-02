export function renderErrorPage() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Nebula Kit</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0d0c12;color:#f4f2f8;font-family:sans-serif">
<div style="text-align:center"><h1 style="font-weight:600">This page didn't load</h1>
<p style="color:#a6a2b3">Something went wrong on our end. Please try again.</p>
<a href="/" style="color:#b78cff">Go home</a></div></body></html>`;
}
