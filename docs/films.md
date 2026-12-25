# Product films and film sound

Read before rendering or changing any film. Remotion rules: `remotion/CLAUDE.md`.

**The site shows no product films since the "One working day" look (26 Dec 2026).**
Nothing in `src/` reads `public/videos/`. The only videos on the site are the two
reels in `public/work/`, listed in `src/work.js` and played by
`src/pages/work/Reel.jsx` (nothing fetched before the tap, sound off at the start).

**Rendering.** `remotion/` and `bash scripts/render-videos.sh [slug|hero|explainers]`
are kept. They write to `public/videos/` (films, `public/videos/clips/` loops,
`public/videos/posters/`, `public/videos/explainers/`). The demo films are **real captures**: PNGs of the running apps plus
a `steps.json` in `public/walkthroughs/<slug>/`; the film only adds camera, pointer
and captions. The client platform films are **schematics** (wireframes in
`remotion/stage/schematics.jsx`), labelled as such, because the real screens hold
client records. Never swap one kind for the other without changing the label.
Remotion is a dev dependency only. Renders need a scale giving even pixel sizes
(H.264), hence 0.8 for the loops.

**Film sound.** Music is always generated in code, never downloaded or copyrighted,
and **any change to a film's music or sound needs Aniket's approval of a sample
first**. The tooling: score `remotion/audio/score-<film>.mp3` from
`python3 scripts/make-music.py`, effects from `python3 scripts/make-sfx.py` into
`remotion/sfx/`, placed by `remotion/sound.jsx` (`cue()`, `<Soundtrack>`), the
`master()` step in the render script (-14 LUFS, 128 kb/s AAC) and
`python3 scripts/measure-audio.py`. Do not delete them.

If a film is put back on the site, give it a way to beat the browser cache: the
old version number in `data.js` is gone.
