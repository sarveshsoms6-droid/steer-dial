# A User-Directed Framework for Human–AI Collaboration: Steer Dialer

Interactive prototype for **"Redesign the Human–AI Experience" (IISc AI Symposium 2027)**.

Most AI chat interfaces let users control only *what* they ask. **Steer Dialer** puts a single, always-visible three-position control beside the prompt so users decide *how* the AI participates—**Answer**, **Coach**, or **Challenge**—while keeping conversation context, exposing claim-level trust cues, and enforcing explicit human-authority checkpoints for consequential actions.

## Running Locally

Prerequisites: Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser. No login, backend, database, or environment variables are required—the prototype runs offline in **Demo mode** by default.

### Production Build & Local Preview

```bash
npm run typecheck
npm run build
npm run preview
```

The production output is a purely static bundle in `dist/`.

## Deploying (Vercel / Netlify)

Both [vercel.json](./vercel.json) and [netlify.toml](./netlify.toml) are configured with SPA rewrites so client-side routes (`/chat`, `/compare`, `/journeys`, `/settings`, `/about`) work directly when deployed as a static site without any environment variables:

- **Vercel**: Connect the repository or run `vercel --prod` (Build command: `npm run build`, Output directory: `dist`).
- **Netlify**: Connect the repository or run `netlify deploy --prod --dir=dist` (Build command: `npm run build`, Publish directory: `dist`).

*(Optional developer-only live adapter: `src/ai/liveAdapter.ts` is kept strictly behind `VITE_ENABLE_LIVE_MODE=true` and `VITE_LLM_API_KEY`, OFF by default so no keys are ever exposed in the demo build.)*

## How to Demo in 5 Minutes

Click the **Guided demo** button in the top navigation bar to walk through these exact 8 stages with on-screen tooltips (total: 5:00):

1. **Landing (0:00–0:15 · 15s)**: Show the core premise on `/`—the animated Steer Dialer control shifting strategies on one prompt, plus the three CTAs (`Try the demo`, `Compare modes`, `See the journeys`).
2. **Chat in Answer Mode & Trust Inspector (0:15–1:15 · 60s)**: Open `/chat` with Scenario 1 (*Choosing a college course*). Point out quiet underline + icon + number claim cues, tap Claim 2 (*Assumption*), and inspect the label rationale, confidence level, reasoning steps, and sample source in the Trust Inspector.
3. **Flag a Label & Revised Reply (1:15–2:00 · 45s)**: Click **Flag this label**, choose **Wrong label**, and submit. Show the claim changing to *Disputed by you*, the *Feedback logged* banner with **Undo**, and the AI's revision follow-up offering to re-check.
4. **Switch Dial to Coach on the Same Task (2:00–3:00 · 60s)**: Tap **Coach** on Steer Dialer (`Switched to Coach. Context kept.` + Undo toast). Pick a quick-reply chip, reveal progressive **Hint 1 / 2 / 3**, and click **I'm stuck, explain fully** to unlock the full worked explanation.
5. **Switch to Challenge & Tune Intensity (3:00–3:45 · 45s)**: Tap **Challenge** to surface *Assumptions I notice*, *Counter-argument*, *What would change my mind*, and a closing check. Slide intensity across **Gentle → Firm → Tough** to show how pushback sharpens without changing topic.
6. **Compare Page (3:45–4:15 · 30s)**: Open `/compare` to contrast a conventional unlabelled chatbot baseline against Answer, Coach, and Challenge simultaneously across preset tasks.
7. **Voice Journey in Tamil & Low-Bandwidth Mode (4:15–4:45 · 30s)**: Switch to **தமிழ் (Tamil)** and turn **Low-bandwidth on** (animations and images off). Open Scenario 4 (*GST filing steps*), trigger **Play demo voice input**, and test **Read aloud** / **Stop reading**.
8. **Approval Modal on a Consequential Action (4:45–5:00 · 15s)**: Open Scenario 3 (*Vendor decision*) and click **Draft and send shortlist email to team** to trigger the Human Authority **Approval** modal (`Approve` / `Edit` / `Cancel`). Ordinary replies never interrupt with approval popups.

## Language Scope Disclosure

UI strings and Scenario 4 voice scripts include English, Hindi (`hi-IN`), and Tamil (`ta-IN`), with local bundled `Noto Sans Devanagari` and `Noto Sans Tamil` fonts. Hindi and Tamil content is limited strictly to the demo scenarios and has not been professionally reviewed; full Indic-language coverage is not claimed.

## AI Tools Used

> **[Placeholder for author to fill]**
> List the AI coding or design tools used while building this prototype, what human review/edits were performed, and confirm any verification steps run.

## References

*(Please verify exact publication years, journal volumes, page numbers, and DOIs before final submission.)*

- Parasuraman, R., & Manzey, D. H. (2010). Complacency and bias in human use of automation: An attentional integration. *Human Factors*.
- Risko, E. F., & Gilbert, S. J. (2016). Cognitive offloading. *Trends in Cognitive Sciences*.
- Bastani, H., et al. (2025). Generative AI without guardrails can harm learning. *Proceedings of the National Academy of Sciences (PNAS)*.
