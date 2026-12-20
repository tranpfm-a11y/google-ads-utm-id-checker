# Google Ads utm_id Checker

**[Nam Tran](https://nam-tran.de/google-ads-audit/) · Version 1.0.0 · MIT**

Nam Tran can help you audit campaign tracking in Google Ads.

A copied campaign can keep the original campaign’s `utm_id` even when its landing
page works. If your team uses the Google Ads campaign ID as `utm_id`, run this
free, read-only script after copying a campaign to catch that mistake.

For example, campaign **42** with `utm_id=41` gets a **MISMATCH**.
Both `utm_id=42` and `utm_id={campaignid}` pass. Other placeholders stay
open for review.

## Install and preview

1. Open a single advertiser account in Google Ads. Go to **Tools → Bulk actions → Scripts**.
2. Select **+ → New script**. Replace the editor contents with all of
   [google-ads.js](google-ads.js). No setup, build or API key is required.
3. Choose **Authorize** when prompted, then **Preview**. Open **Logs** in the
   results panel. Preview is enough to get the full check.
4. For each mismatch, find the campaign by its ID and inspect **Campaign URL
   options → Final URL suffix**. Confirm that your tracking plan uses the
   campaign ID before making any manual changes. Preview again to verify.

## Read the log

Only mismatches and cases needing review get individual lines. The last line
counts campaigns in each category.

| Status | Meaning |
| --- | --- |
| `MISMATCH` | A numeric `utm_id` differs from the campaign ID. The log shows both values. |
| `REVIEW` | The key repeats, or its value is empty, malformed, non-numeric or an unresolved placeholder. |
| `PASS` | A single `utm_id` matches the exact decimal ID or the literal ValueTrack token `{campaignid}`. |
| `SKIP` | The campaign has no suffix or no exact, case-sensitive `utm_id` key. |

The checker splits on `&` before decoding keys and numeric values once.
Leading zeros matter. An encoded token such as `%7Bcampaignid%7D` stays
open for review because the script cannot confirm substitution.

### Fictional example

| Campaign ID | Final URL suffix |
| --- | --- |
| 42 | `utm_source=fictional&utm_id=41` |
| 43 | `utm_id=43` |
| 44 | `utm_id={campaignid}` |
| 45 | `utm_id={_custom}` |
| 46 | `utm_medium=cpc` |

[Expected log](examples/output.txt)

```text
MISMATCH | campaign 42 | utm_id=41
REVIEW | campaign 45 | unresolved utm_id
MISMATCH 1 | REVIEW 1 | PASS 2 | SKIP 1
```

## Scope and privacy

- The script requests only the ID and final URL suffix of enabled and paused
  campaigns in the current account. Removed campaigns are excluded.
- Google's **Link Checker** checks whether destinations respond. This script
  compares IDs without opening any URL. It cannot determine whether a campaign
  was copied or what a visitor actually received.
- Account defaults, tracking templates and overrides at the ad group, ad,
  keyword or other levels are outside the check. A pass applies only to the
  campaign suffix.
- Data stays in your Google Ads environment. The script makes no account
  changes, sends no telemetry and uses no external services. The Google Ads
  script log can contain campaign IDs and mismatched numeric values. Full
  suffixes and unrelated parameters are never logged.

## Test locally

Use Node.js 20 or later from the repository root. No dependencies or account
access are needed.

```sh
node --test
```

The tests cover [the comparison module](src/check.js) and run the standalone
script with a simulated Google Ads query and log. They also verify the example
output and check that the standalone file matches its source. After editing
`src/check.js` or `src/main.js`, run `node build.js` to regenerate
`google-ads.js`, then rerun the tests.

## Kurz auf Deutsch

Nach dem Kopieren einer Kampagne kann im finalen URL-Suffix die alte
`utm_id` stehen. Wenn sie bei euch der Kampagnen-ID entsprechen soll,
füge [google-ads.js](google-ads.js) unter **Tools → Bulk-Aktionen → Skripte**
ein und starte die **Vorschau**. Bei Kampagne 42 meldet das Skript
`utm_id=41` als Abweichung. `42` und `{campaignid}` bestehen, andere
Platzhalter bleiben offen. Das Skript ändert nichts, ruft keine Zielseiten
auf und berücksichtigt keine abweichenden Einstellungen auf Anzeigenebene.
