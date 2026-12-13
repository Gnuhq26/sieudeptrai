# Local development

Use Node.js 22.12 or later and run commands from the handoff folder containing `package.json`.

```sh
npm ci
npx playwright install chromium webkit
npm run dev
```

Open <http://127.0.0.1:5173/>. A synthetic PIN for this localhost fixture is **042025**. Successful verification loads Special Delivery, then the buttons lead through Unbox Your Gift and Make a Wish. Use **Khóa lại** to return to Screen 00 and clear the visit. The server binds to loopback.

## Checks and review

```sh
npm run typecheck
npm run build
npm test
npm run screenshots
```

The test suite exercises the gate and The Surprise in Chromium and WebKit, then checks the static production preview and its artifacts. The screenshot command saves gate regression captures to `qa/screen-00/` and synthetic story captures to `qa/v2-a/`. Tests can reuse the running development server on port 5173. The suite starts a static preview on port 4174. To inspect the build independently, run `npm run preview` and open <http://127.0.0.1:4173/>.

## Source and build boundary

- `app/index.html` owns the public semantic shell. `app/src/styles/` contains tokens and the two editorial layouts. `app/src/gate/` handles the form, document lifecycle, and decorative motion.
- `app/src/auth/` defines the same-origin requests. The client submits `POST /api/unlock` with a JSON string `pin` and receives `{ token, expiresAt }` on success. `expiresAt` is an absolute Unix timestamp in milliseconds. `GET /api/content` uses a bearer header and returns the v2 delivery and birthday data plus the optional gate welcome. `app/src/story/content.ts` validates this subset before the gate loads the story renderer.
- `app/src/story/` contains the private scene controller, pure reducer, styles and generic local artwork. The browser requests story rendering code after authorization and loads prop images as the corresponding scene appears.
- The document keeps its bearer token in memory. The fixture grants 60 minutes from verification. Lock and expiry invalidate and abort pending requests synchronously. Reopening, reloading, and restoring a navigated-away document return to a blank gate. In-app visibility changes retain a valid session.
- `vite.dev.config.ts` mounts the fixture in `dev/mock-auth.ts` for local development. The production config uses the `app/` root and disables public-directory copying. Its build boundary disallows project modules outside the app. Static preview has no authentication endpoint. Production auth, hosting, rate limiting and media storage are pending.
- `app/src/assets/` contains standalone WebP copies and derivatives for the public gate. The handoff source art remains under `assets/` and `originals/`. The derivatives retain transparent edges and use WebP quality 87–90 with Lanczos resampling. The ribbon is a byte-for-byte copy. The visual review compares these derivatives at the intended display sizes.
- Cormorant Garamond and Lora are served locally through Fontsource. The build includes their Open Font License files, with Latin and Vietnamese font subsets as needed. The application uses platform DOM and animation APIs.
