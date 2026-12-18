# Midnight Express setup

1. Extract the ZIP. Merge `README.md`, `assets/` and the hidden `.github/` folder into the root of the profile repository `Ucode-uvais/Ucode-uvais`. Keep unrelated files and workflows. If Phase 4 is already there, the only new assets are in `assets/express/`.
2. Commit and push the changes to the default branch with GitHub Actions enabled. The first push that adds the workflow or renderer triggers a refresh. Pushing a workflow file requires a GitHub login or Git credential allowed to update workflows.
3. In **Actions → Midnight Express**, look for a green run. To refresh manually, choose **Run workflow** on the default branch. The workflow requests permission to write repository contents and uses GitHub's built-in token. No personal token or third-party stats service is needed for the ticket or train.

GitHub schedules a refresh daily at **02:17 UTC**. Scheduled jobs can start late. In public repositories, GitHub may disable scheduled workflows after 60 days without repository activity. Re-enable the workflow under Actions if necessary.

## Reading the ticket

The ticket covers the previous 28 complete UTC dates. Click it to see [the daily counts](../../assets/express/calendar.md). This is GitHub contribution calendar activity, including contributions other than commits. The workflow uses the repository owner's GitHub calendar as visible to the workflow token. It publishes only dates and counts, with no project names or commit details.

Four carriages each show seven consecutive days. The oldest day is on the left. Blue means zero, amber means 1–2, gold means 3–5 and pale yellow means 6 or more. The train stops in the center of the bridge during each loop. Reduced-motion readers get a separate still.

## Maintenance

The [workflow](../workflows/midnight-express.yml) runs the tests and queries GitHub GraphQL. It updates only the two tickets, the moving and still train images, and the daily Markdown table. The README and older artwork remain untouched. The two optional cards in the collapsed stats section still use their existing external service.

- If the API fails or a date is missing, the run fails and the last successful assets stay in place. Retry the run after the service recovers.
- If GitHub rejects a push, check whether repository policies allow the workflow to write to the default branch. For a concurrent edit, rerun on the latest commit.
- To change the schedule, edit the UTC cron expression in the workflow. For the art, edit `art.mjs` and `coast.webp` here. The files in `assets/express/` are regenerated.
- To run the tests offline, use Node.js 22 or later from the repository root and run `node --test .github/midnight/activity.test.mjs`. No package installation is required.
