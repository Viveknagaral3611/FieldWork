# Fieldwork

FieldWork finds research internships and full-time roles from supported job boards. Import your CV to personalize rankings, then track applications in your own workspace.

## Run your own copy in a browser

[Open FieldWork in GitHub Codespaces](https://codespaces.new/Viveknagaral3611/FieldWork?quickstart=1)

1. Sign in to your personal GitHub account and create or resume a Codespace. Choose the 2-core machine if GitHub shows a choice. The app starts automatically with Node.js 24.
2. In **Ports**, find **FieldWork (3000)** and use **Open in Browser**. Keep the port visibility **Private**.
3. Create a FieldWork account on that page. Import your CV under **Your profile**, review the suggestions, select **Save profile**, then click **Search now** for live listings.
4. Stop the Codespace from [Your codespaces](https://github.com/codespaces) when finished. Resume the same one to keep your profile, account, and saved jobs. Deleting it also deletes its local database, so download a copy of the `data` folder first if you need a backup.

Each person can use this public repository with their own Codespace. Fork it only if you want to maintain your own version of the code. GitHub Free personal accounts include 120 core-hours and 15 GB-month of Codespaces storage per month. Without a payment method, GitHub blocks additional use when the quota runs out. Job updates run while the Codespace is active. [GitHub Codespaces billing](https://docs.github.com/en/billing/concepts/product-billing/github-codespaces)

For a Codespace created before this setup was added, pull the latest changes and run **Codespaces: Rebuild Container** from the Command Palette. This keeps files in the workspace.

## Run locally

Install **Node.js 24 LTS** and Git, then run these commands in a terminal:

```sh
git clone https://github.com/Viveknagaral3611/FieldWork.git
cd FieldWork
npm start
```

Open **http://localhost:3000**. On Windows, you can also double-click **start-windows.bat** after cloning. The app uses Node's built-in HTTP server and SQLite, with a bundled PDF reader. Keep the app open for automatic collection. If port 3000 is occupied, set `PORT` before starting (PowerShell example `$env:PORT=3001; npm start`).

## Start with your profile

- Open **Your profile** to add your skills and research areas.
- Import one or several **PDF, DOCX, TXT, or Markdown** documents, up to 10 MB each. You can use your resume, full CV, and project descriptions.
- Review extracted text and select suggested skills and interests. Suggestions are added to a **draft**; select **Save profile** to persist them and update rankings.
- Add specialist skills manually using the comma-separated skills field. Known terms are recognized automatically; this version does not use a language model or train an ML model.
- Scanned/image-only PDFs need OCR first. Password-protected PDFs and legacy `.doc` files are not supported.

FieldWork processes documents on the server you are connected to and saves the profile you approve. To retain extracted résumé text, select the checkbox before saving. The search provider receives job search terms only.

## Accounts and privacy

Create an account when you first open Fieldwork. The first account on an upgraded local installation inherits the existing profile, settings, and saved jobs. Each additional account starts with a new workspace. Account databases and password hashes stay under the ignored data folder. Back up the entire data folder to preserve these workspaces.

After importing a résumé, review the suggested skills and areas and save the profile. Under **Your profile**, use the optional keyword field to add job titles or skills outside the built-in list. If Adzuna is configured, the search uses those keywords and recognized skills to discover internships and full-time roles. Each account has its own profile, application tracking, source settings, and search results.


## Get real listings

FieldWork fetches live listings after you sign in. Use **Search now** for an on-demand refresh.

1. Click **Search now**. Ten starter employer boards and Jobicy’s U.S.-eligible remote feed are installed automatically in new and existing workspaces. They require no credentials. Employer boards link to their own listings. Jobicy links open the original Jobicy listing. Its feed covers recent remote postings, and leaving the feed does not prove an opening closed.
2. For broader U.S. discovery, request an application ID and key from [Adzuna](https://developer.adzuna.com/) and enter them once in **Sources & updates → Search across employers**. Select **Search now** again.
3. Update your research areas and skills under **Your profile**. The discovery panel shows the generated keywords. Each run requests up to 35 recently indexed U.S. listings per query. The app sends predefined search terms, while your CV text and application notes stay local. API credentials are kept in the local database and excluded from JSON exports.

Adzuna results can include universities and national labs when indexed. The feed provides excerpts, so these results always require eligibility review. Check the full posting via the Adzuna link. A result falling out of the latest search does not verify that it closed. Direct employer boards provide more complete availability and description data where available.

Optional employer boards can still be added under **Sources & updates**. You can also add individual postings from sources outside this coverage. The Organizations page provides research targets, not assertions of current vacancies or F-1 acceptance. If a posting does not identify its employment type, it appears under **Roles to classify**.

To update a cloned copy, stop the app, run `git pull --ff-only`, and start it again. Your profile, application notes, and connected boards stay in your `data` folder. If upgrading from a ZIP installation, copy its `data` folder into the clone before starting.

## Search the public web

On **Internships** or **Full-time roles**, select **Search Google** to open a standard Google results page. FieldWork previews the query and uses the search box or selected research focus first, then falls back to your saved job titles, research areas, or skills. It also uses the role type and applicable date, location, and organization filters. Google receives the displayed query. The results open in a new tab and do not enter FieldWork automatically.

## Connect Chrome

The **Connect Chrome** button under the search box can search a public Greenhouse, Lever, or Ashby board. Paste its URL for a search without an extension, or install the Chrome companion once.

1. Get the repository onto the PC that runs Chrome. Open `chrome://extensions`, enable **Developer mode**, select **Load unpacked**, and choose the `chrome-extension` folder.
2. Run FieldWork and sign in. Open a supported employer board or job posting in Chrome. Click **FieldWork Career Board Search** from the extensions menu.
3. Use `http://localhost:3000` for a local app or paste your HTTPS Render or Codespaces address. Click **Find matches**.

The companion sends the board address to FieldWork. FieldWork searches the employer's public feed and ranks job titles against your saved skills and research areas. Select a title to open the original job page. You can refine the list by role type or keyword. For an opening you discover on Jobright, open the employer’s application page. If it’s on Greenhouse, Lever, or Ashby, use that page’s URL in **Connect Chrome**. For other sites, use **Add a role** and enter the individual job’s details and URL. Connect Chrome does not search Jobright or LinkedIn results pages.

## Eligibility screening

The app extracts evidence from each job's description. It uses three labels:

- **CPT acceptance stated:** explicit F-1/CPT acceptance wording was detected, without a detected conflicting restriction.
- **Eligibility to verify:** information is missing or requires review, including export-control, clearance, sponsorship, and site-access conditions.
- **Eligibility conflict:** an explicit detected requirement conflicts with the stated F-1 profile, such as U.S.-citizens-only or a CPT exclusion.

Explicit conflicts and undergraduate-only roles are hidden in the default internship search. You can change these filters. Unknown season/year internships remain visible by default and are labeled as needing date verification. You can exclude them for a stricter Summer 2027 view.

Screening is conservative keyword analysis, not a legal determination or an exhaustive evaluation of a posting. Always inspect the quoted wording and original posting. National-lab rules vary by program and project; no entire laboratory is labeled eligible. Employer acceptance, work authorization for a specific role, future sponsorship, and site access are separate. Confirm your own authorization with [ASU ISSC](https://issc.asu.edu/f-1j-1-students/employment/f1-cpt).

## Ranking

The displayed research-fit percentage is a ranking aid, not a probability of eligibility, interview, or hiring. It assigns 17 points per shared research-area tag and up to 35 points for recognized matching skills, capped at 100. Open a role to see matching terms. It does not evaluate every requirement or infer that you possess an unlisted qualification. Adding skills to the profile changes rankings immediately after saving.

## Daily collection

Sources can refresh every 6, 12, or 24 hours. The default is 24 hours. A running app checks whether an update is due once a minute. After a restart, an overdue refresh runs shortly after startup. Automatic checks run while the server is online. On a local installation, keep the computer awake and the app running.

A complete successful employer-board fetch updates listings, preserves their first-discovered date and application notes, and marks missing entries inactive. Failed, malformed, and incomplete fetches preserve previous listings. Exact canonical URLs are deduplicated across sources; near-duplicate postings with different URLs may remain. Closed roles remain in Saved/Applications. Greenhouse's update date is deliberately not presented as an original posting date.

For Windows Task Scheduler, you may create a daily task whose program is `refresh-windows.bat` and whose "Start in" folder is this extracted project folder. This runs collection without the website being open, but the PC must still be available. Avoid running this one-off refresh at the same time as a manual refresh.

Command-line refresh:

```sh
npm run refresh
```

## Applications and backups

Click a live role title to open its application link in a new tab. For Adzuna results, the link opens the listing on Adzuna. Use the arrow on the role card to open details, save notes, and set New, Saved, Applied, Interview, Offer, Rejected, or Dismissed. Opening the original application link does not automatically mark a role Applied.

Local account records are under `data/`. The Render deployment uses its private disk at `/var/data`. Back up the whole data directory while the service is stopped, or use a consistent disk snapshot. Keep this folder private; it can contain CV text and application notes. The **Export workspace** button also produces a readable JSON export; automatic import of that JSON is not implemented in this release. The distributed ZIP contains no database or test user's personal information.

## Optional paid hosting for a shared link

GitHub Pages serves static sites. FieldWork needs a running Node server for accounts, document imports, and job updates. The GitHub repo includes a Render Blueprint that provides HTTPS and a persistent disk.

[Deploy FieldWork to Render](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2FViveknagaral3611%2FFieldWork)

1. Sign in to Render and review the Blueprint before approving it. It uses a Starter web service and a 1 GB disk. The disk keeps accounts and profiles across restarts. Render displays pricing before you confirm.
2. After a successful deployment, open the service’s HTTPS URL. In **Environment**, show the generated `FIELDWORK_INVITE_CODE` and give it only to the people you want to invite. They select **Create account** and enter the code. Keep the code out of GitHub.
3. Sign in, upload a text-based PDF or DOCX, review the suggested skills, and save your profile. Use **Search now** to refresh listings. Keep auto-refresh enabled for regular collection.
4. Deploy updates from the Render dashboard after reviewing changes in GitHub. You can enable automatic deployments for your own linked service.

The invite code controls registration. Each account has its own profile, saved jobs, and settings. This small-group deployment has no email verification or password recovery yet. The server uses the default Render HTTPS address or the exact URL configured in `FIELDWORK_PUBLIC_ORIGIN`. Personal data and API keys belong on the private disk, never in the repository.

FieldWork searches its supported career boards and feeds, then ranks roles against saved skills, research areas, and target terms. Connect an Adzuna account for keyword-based discovery across its index. The search does not automatically scrape LinkedIn, Jobright, or arbitrary websites. As with the local app, image-only PDFs need OCR and password-protected PDFs need to be unlocked first.

## Verification

```sh
npm test
```

Tests cover eligibility negation and restrictions, source failures and closure handling, pagination, unlisted jobs, deduplication, preserved notes, profile matching, document boundaries, local API workflows, cross-origin write rejection, host validation, and private-file isolation. Browser rendering and live source access can require capabilities unavailable in a restricted development environment; see `VALIDATION.md` for the checks performed on this build.

## Source documentation

- [Greenhouse Job Board API](https://docs.greenhouse.io/job-board.html)
- [Lever public Postings API](https://github.com/lever/postings-api)
- [Ashby Job Postings API](https://developers.ashbyhq.com/docs/public-job-posting-api)
- [Node.js SQLite](https://nodejs.org/api/sqlite.html)

PDF text extraction uses Mozilla PDF.js 5.6.205, Apache-2.0, bundled in `vendor/` with its original license. It is the only third-party runtime component.
