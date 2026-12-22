# nanoPoker

Kuhn poker against a bot: three cards, ten chips each, one page. It runs entirely in the browser.

The site is plain HTML, CSS and JavaScript. There is no build step, and the files in `public/` are exactly what gets served.

## Play it locally

```bash
npm start
```

Then open http://127.0.0.1:8000. This uses Python's built-in web server.

## Test it

```bash
npm test
```

This needs Node.js 22 or later. The tests check every betting sequence, play hundreds of whole matches, and calculate exactly how much each bot can be beaten by.

## Deploy it

`wrangler.jsonc` tells Cloudflare to serve `public/` as static files. In the Cloudflare dashboard, go to Workers & Pages, create a Worker from this GitHub repository, and leave the build command empty. After that, every push to `main` deploys.
