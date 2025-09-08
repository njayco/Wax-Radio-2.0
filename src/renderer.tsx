import { jsxRenderer } from 'hono/jsx-renderer'

export const renderer = jsxRenderer(({ children }) => {
  return (
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="theme-color" content="#000000" />
        <title>Wax Radio - Discover Underground Music</title>
        
        {/* PWA Manifest */}
        <link rel="manifest" href="/static/manifest.json" />
        
        {/* Icons */}
        <link rel="icon" href="/static/favicon.ico" />
        <link rel="apple-touch-icon" href="/static/icon-192.png" />
        
        {/* Fonts and Icons */}
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        
        {/* Styles */}
        <link href="/static/style.css" rel="stylesheet" />
      </head>
      <body>
        {children}
        
        {/* Scripts */}
        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/app.js"></script>
        
        {/* PWA Service Worker */}
        <script dangerouslySetInnerHTML={{
          __html: `
            if ('serviceWorker' in navigator) {
              navigator.serviceWorker.register('/static/sw.js');
            }
          `
        }}></script>
      </body>
    </html>
  )
})
