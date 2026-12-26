# Hebrew 101 Guide

- `index.html` is the source of the live claude.ai artifact, slug `e392e5f2-fee7-4ad8-a1cd-5f0587ba2f23`. Before editing, check that it matches the live version. After a change, run `npm test`, publish to the artifact, and commit the same file.
- The page is public. Publishing must keep its declared capabilities: `db` (path `progress`, owner only), `dictation`, `sample` with images, `tts`.
- Progress is one db document, `progress/main`. Devices merge by timestamp: `w[k].t` for words, `dt[k]` for steps, `ut` for the current chapter. Any new saved field needs a merge rule in `absorb()` and a place in `pack()`.
- Word keys (`unit:transliteration`) and step keys (`unit:step`) identify saved progress. Renaming a transliteration or reordering steps orphans it, so convert old keys.
- Learner reports are in the db collection `progress/main/reports`, with `status: "open"`. Mark them done after the fix is published. This repo is public: do not copy reports or progress into it.
- A Spanish version is planned. Split lesson content from the engine first.
- All lesson Hebrew carries vowel marks, and `spoken()` sends them to the voice. Vowel any Hebrew you add, or the voice guesses. Check it against the transliteration beside it.
- The embedded cursive font has vowel marks added by `tools/cursive_font.py`; mark positions are in `tools/cursive_marks.json`. The script's input is the original font without marks (in the first commit's `index.html`).
- Self-marking is two-way only (missed / got it). The learner asked for the middle option to be removed.
