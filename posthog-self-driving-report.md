# PostHog Self-driving setup report

## Summary

PostHog Self-driving is configured for this Next.js landing page. Session Replay was already enabled; Error Tracking and Support were enabled, and health, error, and support signal sources were connected to the inbox.

Fresh scouts and Replay Vision scanners begin working on the next coordinator/sweep cycle. Findings should start appearing in the [Self-driving inbox](https://us.posthog.com/project/606079/inbox) within about 30 minutes once data is available.

## AI data processing

Approved by the wizard's organization-level gate.

## GitHub

The PostHog GitHub App was already connected before this setup. GitHub Issues was not selected in the connected-tools prompt, so no GitHub Issues responder was enabled.

## Products enabled

| Product | Result | App check |
|---|---|---|
| Session Replay | Already enabled | `components/PostHogProvider.tsx` initializes `posthog-js` without disabling session recording. |
| Error Tracking | Enabled | The same client initialization has `capture_exceptions: true`. |
| Support (Conversations) | Enabled | Connect an inbound email, inbox, or Slack channel in PostHog before support tickets can arrive. |

## Signal sources

| Technical source | Action | Notes |
|---|---|---|
| `health_checks` / `health_issue` | Enabled | Watches actionable PostHog setup-health issues. |
| `error_tracking` / `issue_created` | Enabled | Sends newly detected error issues to Self-driving. |
| `error_tracking` / `issue_reopened` | Enabled | Sends reopened error issues to Self-driving. |
| `error_tracking` / `issue_spiking` | Enabled | Sends rapidly increasing error issues to Self-driving. |
| `conversations` / `ticket` | Enabled | Ready once a Support inbound channel is connected. |
| `signals_scout` / `cross_source_issue` | Left at its default | Scout findings are allowed into the inbox by default; no opt-out row was created. |
| `session_replay` / `session_analysis_cluster` | Skipped | Retired source; Replay Vision scanners provide this coverage. |
| `replay_vision` | No source row created | Each scanner self-authorizes with `emits_signals: true`. |

## Connected tools

No connected-tool responder was selected in the wizard prompt. No external warehouse source or responder was added during this run.

## Scout troop

The project is enrolled in scouts. The verified daily budget is **100 runs**, with **0 used** and **100 remaining** at setup time. The project banner states: “Scouts are in early access. Each project gets up to 100 scout runs a day. Contact team-self-driving@posthog.com if you need more.”

### Enabled (4)

| Scout | What it watches |
|---|---|
| `signals-scout-general` | Cross-product correlations and surfaces without a specialist. |
| `signals-scout-web-analytics` | Traffic, attribution, landing-page health, bounce, and 404 changes. |
| `signals-scout-web-vitals` | Page-level Core Web Vitals regressions. |
| `signals-scout-health-checks` | Actionable PostHog setup-health findings. |

### Disabled (23)

| Scout | Reason |
|---|---|
| `signals-scout-ai-observability` | No AI observability usage was found. |
| `signals-scout-anomaly-detection` | No established saved-insight surface was identified; general coverage remains enabled. |
| `signals-scout-apm` | No APM or OpenTelemetry usage was found. |
| `signals-scout-conversations` | Support has no connected inbound channel yet. |
| `signals-scout-csp-violations` | No PostHog CSP reporting configuration was found. |
| `signals-scout-customer-analytics` | No B2B account analytics evidence was found. |
| `signals-scout-data-pipelines` | No CDP destination, batch export, or Hog Flow was identified. |
| `signals-scout-data-warehouse` | No warehouse source was selected or detected for this run. |
| `signals-scout-error-tracking` | Covered by the enabled native Error Tracking sources. |
| `signals-scout-experiments` | No active experiment evidence was found. |
| `signals-scout-feature-flags` | No active feature-flag evidence was found. |
| `signals-scout-inbox-validation` | Fresh setup has no shipped fixes to validate yet. |
| `signals-scout-insight-alerts` | No insight-alert surface was identified. |
| `signals-scout-logs` | No PostHog Logs usage was found. |
| `signals-scout-mcp-tool-calls` | This product does not expose MCP-tool-call telemetry. |
| `signals-scout-observability-gaps` | Deferred in favor of focused web and health coverage for this new setup. |
| `signals-scout-product-analytics` | No established product-flow insight surface was identified beyond the landing-page interactions. |
| `signals-scout-replay-vision` | No prior scanner history exists; the new scanners will cover individual recordings. |
| `signals-scout-revenue-analytics` | No payment or revenue integration was found. |
| `signals-scout-session-replay` | Covered by the enabled Replay Vision scanners. |
| `signals-scout-skills-store` | No skills-store usage surface was identified. |
| `signals-scout-surveys` | Surveys are not enabled and none were found. |
| `signals-scout-tasks` | No PostHog Tasks usage was found. |

Enable an appropriate disabled specialist from the inbox later if that product surface becomes active.

## Custom scouts

No custom scout was created: the custom-scout proposal was declined. The two candidates were a demo-to-booking conversion monitor and a campaign-demo engagement monitor. They were based on the explicit interaction events in `components/sections/hero.tsx`, `components/sections/adapt.tsx`, `components/sections/plan.tsx`, and `components/sections/cta.tsx`; each would add domain-level coverage that the web-analytics scout only partly provides.

The generic error and replay surfaces were ruled out because the native Error Tracking sources and Replay Vision scanners already own them. If a future custom scout becomes noisy, set `emit: false` on its configuration in PostHog to make it dry-run only.

## Replay Vision scanners

A scanner is an LLM that watches individual session recordings on a schedule and pushes qualifying findings to the inbox. It is the only part of this setup that uses Replay Vision quota. Findings arrive at half weight and require corroboration before they are promoted into an inbox report.

No recordings were present during setup, so both scanners are armed and will begin working when recordings arrive. The current estimate is zero observations and zero monthly credits because there is no recording volume yet; the organization-level remaining Replay Vision quota could not be verified because the authoritative sizing skill was unavailable in the project skills store.

| Brief | Result | Query scope | Sampling | Current estimate |
|---|---|---|---:|---:|
| Completion-flow breakage monitor: **Demo booking failures** | Created | Root landing-page route (`$current_url` contains `/`), which contains the interactive campaign demo and demo-booking completion flow | 50% | 0 observations / 0 credits per month |
| Frustration monitor: **Campaign demo frustration** | Created | Sessions with `$rageclick` only; deliberately not URL-scoped | 100% | 0 observations / 0 credits per month |

The breakage monitor looks for visible failures in campaign generation, checklist completion, campaign previews, and the demo-booking form. The frustration monitor looks for repeated unresponsive interactions across the campaign demo and booking experience.

## Follow-ups

- [ ] Connect a Support inbound channel (email, inbox, or Slack) in PostHog so the enabled ticket responder has tickets to process.
- [ ] Generate real browser traffic and verify that Session Replay recordings begin arriving; the two scanners are already armed.
- [ ] Review early scanner observations in Replay Vision and rate them to receive configuration recommendations.
- [ ] If Replay Vision volume rises, review the organization quota before broadening either scanner.
- [ ] Revisit the declined custom demo-conversion and campaign-engagement scouts if landing-page conversion monitoring becomes a priority.

## Files modified or created

- Created `posthog-self-driving-report.md`.
- No application source files were modified; the existing PostHog initialization already preserved Session Replay and Error Tracking capture.

## What happens next

The scout coordinator picks up fresh configurations within about 30 minutes. Scout runs draw from the verified daily budget, and Replay Vision scans newly completed recordings. Findings cluster into reports in the [Self-driving inbox](https://us.posthog.com/project/606079/inbox), where immediately actionable findings can begin coding tasks.
