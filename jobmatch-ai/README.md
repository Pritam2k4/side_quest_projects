## JobMatch AI – Real‑time job scraping with Apify

This app matches your resume against **live job listings** from multiple platforms (LinkedIn, Indeed, Internshala, Glassdoor, Google Jobs) using **Apify actors** and a lightweight **Next.js App Router** backend.

### 1. Local setup

- **Install dependencies**:

```bash
npm install
```

- **Run the dev server**:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### 2. Apify token configuration (required for live data)

You must provide an Apify API token so the backend can call the job‑scraper actors:

- Get a free token from `console.apify.com` → **Account → Integrations → API tokens**.
- Use it in either of two ways:
  - **Recommended for local use**: create a `.env.local` file in the project root:

    ```bash
    NEXT_PUBLIC_APIFY_TOKEN=apify_api_xxxxxxxxxxxxxxxx
    ```

    The server will fall back to this value if no token is entered in the UI.
  - Or **paste it directly** into the “Apify Token” field in step 1 of the UI.

The app always calls real Apify actors when you search, so results are live and up to date.

### 3. End‑to‑end flow

1. **Resume step** (`/` → `step=resume`)
   - Enter your Apify token.
   - Upload a PDF resume (or paste text). The app calls `/api/parse-pdf` to extract text using `pdf-parse`.
   - Click **“Extract Skills & Continue”** to send the text to `/api/analyse-resume`, which returns a `ResumeAnalysis` object (title, skills, experience, summary).
2. **Search step** (`step=search`)
   - Your inferred title is used as the default job query.
   - Choose location and platforms, then click **“Find Matching Jobs ⚡”**.
   - This calls `/api/scrape-jobs`, which:
     - Triggers Apify actors for each selected platform.
     - Normalises results into a common `Job` shape.
     - Scores jobs against your extracted keywords and returns `{ jobs, errors, total }`.
3. **Results step** (`step=results`)
   - Filter by platform and match score, sort by best match / recent / A–Z.
   - See per‑platform error summaries if any scrapers failed.
   - Click **“Apply on …”** to open the source job page.

The current step is also reflected in the URL as `/?step=resume|search|results`.

### 4. Testing

This project uses **Vitest** for lightweight unit and integration tests:

```bash
npm test
```

Included tests:

- `src/app/api/analyse-resume/route.test.ts` – unit tests for `extractKeywords`.
- `src/app/api/scrape-jobs/route.test.ts` – unit tests for `normaliseJob` and `scoreJobAgainstKeywords`.
- `src/app/api/scrape-jobs/route.integration.test.ts` – integration-style tests for the `/api/scrape-jobs` handler with **mocked Apify HTTP calls** (no real network calls).

All tests run entirely locally and do not hit external services.
