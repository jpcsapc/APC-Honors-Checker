# Handover Guide

Start here if you are taking over this project. For running the code on your computer, see the [README](./README.md).

## How the site works

- Grades are calculated in the browser and stay on the student's device. There is no database, login or admin page.
- The "What's new" popup reads [`updates.json`](./updates.json).
- The feedback form creates issues in this repository. This is the only part that needs a secret.

| Site | Branch | Vercel project |
|---|---|---|
| [Live site](https://apc-grades-calculator.vercel.app) | `main` | `apc-honors-calculator` |
| Test site | `test/deployment-test` | `apc-honors-calculator-test` |

Vercel updates each site by itself when its branch changes. The live site's old address, `apc-honors-calculator.vercel.app`, redirects to the new one. Keep that redirect in Vercel, because students may have saved the old link.

## Post an update in the popup

You can do this on the GitHub website.

1. Switch to the `test/deployment-test` branch and open `updates.json`.
2. Click the pencil icon.
3. Copy this to the top of the file, right after the first `[`, and change the text:

```json
  {
    "date": "2027-01-31",
    "updates": [
      {
        "title": "Short title",
        "description": "One or two sentences about what changed for students."
      }
    ]
  },
```

4. Click **Commit changes**, choose **Create a new branch**, and open a pull request into `test/deployment-test`.
5. Wait for the check to turn green. If it fails, open it and read the message under `updates.json`.
6. Merge it, look at the test site, then release it with the steps below.

**Good to know**
- The popup only shows the release at the top. Older ones stay in the file as a record.
- For more than one update, add another `{ "title": ..., "description": ... }` inside `updates`, with a comma between them.
- Each visitor sees a release until they close it. A new date makes the popup appear again for everyone.
- Fixing a typo without changing the date does not show it again.
- Use each date only once. For a second release on the same day, add to that day's list.

## Release a change

1. Create a branch from `test/deployment-test` and make your change.
2. Open a pull request into `test/deployment-test`. GitHub runs the checks.
3. Merge it and try the change on the test site.
4. Open a pull request from `test/deployment-test` into `main`. Merging it updates the live site.

If something breaks on the live site, open the project in Vercel, go to **Deployments**, and use **Instant Rollback** on the last working one. Then fix the problem in the code.

## Change a grading rule

The rules follow the [2024 APC Student Handbook](https://apc.edu.ph/wp-content/uploads/2024/09/Student-Handbook-2024_v2.pdf), and the code notes the page numbers. Check the [handbook page](https://www.apc.edu.ph/student-handbook/) once a year. If there is a newer edition, compare its grading and honors sections with the files below.

The FAQ page lists how the site handles details that the handbook leaves open, such as NG grades.

| Rule | File |
|---|---|
| Accepted grades, GPA and rounding | `src/lib/grades.ts` |
| College Honors List and graduation honors | `src/lib/college-honors.ts` |
| Senior high school awards | `src/lib/shs-honors.ts` |
| Honor goal calculator | `src/lib/goal.ts` |
| Grade converter table | `src/lib/grade-converter.ts` |
| Importing grades from RAMS | `src/lib/import-grades.ts` |

Each file has tests beside it, ending in `.test.ts`. Update them with the rule, and update the answers in `src/app/faqs/page.tsx`.

## Feedback form settings

Both Vercel projects need these under **Settings → Environment Variables**:

| Name | Value |
|---|---|
| `GITHUB_TOKEN` | A GitHub token that can only read and write issues in this repository |
| `GITHUB_OWNER` | `jpcsapc` |
| `GITHUB_REPO` | `APC-Honors-Checker` |

- The token belongs to a person. It stops working when it expires or when that person leaves the organization.
- The steps for a new token are in [FEEDBACK_DOCUMENTATION.md](./FEEDBACK_DOCUMENTATION.md). Redeploy both projects after changing it.
- Never put the token in the code, an issue or a chat.
- Feedback is public, so remove any personal information that someone includes.

## Turnover checklist

**Current maintainer**
- [ ] Add the new maintainer to the `jpcsapc` organization with write access to this repository
- [ ] Move both Vercel projects to an account or team the new maintainer can open
- [ ] Go through the open issues together

**New maintainer**
- [ ] Create your own `GITHUB_TOKEN`, replace it in both Vercel projects, and redeploy
- [ ] Send a test feedback on both sites and check that each one creates an issue
- [ ] Post a small update on the test site using the steps above

**Current maintainer, after the new token works**
- [ ] Delete your old token from GitHub
