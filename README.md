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
- `style.css` contains the site styling and responsive layout.
- `script.js` contains theme, menu, animation, and contact-form behavior.
- `server.js` serves the site locally for development.
- `profile-photo-600.png` is the optimized display-size photo used by the page.
- `profile-photo-600.webp` is the WebP version of the display-size photo.
- `favicon-64.png` and `apple-touch-icon.png` are the site and home-screen icons.

The theme follows the visitor's system setting until they use the theme toggle; their choice is then saved.
The contact form opens the visitor's email app using `mailto`.
