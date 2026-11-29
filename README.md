# Verity: Return and Revenue Intelligence
 
**An interactive prototype for Breltz Bags, built for the Hawky.ai PM/FDE take-home assignment.**
 
> **Synthetic demo data. Not Breltz actuals.**
> The only real figures in this project come from the discovery call transcript, and they are tagged with their timestamps. Everything at campaign, creative, colour or ticket level is generated and tagged *Illustrative*. Nothing here is a finding about Breltz's real performance.
 
**Live demo:** `<add your Lovable published URL here>`
**Repository:** `<add your GitHub URL here>`
 
---
 
## 1. The problem in brief
 
Breltz Bags (Bengaluru, D2C laptop and commuter backpacks, about ₹38 crore revenue) grew about 40% last year, but contribution margin fell from about 22% to about 9%. The CEO identifies returns as the biggest leak and wants:
 
- Website customer-initiated returns **below 12% within two quarters** (from about 21 to 22%)
- Contribution margin **back to at least 18%**
- Evidence by product, channel, ad and customer type instead of gut feel
- No improvement achieved by simply cutting growth
### What the discovery call revealed
 
| Finding | Source |
|---|---|
| The "30% returns" dashboard number blends RTO (never delivered) with customer-initiated returns | [02:15] |
| 75 to 80% of Commuter returns are QC grade A (unused), and transit damage is only about 4 to 5%, so this looks like an expectation problem more than a quality problem | [06:56] |
| An ad overlay says "Fits up to 16-inch laptops"; the official Commuter 28L spec is 15.6-inch | [09:53, 10:31] |
| The best Commuter ad (about 5x ROAS) features a petite creator and a wide phone shot, so the bag looks roomier than it is | [09:53] |
| The Myntra listing still shows the old Commuter (zip-in sleeve photos, 30L title) | [12:41] |
| Meta receives only the purchase event, never returns | [09:12] |
| Only about 40% of Shopify orders have a reliable source | [08:48] |
| Return reasons are weak: more than half choose "Didn't like the product", and tickets are not linked to returns | [05:14] |
| Ad copy is approved on a WhatsApp group and Product does not check it | [16:25] |
 
Timestamps are approximate, as stated in the transcript.
 
## 2. The solution: an expectation-gap loop
 
Verity connects **claim, then order, then return, then reason**, and then tracks the fix:
 
1. **Find** where customer expectations are set wrongly (ads, listings, product page, colour representation).
2. **Fix** it with a human-approved corrective action that has an owner.
3. **Measure** whether the fix worked, with a metric to watch and a result that stays *Pending measurement* until real data exists.
### Why not just a dashboard?
 
A dashboard would show the 16-inch claim hurting returns and leave the WhatsApp approval process, the stale Myntra listing and the weak return form in place. The product covers the action and the follow-up as well as the analysis.
 
## 3. What is in the prototype
 
| Page | Purpose |
|---|---|
| **Overview** | KPIs (orders, website customer-initiated return rate against the 12% target, RTO rate shown separately, return cost, contribution margin, return-adjusted ROAS), trend, channel comparison, and three alerts that drill down |
| **Returns** | Filters by channel, SKU, colour, payment type, customer type and date; reasons (old dropdown against structured), QC grades, return cost, inventory blocked in reverse transit; Commuter 28L drawer |
| **Campaign Performance** | Meta-reported ROAS against return-adjusted ROAS, attribution coverage meter, campaign drill-down |
| **Claims and Listings** | Approved spec register, claim check (ads and listings against the spec), colour risk panel, ad-copy approval workflow, "Create corrective action" |
| **Customer Feedback** | Searchable tickets (English and Hinglish), suggested themes with confidence, accept or re-label controls, linked order IDs |
| **Actions** | Kanban and table, outcome tracking ("Pending measurement"), return-flow preview with pre-return help |
| **Methodology** | Entity model, join keys, definitions, attribution limits, editable assumptions, AI usage table |
 
### Demo walkthrough (the end-to-end flow)
 
1. Open **Overview** and click the alert about the 16-inch claim.
2. Go to **Returns** and open the **Commuter 28L** drawer. Compare colours by units and by rate (Black returns the most units; Sage Green and Dusty Rose return the highest share).
3. Open **Campaign Performance** and the agency carousel campaign. Compare reported and return-adjusted ROAS.
4. In the **Claim Check** panel, see the mismatch: ad says 16-inch, spec says 15.6-inch.
5. Click **Create corrective action**, fill the form, and submit.
6. Open **Actions**, find the new action, and open **Track outcome** (result shows *Pending measurement*).
## 4. Data integrity rules
 
These rules apply everywhere in the product.
 
- A permanent banner states the data is synthetic.
- Every number carries a tag: **From discovery call** (with timestamp), **Illustrative**, or **Assumption**.
- **RTO and customer-initiated returns are never merged.** They are separate KPIs, chart series and filters.
- Campaign, creative and colour-level return rates are always labelled Illustrative.
- Contribution margin is shown as Breltz's reported reference (about 9%) plus a separate *illustrative model* computed from an editable assumptions panel. It is never presented as measured.
- Improvements are never shown as achieved. Outcome tracking reads *Pending measurement*.
- No hidden or invisible content anywhere in the interface.
## 5. Definitions
 
| Metric | Definition (to be confirmed with Breltz) |
|---|---|
| Customer-initiated return rate | Returned units ÷ delivered units, grouped by order-month cohort |
| RTO rate | RTO orders ÷ shipped COD orders |
| Return-adjusted ROAS | (Attributed revenue − refunded revenue) ÷ attributed ad spend, on attributed orders only. Reverse freight and handling are shown as a separate cost line |
| Attribution coverage | Share of orders with a reliable source (about 40% of Shopify orders per the call) |
 
## 6. Data model and joins
 
**Entities:** Orders, Order items, Customers, Products and SKUs, Campaigns, Creatives, Touchpoints, Returns, Return reasons, QC inspections, Support tickets, Prevention actions.
 
**Join strategy**
 
- The **Shopify order ID** is the spine.
- The weekly returns sheet has an order ID but no channel, so channel comes from Shopify.
- Freshdesk tickets join by order ID, then by hashed email or phone as a fallback, with a stored confidence tier.
- Meta joins through UTM tags (ad ID in content), click ID, and event ID where available. Meta does not hold Breltz order IDs.
- Orders with no evidence go to an **Unattributed** bucket and are never forced into a campaign.
## 7. Attribution limits
 
Stated openly in the product:
 
- Only about 40% of orders are traceable to a source.
- Last-click undercounts Meta; WhatsApp-assisted COD orders carry no UTM.
- The post-purchase survey has about 60% response, and its "Influencer" and "Instagram" options overlap.
- Traced orders may differ from untraced ones. Results are directional and are never extrapolated to the full order base.
## 8. Where AI is used
 
| Capability | Input | Output | Human control |
|---|---|---|---|
| Ticket theme classification | Ticket text (English and Hinglish), PII removed | Theme and confidence | Low-confidence items go to review; reviewers accept or re-label; nothing is auto-actioned |
| Claim-vs-spec check | Ad or listing text, approved spec | Match, Mismatch, Needs review, Unverifiable | Product approves every correction |
 
**In this prototype the theme labels and confidence scores are pre-generated seed data, not output from a live model.** Metrics, joins and rates use plain, testable code, not AI. Verity does not claim to predict or prevent all returns.
 
## 9. Tech stack
 
- React, TypeScript, Vite
- Tailwind CSS and shadcn/ui
- Recharts
- React Router
- No backend. All data is local, generated by a seeded pseudo-random generator so numbers are stable across reloads. Session state (created actions, edited assumptions) lives in React context.
Built with [Lovable](https://lovable.dev) and exported to GitHub.
 
## 10. Run locally
 
Requires Node.js 18 or later.
 
```bash
git clone <your-repo-url>
cd <repo-folder>
npm install
npm run dev
```
 
Open the local URL printed in the terminal (usually `http://localhost:8080` or `http://localhost:5173`).
 
To create a production build:
 
```bash
npm run build
npm run preview
```
 
### Deploy
 
- **Lovable:** click **Publish** in the editor to get a shareable URL.
- **Other hosts:** any static host works (Vercel, Netlify, GitHub Pages) using the `npm run build` output.
## 11. Suggested project structure
 
Adjust to match the exported repository.
 
```text
src/
  data/          seed generators and typed entities (orders, returns, tickets, campaigns)
  lib/           metric functions (return rate, RTO rate, return-adjusted ROAS, margin model)
  context/       session state (actions, assumptions, filters)
  components/    shared UI (tags, KPI tiles, drawers, charts)
  pages/         Overview, Returns, Campaigns, Claims, Feedback, Actions, Methodology
```
 
## 12. Scope
 
**Included in the MVP:** return analysis separating RTO from customer-initiated returns, return-adjusted campaign view with a coverage meter, claim and listing checks, ticket theme review, action tracking with outcome placeholders, and a methodology page.
 
**Deliberately excluded:** return prediction models (no data to train or validate), automatic budget or bidding changes, live connectors, automatic customer messaging, and return policy changes such as charging for returns (proposed only as a controlled test).
 
## 13. Assumptions, dependencies and risks
 
- **Assumptions:** return rate denominator and return window match the definitions above (to be confirmed); cost inputs other than reverse pickup (₹140 to ₹180), seconds discount (about 40%) and not-resellable share (about 12%) are placeholders.
- **Dependencies:** Shopify export, weekly returns sheet, Meta ads read access, Freshdesk export, Amazon and Myntra reports, and an approved product specification register owned by Product.
- **Risks:** low attribution coverage and bias in the traced orders; slow approval gates leading to bypass; AI misclassification of Hinglish tickets; recalibration needed for the 3x scale and 1.8x kill rules, which were set for Meta-reported ROAS.
## 14. Pilot plan
 
1. **Data request:** Shopify orders (UTM, items, payment type, discount code, customer ID), returns sheet, Freshdesk export, Meta ad-level export, Amazon and Myntra reports, approved specs.
2. **Diagnostic:** measure baselines, attribution coverage and ticket linkage rate; rank causes by evidence.
3. **Zero-regret fixes:** correct the 16-inch overlay, update the Myntra listing, add a Product verification step to ad approval, replace the return dropdown with structured reasons.
4. **Controlled tests:** product page size comparison and laptop checker, pre-return help, a holdout test on free returns for prepaid orders, and a small test of sending return information back to Meta.
## 15. Measuring impact in production
 
- Baseline by order-month cohort before any change.
- Allow for return-window lag and 8 to 10 days of reverse transit before reading results.
- Use control groups or staggered rollouts for each intervention.
- Guardrails: conversion rate and profitable growth.
- Claim impact only where a comparison supports it. Seasonal effects such as Diwali gifting must be separated.
- The 12% and 18% figures are Breltz's targets, not forecasts.
## 16. Known limitations
 
- All data is synthetic; no real exports were used.
- No live integrations with Shopify, Meta, Freshdesk, Unicommerce, Amazon or Myntra.
- AI outputs in the demo are pre-generated.
- Contribution margin cannot be computed without Breltz's actual cost inputs.
- Open unknowns to confirm with Breltz: return denominator and window, how RTO parcels are recorded, COD return policy, vendor or batch on the returns sheet, and the 28L versus 30L naming.

 
