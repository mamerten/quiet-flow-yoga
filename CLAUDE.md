# Quiet Flow — Yoga & Calisthenics Timer - Rev 0 (12/30/26)

Guided practice web app (Apple Fitness-style time-based workouts), two modes: instructor-led
Yoga and self-paced Calisthenics. Full details live in [README.md](README.md); this file is
quick orientation for working in the codebase.

## Stack & structure

Static site, zero build step, zero JS dependencies. Plain `<script>` tags (not ES modules) so
it also runs opened directly from disk (`file://`).

```
public/index.html               Screens: home, active workout, complete
public/css/style.css            All styling — phone-landscape split layout, light/dark mode
public/js/poses.js               Yoga pose repository (name, cue, category, duration, figure, sided)
public/js/workout.js             Builds a timed pose sequence for N minutes; left/right pairing logic
public/js/exercises.js           Calisthenics exercise repository (name, cue, surface, needsFurniture, sided)
public/js/calisthenics-workout.js  Self-paced exercise sequencer (equipment filter, immediate L/R pairing)
public/js/figures.js             Stick-figure SVG templates, reused across poses/exercises
public/js/voice.js               Plays pre-generated narration clips; silent device-TTS fallback
public/js/speech.js              Device text-to-speech + chime/tick sounds (Web Speech / Web Audio)
public/js/voice-control.js       "Say next" hands-free control, Calisthenics only (SpeechRecognition)
public/js/app.js                 Screen/timer/countdown state machine, UI wiring
public/audio/                    Pre-generated neural narration, one folder per voice pack
public/manifest.json + public/sw.js   PWA: installable, offline-capable
tools/generate-voice.py          Build-time script — renders public/audio/ via Piper (not shipped to browser)
tools/build-exercise-reference.js  Generates docs/exercise-reference.html (static; don't hand-edit)
wrangler.toml                    Cloudflare Pages config (build output = public/)
```

## Commands

```bash
npx serve public        # local static server
npm run dev              # via Wrangler, matches production
npm run deploy            # manual deploy (needs `wrangler login` once)
python tools/generate-voice.py   # render missing narration after any name or cue change
npm run reference                # rebuild docs/exercise-reference.html after editing exercises/figures
```

No test suite. Verify changes by loading the app in a browser (Browser pane tools) and exercising
the flow — see recent commit messages for the verification patterns used so far (console-error
checks, generated-workout invariants, audio playback checks).

## Deployment

Cloudflare Pages, auto-deploys on push to `main` (connected GitHub repo, same setup as the
ADAMS Searcher project). Live at quiet-flow-yoga.matmerten.com and quiet-flow-yoga.pages.dev.

**Service worker caching**: bump `SHELL_CACHE` in `public/sw.js` whenever a cached file changes.
Code and JSON are fetched network-first, so an online visitor gets a deploy on the next load; the
bump refreshes the offline copy and precaches new narration clips.

## Narration

**Render it locally, in the same commit as the text change.** After changing any exercise or
pose `name` or `cue`:

1. `git fetch` and fast-forward (other sessions push here).
2. `python tools/generate-voice.py` renders only the missing clips (about 90 seconds for a
   handful) and prunes unused ones. The voice models are already in `tools/.voices/` (gitignored).
3. Bump `SHELL_CACHE` in `public/sw.js`.
4. Commit `public/audio/` and `public/sw.js` with the change, then push.

The `Render narration` GitHub workflow (`.github/workflows/narration.yml`) still starts on every
push that changes `exercises.js` or `poses.js`. It is now only the fallback, for pushes that
arrive without audio (cloud sessions, other machines): it renders the missing clips, bumps
`SHELL_CACHE` and commits to `main`, so pull afterwards. When the clips are already committed it
has nothing to do, so a stuck run doesn't matter.

Known trouble:

- **GitHub can leave that job queued with no machine assigned.** On 12/30/26 one sat for an hour
  while GitHub's status page showed everything operational, and newer runs queued too. Render
  locally instead of waiting. `gh` is installed and signed in (`gh run list`,
  `gh run cancel <id>`); cancel a stuck run so it can't start later against your pushed clips.
- **Local Piper was blocked from 11/11/26** by Windows Smart App Control (`espeakbridge.pyd`,
  "Application Control policy has blocked this file", surfacing as `wave.Error: # channels not
  specified`). It loaded again on 12/30/26 with Smart App Control still on; the reason is
  unknown. If the block returns, use the workflow. Don't turn Smart App Control off to get
  around it.

## Conventions worth knowing

- **Pose schema** (`public/js/poses.js`): each pose has `id`, `name`, `sanskrit`, `category`,
  `figure` (key into `figures.js`), `duration` (seconds), optional `sided: true` for one-sided
  poses (auto-scheduled as a left/right pair by `workout.js`), and `cue` (spoken/displayed text).
- **Roman numerals**: pose names ending in a bare Roman numeral ("Warrior I/II/III") are correct
  on screen but must be converted to spoken words ("Warrior One") for narration — see
  `spoken_name()` in `generate-voice.py` and `spokenPoseName()` in `app.js`. Keep both in sync.
- **After editing exercises.js or figures.js**, run `npm run reference` and commit the regenerated
  `docs/exercise-reference.html` with the change. Mat reviews exercises from that file. It used to
  render live from the JS, which left its file date frozen for days and read as "not updated"; it's
  now a static snapshot, so it only stays current if it's rebuilt every time.
- **After editing any exercise or pose `name` or `cue`**, render narration (see Narration
  above). The generator reads `exercises.js` and `poses.js` directly, content-hashes filenames
  (so stale audio can't be served), and prunes clips no longer referenced.
- **Versioning**: version lives in `package.json` + `public/js/app.js` (`APP_VERSION`) + git tags.
  Bump only when explicitly asked — this project has previously stayed pinned at one version
  across many feature commits by request.
- **No copyrighted media**: illustrations are original SVGs, narration is rendered locally by
  Piper (open-source, MIT-licensed voices) — see README's "Why it's built this way" for the reasoning.
- **Calisthenics is self-paced, Yoga is timed** — don't assume patterns from one apply to the
  other. Calisthenics has no per-exercise duration, no spoken "up next" during the countdown
  (redundant when you just pressed Next yourself), immediate back-to-back left/right pairing,
  and an equipment filter (`hasMat`/`hasFurniture`/`hasBar`, from the home-screen toggles) that
  narrows the pool in `createCalisthenicsSequencer()`. `hasBar` is the odd one out: it defaults
  to FALSE, so `needsBar` exercises are opt-in, while the other two default to true.
