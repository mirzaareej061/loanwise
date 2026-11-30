# Deploy LoanWise to Cloudflare Pages

Yes — this React + TypeScript + Vite project is suitable for Cloudflare Pages. A successful Pages deployment receives a `*.pages.dev` address. You choose the project name, which determines the default subdomain if it is available.

## Recommended: deploy from GitHub

1. Extract this ZIP.
2. Create a new empty GitHub repository.
3. Upload the **contents** of the `LoanWise-React` folder to the repository root (do not put the project inside an extra nested folder).
4. In Cloudflare, open **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**.
5. Select the GitHub repository.
6. Set the build configuration:

   | Setting | Value |
   |---|---|
   | Framework preset | Vite (or React) |
   | Production branch | `main` |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Root directory | `/` (leave default) |

7. In build environment variables, set `NODE_VERSION` to `22` if Cloudflare does not select a compatible Node version automatically. Vite 8 requires a modern Node release (22.12+ is recommended).
8. Choose **Save and Deploy**.
9. After the build succeeds, Cloudflare will show the production URL, for example `your-project-name.pages.dev`.

Cloudflare automatically rebuilds and deploys when you push later commits to the connected production branch.

## Alternative: Direct Upload

Cloudflare Pages Direct Upload deploys the **built output**, not the React/TypeScript source ZIP. To use it:

1. On a computer with Node.js 22.12+ installed, open a terminal in the extracted project folder.
2. Run `npm install`.
3. Run `npm run build`.
4. In Cloudflare Pages, create a project using **Direct Upload** and upload the generated `dist` folder (or its contents, as the dashboard requests).

This also gives the project a `*.pages.dev` address. For ongoing source-controlled updates, the GitHub method is recommended.

## Your own domain

After deployment, open the Pages project → **Custom domains** → **Set up a custom domain**, then follow Cloudflare's DNS instructions for your domain.

## Troubleshooting

- If the build fails due to Node, set `NODE_VERSION=22` in Pages → Settings → Environment variables and redeploy.
- Make sure the output directory is exactly `dist`.
- Make sure `package.json` and `index.html` are at the repository root, not one folder deeper.
- Do not upload the source folder as if it were already-built static website assets. Use Git integration to let Cloudflare run the Vite build, or build locally and Direct Upload `dist`.
