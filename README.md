# vishwasmce.github.io

Personal portfolio site for Vishwas BS.

## Run Locally

Open `index.html` directly in a browser, or run the local static server:

```bash
node server.js
```

The server defaults to `http://127.0.0.1:3000`. To use another port:

```bash
PORT=4000 node server.js
```

## Files

- `index.html` contains the page structure.
- `404.html` is the GitHub Pages not-found page.
- `style.css` contains the site styling and responsive layout.
- `script.js` contains theme, menu, animation, and contact-form behavior.
- `server.js` serves the site locally for development.
- `robots.txt` and `sitemap.xml` provide crawler guidance and the sitemap.
- `profile-photo-600.png` is the optimized display-size photo used by the page.
- `profile-photo-600.webp` is the WebP version of the display-size photo.
- `favicon-64.png` and `apple-touch-icon.png` are the site and home-screen icons.

The theme follows the visitor's system setting until they use the theme toggle; their choice is then saved.
The contact form opens the visitor's email app using `mailto`.
3D orbit and pointer-tilt effects run on hover-capable desktop devices and are disabled for touch devices or reduced-motion preferences. The glass navigation, scroll-lit About text, skill-chip dock, hero scroll effects, and paused aurora add motion polish without changing the page content.
