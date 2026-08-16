# Supabase inactivity keep-alive

## Important limitation

Supabase’s official documentation states that Free Plan projects can be paused when they receive insufficient user database activity over a seven-day period. Supabase says that API calls or requests from the connected application can generate activity, but it does not promise that any particular heartbeat request will permanently exempt a project from pausing. A paid project is the policy-level solution because Supabase states that paid projects cannot be paused for inactivity.

The included workflow therefore **reduces inactivity risk** by making one harmless authenticated read every day. It does not bypass Supabase limits, billing rules, or administrative actions.

## Two viable approaches

| Approach | Tradeoffs | Cost | Setup complexity |
|---|---|---:|---:|
| Scheduled GitHub Actions workflow included here | Runs without a browser or local computer; depends on GitHub Actions and a repository secret; still not a provider-level guarantee | Usually free within GitHub Actions usage limits | Low |
| Move the project to a paid Supabase plan | Official way to avoid inactivity pausing; introduces a recurring subscription and any applicable compute or usage charges | Paid plan pricing applies | Low |

## Files

`/scripts/supabase-keepalive.mjs` performs a `GET` request for at most one `id` from the `forms` table. It does not insert, update, or delete data. `/.github/workflows/supabase-keepalive.yml` runs the script daily at 00:17 UTC, which is 03:17 in Africa/Nairobi. It can also be started manually from the GitHub Actions interface.

## GitHub setup

Place these files in the repository that contains the FormFlow project. In GitHub, open **Settings → Secrets and variables → Actions**, select **New repository secret**, and create:

| Secret | Value |
|---|---|
| `SUPABASE_URL` | The project URL, such as `https://your-project-ref.supabase.co` |
| `SUPABASE_ANON_KEY` | The project’s publishable/anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional. Add this only if Row Level Security prevents the anonymous key from reading `forms`; never expose it in frontend code or logs. |

The script first tries the anonymous key. It only falls back to the protected service-role key when the anonymous read is rejected. If the anonymous key already has a permitted `SELECT` policy, do not add the service-role secret.

After saving the secrets, open **Actions**, select **Supabase keep-alive**, and run it once with **Run workflow**. Confirm that the job log reports `Supabase keep-alive succeeded`. The scheduled job will then run daily.

## Local test

With Node.js 18 or newer, run:

```bash
SUPABASE_URL="https://your-project-ref.supabase.co" \
SUPABASE_ANON_KEY="your-publishable-key" \
node scripts/supabase-keepalive.mjs
```

Do not place real keys in `.env` files committed to Git, source code, screenshots, or issue comments. If the local test reports a permissions error, either add a narrowly scoped read policy for the selected table or use the service-role key only as a protected CI secret.

## References

[1]: https://supabase.com/docs/guides/platform/free-project-pausing "Supabase Docs — Project Pausing"
[2]: https://supabase.com/pricing "Supabase Pricing"
[3]: https://supabase.com/docs/guides/troubleshooting/pausing-pro-projects-vNL-2a "Supabase Docs — Pausing Pro Projects"

Supabase’s current documentation says Free Plan projects may be paused after low activity over seven days, that API requests can generate activity, and that paid-plan projects cannot be paused for inactivity [1] [2] [3].
