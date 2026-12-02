# Cambridge IGCSE Physics (0625) — Paper 2, Paper 4 and Paper 6 (2023–2026)

## Project layout

- `index.html` — browser entry point.
- `src/` — application JavaScript and CSS.
- `data/content/` — editable question and chapter JSON.
- `data/manifests/` — import and generation manifests.
- `data/reports/` — import audit and verification reports.
- `assets/` — logos, explanations, past-paper PDFs and images.
- `tools/` — data-generation and offline-build scripts.
- `dist/` — generated standalone offline HTML.

## Opening and editing

1. Open `index.html` in a browser for the editable project.
2. Edit question JSON in `data/content/`.
3. Regenerate browser data:
   `python tools/update_questions.py`
4. Regenerate teaching diagrams if needed:
   `python tools/create_explanation_diagrams.py`
5. Create the offline bundle:
   `python tools/build_standalone.py`
6. The standalone website is generated at `dist/IGCSE_Physics_0625_Offline.html`.

**Current library:** 25 Paper 2 exams (1,000 MCQs), 25 Paper 4 exams (1,029 marked subquestions across 256 main questions), and **24 Paper 6 Alternative to Practical exams (566 marked subquestions across 96 main questions)**.

## Paper 6 import: Archive 11.zip

- Includes 20 uploaded question-paper PDFs and 20 matching published mark-scheme PDFs for sessions 2023–2025.
- Paper 6 practice is 1 hour and 40 marks per exam. All 24 MS mark-table totals are 40 marks, 960 total.
- Practice uses an individual QP screenshot for each subquestion, a separate answer textbox, and the corresponding cropped MS row after Check Answer, plus self-mark buttons.
- All 40 source PDFs and 954 cropped WebP images are packaged. An original PDF link opens the relevant QP or MS page.
- Existing whole-page annotation, filter, score-saving, QP/MS links, and progress-backup features remain available.
- **Quality caution:** Images are automatically cropped, chapter labels are approximate, and mark allocation should receive teacher review. One 2023 question, `0625_s23_qp_61` Q1(a)(i), uses the corresponding parent (a) screenshot because the QP uses a different part label. Use the original QP/MS PDF links if a crop lacks relevant shared setup, table, graph grid, or marking details. Self-marked written answers are not examiner-graded.

`data/reports/p6_import_report.json` records per-paper source matches, crop exceptions and verification totals. Progress stays in your browser's existing `igcse-physics-0625-ui-v2` local storage key.

---

## Previous project notes (archived; counts may be out of date)

## Paper 4: one subquestion at a time (2026-11-18)

The Paper 4 viewer now displays exactly one subquestion in this order:

1. Its original question-paper screenshot (with necessary shared setup, but without other answered parts).
2. A separate editable answer field and a **Check answer** button.
3. The matching, separately cropped official mark-scheme row, shown only after checking, with written guidance and self-mark controls.

Use the subquestion pills or the Previous/Next subquestion controls to navigate. Progress remains in the same localStorage keys as before. There are 466 subquestion image crops; 423 have official mark-scheme screenshot crops from the ten bundled MS PDFs. May/June 2026 Paper 41 has 43 subquestions for which the official MS PDF is not bundled, so the viewer honestly shows the authored guidance and an external link rather than a fabricated official screenshot.

# Cambridge IGCSE Physics 0625 — Past Paper Practice (720 MCQs)

This is a browser-based offline-capable practice site with 25 Paper 2 exams, 25 Paper 4 exams and 24 Paper 6 exams. The 2026 Paper 6 sets and October/November 2023 Paper 4 mark schemes were added from Archive 12. No independently authored past-paper questions are included.

## Paper 2 library

| Examination session | Paper code | Questions |
| --- | --- | ---: |
| May/June 2026 | 0625/21/M/J/26 | 40 |
| May/June 2026 | 0625/22/M/J/26 | 40 |
| May/June 2026 | 0625/23/M/J/26 | 40 |
| February/March 2026 | 0625/22/F/M/26 | 40 |
| October/November 2025 | 0625/21/O/N/25 | 40 |
| October/November 2025 | 0625/22/O/N/25 | 40 |
| October/November 2025 | 0625/23/O/N/25 | 40 |
| May/June 2025 | 0625/21/M/J/25 | 40 |
| May/June 2025 | 0625/22/M/J/25 | 40 |
| May/June 2025 | 0625/23/M/J/25 | 40 |
| February/March 2025 | 0625/22/F/M/25 | 40 |
| October/November 2024 | 0625/21/O/N/24 | 40 |
| October/November 2024 | 0625/22/O/N/24 | 40 |
| October/November 2024 | 0625/23/O/N/24 | 40 |
| May/June 2024 | 0625/21/M/J/24 | 40 |
| May/June 2024 | 0625/22/M/J/24 | 40 |
| May/June 2024 | 0625/23/M/J/24 | 40 |
| February/March 2024 | 0625/22/F/M/24 | 40 |
| **TOTAL** | **18 papers** | **720** |

## Bulk import 18 November 2026

Your uploaded `Archive.zip` provided 10 additional exam PDFs (400 new questions) across the 2024 and 2025 sessions. The accompanying mark schemes were **not** in the ZIP; the answer keys were matched against the published mark schemes linked in `data/manifests/batch_import_manifest.json`.

- Question images retain the original scanned wording, figures, diagrams, graphs and A–D options, with click-to-zoom.
- New multiple-choice answers are marked against the published answer-key choices.
- **Important exception:** 0625/21/M/J/24 Question 14 is explicitly removed/discounted in both the question paper and published mark scheme. The website shows the withdrawal notice, automatically awards the mark, and does not ask students to select an answer.
- Newly imported answer explanations are **brief automated revision hints** by topic, not individually verified worked solutions. These should be refined for teaching and should not be mistaken for Cambridge marking explanations.
- New chapter assignments are automated and may require manual checking for specific questions. This is a content-quality limitation, not a failure of the answer key.

## Bulk import: Archive 2.zip — Paper 4 Theory

Imported **10 additional Paper 4 examination papers, 104 structured questions, 800 marks**, keeping the existing **May/June 2026 Paper 41**. All ten new source PDFs have a matching published PDF mark scheme, bundled in `assets/`.

| Examination session | Paper codes | Structured questions | Marks |
| --- | --- | ---: | ---: |
| February/March 2025 | 0625/42/F/M/25 | 10 | 80 |
| May/June 2025 | 0625/41/M/J/25, 0625/42/M/J/25, 0625/43/M/J/25 | 31 | 240 |
| October/November 2025 | 0625/41/O/N/25, 0625/42/O/N/25, 0625/43/O/N/25 | 30 | 240 |
| February/March 2026 | 0625/42/F/M/26 | 11 | 80 |
| May/June 2026 | 0625/42/M/J/26, 0625/43/M/J/26 | 22 | 160 |
| **New** | **10 papers** | **104** | **800** |

**Paper 4 total after import: 11 papers, 114 questions and 880 marks.** The source exam pages and official Cambridge mark-scheme extracts are viewable in the browser, including offline. Part-level marks were checked against the printed totals. Users enter written answers, reveal guidance, and self-award marks. No automatic grading of written or numerical Paper 4 responses is claimed. Chapter tags are generated programmatically and should be reviewed by a teacher.

The file `data/manifests/p4_bulk_manifest.json` lists the imported PDFs and counts. `data/content/p4_past.json` and `src/p4_past.js` contain the source-linked question records. The source illustrations and scoring extracts are kept as image assets, not regenerated from scratch.

## Features retained

Upper-right Paper 2/4/6 dropdown; Practice Library sidebar with three-line toggle; chapter filters showing question counts; four A–D answer buttons in one horizontal row; faint Dr King Wunna watermark behind page content; 45-minute MCQ timer; equation sheet; zoomable paper images; progress stored locally in browser storage. The 0625/22/F/M/22 Question 37 preview trims unused lower whitespace, and the 0625/21/M/J/22 Question 40 preview isolates that question from the preceding scans; both zoom views retain the full original image. All 11 Paper 4 exams are self-marking structured-response activities, not automatically examiner-graded.

## Opening and editing

1. Open `index.html` to use the editable project. Open `dist/IGCSE_Physics_0625_Offline.html` for the fully bundled website.
2. `data/content/questions.json` is the Paper 2 question metadata and answer keys. `src/questions.js` is the browser-ready generated copy. Paper 4 and Paper 6 use `data/content/p4_past.json`, `data/content/p6_past.json`, and their matching files in `src/`.
3. After editing content JSON, run `python tools/update_questions.py`.
4. Run `python tools/build_standalone.py` to regenerate the standalone HTML in `dist/`.

## Copyright and accuracy

The source question paper images are Cambridge International examination material, provided by the user, and are not claimed as original work. Refer to Cambridge's terms for public redistribution. Published answer keys are linked in `data/manifests/batch_import_manifest.json` for the latest 10 papers. This website is an independent study resource and is not an official Cambridge product.

## UI update — 18 November 2026

- **Dr King Wunna badge** fixed to the lower-right corner, with a gently pulsing green indicator. The indicator is decorative; it does not report presence or connectivity.
- **Original QP and MS links** appear alongside each selected past-paper question, including All Papers mode. All 29 original question-paper PDFs and ten of the eleven Paper 4 mark schemes are bundled locally. The remaining published mark schemes are linked to online paper archives, so they require an internet connection. The standalone HTML embeds the bundled PDFs in its own download links; its file size is therefore larger.
- **Image annotation**: click the small pencil icon on a question or mark-scheme picture. In the image viewer use pen, eraser, undo or clear. Annotations are stored separately for each picture and persisted as compact vector strokes in the browser's `localStorage`.
- **Paper 2 → All papers**: global navigator numbers run **1–720**. Each individual Paper 2 exam retains its **1–40** navigation. The withdrawn May/June 2024 Paper 21 Q14 remains credited automatically.
- **Paper 4 → All papers**: a new dropdown option includes **114 questions / 880 marks** across all eleven exams. Each individual exam retains its original question numbering.
- **Paper 4 answer checks**: each subquestion now has an independent *Check answer* control (reveals guidance and manual mark buttons). The final *Reveal all answers & self-mark* control remains. Written responses are not automatically examiner-graded.
- **Local progress** is saved under the existing storage key `igcse-physics-0625-ui-v2`, preserving previously saved responses when opened from the same browser origin. A save indicator, downloadable JSON backup and restore control make this explicit.
- **Reset controls**: *Reset this selection* deletes responses and drawings for the current selected paper (or current All Papers section); *Reset all saved progress* deletes all response data after confirmation. Paper and chapter filters can still be reset independently via the existing smaller *Reset* control.

**Local-storage caution:** Browsers may keep separate storage for local HTML files opened from different file locations, devices or apps. For reliable continuity, open the site consistently from the same origin and export a JSON progress backup before moving devices or clearing browser data.

### PDF deep links and topic reference images

Original QP links open at the exact PDF page for the selected question. Bundled Paper 4 MS links open on the first mark-scheme page containing that question. Paper 2 external MS links use the original 3-page answer-key pagination (questions 1–28 on page 2, 29–40 on page 3). May/June 2026 Paper 41 MS is an external link where a per-question page was not verified. Embedded PDF data is converted to a Blob URL when clicked in the standalone build.

Wikimedia Commons topic reference images are linked live; when offline or blocked, the original exam question image is displayed instead of a generic placeholder.

## Illustrative diagrams for Paper 2 Q1–Q100

- The first 100 questions in **All Papers** mode have a question-specific SVG teaching schematic, displayed after **Check answer**.
- The diagram is mapped to the stable question ID, so single-paper mode, searching and chapter filtering still show the same corresponding illustration.
- There are **no online image requests** in the answer explanation; all 100 SVG diagrams are included in the standalone HTML and editable project, under `assets/explanations/`.
- These are original conceptual revision diagrams, **not reproductions of Cambridge diagrams** and not necessarily to scale. The question image above the answer choices remains the authoritative original.
- To regenerate SVGs and `src/explanation_diagrams.js` after changing question order, run `python tools/create_explanation_diagrams.py`. To rebuild the HTML, run `python tools/build_standalone.py`.
- Questions 101–720 keep text explanations only at present.


## Paper 4 chapter-level subquestion filtering (November 2026)
- Every Paper 4 subquestion has its own chapter number (`data/content/p4_past.json` / `src/p4_past.js`).
- The Practice Library chapter dropdown counts and filters subquestions rather than entire structured questions.
- The next/previous and part buttons respect active chapter and search filters.
- The official 0625/41/M/J/26 mark scheme is included at `assets/mj26p41/0625_s26_ms_41.pdf`.
- All 43 parts from that exam now have distinct official MS screenshot crops.
- Student progress remains in the existing browser localStorage key and can still be backed up and restored.


## Archive 5 import (2024 Paper 4)

Seven new 2024 Paper 4 past papers are added (February/March 42, May/June 41–43, and October/November 41–43). Each exam contains its official question paper and mark scheme, with subquestion-specific QP/MS screenshots. Total Paper 4 collection: 18 papers, 186 main questions and 754 subquestions (1,440 marks). Existing Paper 2 and saved progress storage keys are unchanged. The chapter tags for the newly imported subquestions are based on the paper topics and can be teacher-reviewed.


## Whole-page annotations (November 2026 update)

- A single movable pencil bubble toggles a translucent **vertical, icon-only** annotation toolbar. The bubble can be dragged and its screen position is stored locally.
- Tools include pen, highlighter, eraser, scroll/hand mode, four ink colours, line thickness, undo, redo, clear and close.
- Drawings appear across the web page (not in per-picture annotation canvases) and are saved per Paper 2 question / Paper 4 subquestion using the existing progress storage key. Export Progress also includes these strokes.
- Question images retain independent full-screen zoom (50–400%), without a separate picture-annotation control.
- **Interaction safety:** Starting a stroke on non-control content captures the pointer until release, so a stroke crossing a button cannot click it. Starting on an answer option, Next, Previous, Check Answer, text field, PDF link or toolbar control interacts normally. Starting on a question image draws on it; the separate expand button opens full-screen.
- **Touch:** The hand icon re-enables swipe-scrolling while the annotation panel stays open.
- Reset Selected and Reset All include saved page drawings.


## November 2026 Archive 9 import (2023 papers)

Seven Paper 2 collections (280 MCQs) and seven Paper 4 collections (70 main questions / 275 extracted subquestion rows) were added. Existing local-storage key `igcse-physics-0625-ui-v2` and all previous paper IDs are unchanged.

All seven 2023 Paper 2 answer keys are cross-checked against published Cambridge mark-scheme tables. The imported questions use the exact original question images; question summaries, chapter assignments and revision notes are provisional.

The uploaded ZIP did **not** contain nine mark-scheme PDFs: `0625_s23_ms_{21,22,23}.pdf`, `0625_w23_ms_{21,22,23,41,42,43}.pdf`. For the six Paper 2 variants, verified published answer letters and external MS links are provided. For the three October/November 2023 Paper 4 variants, the website provides external links, and no official screenshot is invented.

Paper 4 subpart crops and mark allocations from 2023 are automated and must receive teacher review. Some shared question setup can be on a different printed page; open the Original QP link when the image alone is insufficient. Four Paper 4 mark schemes are locally available, and cropped MS rows are bundled for those papers. All handwritten answers remain self-marked.
