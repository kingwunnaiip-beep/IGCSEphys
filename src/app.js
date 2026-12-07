/* Cambridge IGCSE Physics 0625 — refreshed practice UI. */
(() => {
'use strict';
const questionsAll = window.PHYSICS_QUESTIONS || [];
const questions = questionsAll; // The complete uploaded past-paper collection; no original practice MCQs.
const theory = window.PHYSICS_THEORY_PAST || [];
const paper6 = window.PHYSICS_PAPER6_PAST || [];
const structuredQuestions = () => state.paper === 'p6' ? paper6 : theory;
const structuredBank = () => state.paper === 'p6' ? state.p6bank : state.p4bank;
const structuredPart = () => state.paper === 'p6' ? state.p6part : state.p4part;
const setStructuredPart = v => { if (state.paper === 'p6') state.p6part = v; else state.p4part = v; };
const setStructuredId = v => { if (state.paper === 'p6') state.p6id = v; else state.tid = v; };
const structuredId = () => state.paper === 'p6' ? state.p6id : state.tid;
const theoryQuestions = () => structuredBank() === 'all' ? structuredQuestions() : structuredQuestions().filter(t => t.set === structuredBank());
// A Paper 4 chapter belongs to EACH subquestion, not necessarily its parent question.
const chapterOfPart = (t, p) => Number(p.chapter || t.chapter);
const visibleTheoryParts = () => {
  const term = state.search.trim().toLowerCase();
  return theoryQuestions().flatMap(t => t.parts.filter(p => {
    if (state.chapter !== 'all' && chapterOfPart(t, p) !== Number(state.chapter)) return false;
    if (term && !`${t.sourcePaper} ${t.title} ${t.context || ''} ${p.label} ${p.prompt || ''} ${p.answer || ''}`.toLowerCase().includes(term)) return false;
    return true;
  }).map(p => ({ t, p })));
};
const chapterCatalog = window.PHYSICS_CHAPTERS || [];
const chapters = chapterCatalog.length
  ? chapterCatalog.map(chapter => [Number(chapter.id), chapter.name])
  : [...new Map(questionsAll.map(q => [q.chapter, q.topic])).entries()].sort((a, b) => a[0] - b[0]);
const $ = id => document.getElementById(id);
const STORE = 'igcse-physics-0625-ui-v2';
const defaults = {
  paper: 'p2',
  bank: 'all',
  p4bank: 'mj26p41',
  p6bank: 'all',
  p6id: paper6[0]?.id,
  p6part: paper6[0]?.parts?.[0]?.label,
  qid: questions[0]?.id,
  tid: theory[0]?.id,
  p4part: theory[0]?.parts?.[0]?.label,
  chapter: 'all',
  search: '',
  mode: 'all',
  responses: {},
  skippedQuestions: {},
  flaggedQuestions: {},
  theoryAnswers: {},
  size: 1,
  sound: true,
  padOpen: false,
  padMode: 'pen',
  padStrokes: {},
  annotations: {},
  pageInk: {},
  pageInkUI: {color:'#df442d', size:3, tool:'pen', eraserMode:'pixel', position:null},
  desktopSidebarHidden: false
};
let state = { ...defaults };
try {
  const parsed = JSON.parse(localStorage.getItem(STORE) || '{}');
  state = { ...state, ...parsed, responses: parsed.responses || {}, skippedQuestions: parsed.skippedQuestions || {}, flaggedQuestions: parsed.flaggedQuestions || {}, theoryAnswers: parsed.theoryAnswers || {}, padStrokes: parsed.padStrokes || {}, annotations: parsed.annotations || {}, pageInk: parsed.pageInk || {}, pageInkUI: {...defaults.pageInkUI, ...(parsed.pageInkUI || {})} };
} catch (e) {}
if (!['all', ...new Set(questions.map(q => q.set))].includes(state.bank)) state.bank = 'all';
if (!['p2','p4','p6'].includes(state.paper)) state.paper = 'p2';
if (state.p4bank !== 'all' && !new Set(theory.map(t => t.set)).has(state.p4bank)) state.p4bank = 'mj26p41';
if (state.p6bank !== 'all' && !new Set(paper6.map(t=>t.set)).has(state.p6bank)) state.p6bank = 'all';
const save = () => {
  try {
    localStorage.setItem(STORE, JSON.stringify(state));
    const indicator = $('save-indicator');
    if (indicator) indicator.textContent = 'Progress saved on this device';
    return true;
  } catch (e) {
    const indicator = $('save-indicator');
    if (indicator) indicator.textContent = 'Storage unavailable · export a backup';
    return false;
  }
};
let timerInterval = null;
let seconds = 45 * 60;
let activeStroke = null;
const answerLetters = ['A', 'B', 'C', 'D'];
const questionNumber = new Map(questions.map((q,i) => [q.id, i+1]));
const explanationDiagramBank = window.PHYSICS_EXPLANATION_DIAGRAMS || {}; // first 250 Paper 2 questions, stable IDs
const theoryNumber = new Map(theory.map((q,i) => [q.id, i+1]));
const paper6Number = new Map(paper6.map((q,i) => [q.id, i+1]));
const sources = window.PHYSICS_SOURCES || {};
let annotationKey = null;
let annotationStroke = null;
let inlineAnnotationFigure = null;
let inlineAnnotationErase = false;

const timerTotalSeconds = () => state.paper === 'p4' ? 75*60 : state.paper === 'p6' ? 60*60 : 45*60;

const bankQuestions = () => state.bank === 'all' ? questions : questions.filter(q => q.set === state.bank);
const qById = id => questions.find(q => q.id === id);
const tById = id => structuredQuestions().find(t => t.id === id);
const escapeHTML = txt => String(txt ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function visibleQs() {
  const text = state.search.trim().toLowerCase();
  if (state.paper === 'p2') {
    return bankQuestions().filter(q => {
      if (state.chapter !== 'all' && q.chapter !== +state.chapter) return false;
      if (text && !`${q.question} ${q.topic || ''} ${q.explanation || ''}`.toLowerCase().includes(text)) return false;
      const r = state.responses[q.id];
      if (state.mode === 'unanswered' && (r?.checked || q.discounted)) return false;
      if (state.mode === 'wrong' && (!r?.checked || q.discounted || r.selected === q.correct)) return false;
      return true;
    });
  }
  if (state.paper === 'p4' || state.paper === 'p6') {
    const ids = new Set(visibleTheoryParts().map(({t})=>t.id));
    return theoryQuestions().filter(t => ids.has(t.id));
  }
  return [];
}

function activeItem() {
  const items = visibleQs();
  const key = state.paper === 'p2' ? 'qid' : state.paper === 'p6' ? 'p6id' : 'tid';
  if ((state.paper === 'p2' || state.paper === 'p4' || state.paper === 'p6') && items.length && !items.some(item => item.id === state[key])) {
    state[key] = items[0].id;
    save();
  }
  const item = items.find(x=>x.id===state[key]) || null;
  if ((state.paper === 'p4' || state.paper === 'p6') && item) {
    const matched = visibleTheoryParts().filter(({t})=>t.id===item.id).map(({p})=>p);
    if (matched.length && !matched.some(p=>p.label===structuredPart())) {
      setStructuredPart(matched[0].label);
      save();
    }
  }
  return [items, item];
}

function countChecked() { return bankQuestions().filter(q => q.discounted || state.responses[q.id]?.checked).length; }
function countCorrect() { return bankQuestions().filter(q => q.discounted || (state.responses[q.id]?.checked && state.responses[q.id].selected === q.correct)).length; }
function theoryCompleted() { return visibleTheoryParts().filter(({t,p})=>state.theoryAnswers[`${t.id}:${p.label}`]?.shown).length; }
function theoryPartCount() { return visibleTheoryParts().length; }

const paperYear = sourcePaper => {
  const label = String(sourcePaper || '').trim();
  const fullYear = label.match(/\/(20\d{2})$/);
  if (fullYear) return fullYear[1];
  const shortYear = label.match(/\/(\d{2})$/);
  if (shortYear) return `20${shortYear[1]}`;
  return 'Other';
};

const paperSort = sourcePaper => {
  const match = String(sourcePaper || '').match(/^0625\/(\d+)\/([^/]+)\/(\d{2})$/);
  if (!match) return [99, 99, 99];
  const seasonOrder = { 'F/M': 1, 'M/J': 2, 'O/N': 3 };
  return [seasonOrder[match[2]] || 99, Number(match[1]), Number(match[3])];
};

function groupedPastPaperOptions(select, items, allLabel, noun, getSet, getLabel, countItem = () => 1) {
  const allCount = items.reduce((sum, item) => sum + countItem(item), 0);
  const sets = new Map();
  for (const item of items) {
    const set = getSet(item);
    if (!sets.has(set)) sets.set(set, {set, label: getLabel(item), count: 0});
    sets.get(set).count += countItem(item);
  }

  const grouped = new Map();
  for (const entry of sets.values()) {
    const year = paperYear(entry.label);
    if (!grouped.has(year)) grouped.set(year, []);
    grouped.get(year).push(entry);
  }

  const orderedYears = [...grouped.keys()].sort((a, b) => b.localeCompare(a));
  let html = `<option value="all">${escapeHTML(allLabel)} (${allCount} ${noun}${allCount === 1 ? '' : 's'})</option>`;
  for (const year of orderedYears) {
    const entries = grouped.get(year).sort((a, b) => {
      const [aSeason, aComponent, aYear] = paperSort(a.label);
      const [bSeason, bComponent, bYear] = paperSort(b.label);
      return aSeason - bSeason || bComponent - aComponent || bYear - aYear || a.label.localeCompare(b.label);
    });
    html += `<optgroup label="${escapeHTML(year)}">`;
    for (const entry of entries) {
      html += `<option value="${escapeHTML(entry.set)}">${escapeHTML(entry.label)} (${entry.count} ${noun}${entry.count === 1 ? '' : 's'})</option>`;
    }
    html += '</optgroup>';
  }
  select.innerHTML = html;
}

function updateChapters() {
  const p4 = state.paper === 'p4' || state.paper === 'p6';
  const source = p4 ? theoryQuestions().flatMap(t => t.parts.map(p => chapterOfPart(t,p)))
    : state.paper === 'p2' ? bankQuestions().map(q=>q.chapter) : [];
  const noun = p4 ? 'subquestion' : 'question';
  const counts = new Map();
  for (const chapter of source) counts.set(chapter, (counts.get(chapter) || 0) + 1);
  const countLabel = n => `${n} ${noun}${n === 1 ? '' : 's'}`;
  const blockNames = [
    'Motion, Forces and Energy',
    'Thermal Physics',
    'Waves',
    'Electricity and Magnetism',
    'Nuclear Physics',
    'Space Physics'
  ];
  const chapterOptions = blockNames.map((block, blockIndex) => {
    const options = chapterCatalog
      .filter(chapter => chapter.block === block)
      .map(chapter => {
        const n = Number(chapter.id);
        return `<option value="${n}">${String(n).padStart(2,'0')} · ${escapeHTML(chapter.name)} (${countLabel(counts.get(n) || 0)})</option>`;
      }).join('');
    return options ? `<optgroup label="Block ${blockIndex + 1}: ${escapeHTML(block)}">${options}</optgroup>` : '';
  }).join('');
  $('topic-select').innerHTML = `<option value="all">All 25 chapters (${countLabel(source.length)})</option>` + chapterOptions;
  $('topic-select').value = state.chapter;
  groupedPastPaperOptions(
    $('bank-select'),
    questions,
    `All ${new Set(questions.map(q => q.set)).size} papers`,
    'question',
    q => q.set,
    q => q.sourcePaper
  );
  groupedPastPaperOptions(
    $('p4-bank-select'),
    theory,
    `All ${new Set(theory.map(q => q.set)).size} papers`,
    'subquestion',
    q => q.set,
    q => q.sourcePaper,
    q => q.parts?.length || 0
  );
  groupedPastPaperOptions(
    $('p6-bank-select'),
    paper6,
    `All ${new Set(paper6.map(q => q.set)).size} papers`,
    'subquestion',
    q => q.set,
    q => q.sourcePaper,
    q => q.parts?.length || 0
  );
  $('bank-select').value = ['all', ...new Set(questions.map(q => q.set))].includes(state.bank) ? state.bank : 'all';
  $('p4-bank-select').value = state.p4bank;
  $('p6-bank-select').value = state.p6bank;
  $('search-input').value = state.search;
}

function switchPaper(paper) {
  state.paper = paper;
  state.mode = 'all';
  state.chapter = 'all';
  state.search = '';
  seconds = timerTotalSeconds();
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  save();
  updateChapters();
  render();
}

function render() {
  $('search-input').value = state.search;
  const p2 = state.paper === 'p2';
  const p4 = state.paper === 'p4';
  const p6 = state.paper === 'p6';
  const isStructured = p4 || p6;
  const narrow = window.innerWidth <= 560;
  const paperLabels = narrow
    ? { p2: 'Paper 2 · MCQ', p4: 'Paper 4 · Theory', p6: 'Paper 6 · Practical' }
    : { p2: 'Paper 2 · Multiple Choice', p4: 'Paper 4 · Extended Theory', p6: 'Paper 6 · Alternative to Practical' };
  for (const option of $('paper-select').options) option.textContent = paperLabels[option.value];
  $('paper-select').value = state.paper;
  $('exam-banner').hidden = !p2;
  if (p2) {
    const paperTitles = {
      all: 'ALL 2020–2026 PAST PAPERS',
      mj26p23: 'MAY / JUNE 2026 · PAPER 23',
      mj26p22: 'MAY / JUNE 2026 · PAPER 22',
      mj26: 'MAY / JUNE 2026 · PAPER 21',
      fm26: 'FEBRUARY / MARCH 2026 · PAPER 22',
      mj25p21: 'MAY / JUNE 2025 · PAPER 21',
      mj25p23: 'MAY / JUNE 2025 · PAPER 23',
      mj25p22: 'MAY / JUNE 2025 · PAPER 22',
      fm25: 'FEBRUARY / MARCH 2025 · PAPER 22',
      m2422: 'FEBRUARY / MARCH 2024 · PAPER 22',
      s2421: 'MAY / JUNE 2024 · PAPER 21',
      s2422: 'MAY / JUNE 2024 · PAPER 22',
      s2423: 'MAY / JUNE 2024 · PAPER 23',
      w2421: 'OCTOBER / NOVEMBER 2024 · PAPER 21',
      w2422: 'OCTOBER / NOVEMBER 2024 · PAPER 22',
      w2423: 'OCTOBER / NOVEMBER 2024 · PAPER 23',
      w2521: 'OCTOBER / NOVEMBER 2025 · PAPER 21',
      w2522: 'OCTOBER / NOVEMBER 2025 · PAPER 22',
      w2523: 'OCTOBER / NOVEMBER 2025 · PAPER 23'
    };
    $('exam-banner-title').textContent = paperTitles[state.bank] || (state.bank === 'all' ? paperTitles.all : (questions.find(q => q.set === state.bank)?.sourcePaper || paperTitles.all));
    $('exam-banner').querySelector('span').textContent = `${bankQuestions().length} MCQs · 45 minutes per paper · original question figures`;
    $('exam-banner-score').textContent = `${countCorrect()} / ${bankQuestions().length}`;
  }
  $('p2-bank-wrap').hidden = !p2;
  $('theory-paper-label').hidden = !p4;
  $('p6-paper-label').hidden = !p6;
  $('p2-panel').hidden = !p2;
  $('p4-panel').hidden = !isStructured;
  $('p6-panel').hidden = true;
  $('bank-select-wrap').hidden = false;
  $('nav-unanswered').hidden = !p2;
  $('nav-review').hidden = !p2;
  $('nav-all').classList.toggle('selected', state.mode === 'all');
  $('nav-unanswered').classList.toggle('selected', state.mode === 'unanswered');
  $('nav-review').classList.toggle('selected', state.mode === 'wrong');
  $('timer-toggle').hidden = false;
  $('timer-display').hidden = !timerInterval;
  $('sound-toggle').textContent = `Sound: ${state.sound ? 'On' : 'Off'}`;
  $('sound-toggle').setAttribute('aria-pressed', String(state.sound));
  $('size-value').textContent = `${Math.round(state.size * 100)}%`;
  document.documentElement.style.setProperty('--quiz-scale', state.size);
  $('workspace').classList.remove('sidebar-hidden'); // Library opens as a floating overlay on every screen size.

  if (p2) {
    $('filter-count').textContent = `${visibleQs().length} questions`;
    $('completed-indicator').textContent = `${countChecked()}/${bankQuestions().length}`;
    $('completed-progress').style.width = `${100 * countChecked() / Math.max(bankQuestions().length, 1)}%`;
    renderNav(...activeItem());
    const [items, q] = activeItem();
    if (!q) return renderEmpty('No matching questions found.');
    renderMCQ(items, q);
  } else if (isStructured) {
    const structured = theoryQuestions();
    const maximumMarks = structured.reduce((sum,t)=>sum+t.total,0);
    $('theory-exam-banner').hidden = false;
    const chosenPaper = structuredBank() === 'all' ? (p6 ? 'ALL PAPER 6 PAST PAPERS' : 'ALL PAPER 4 PAST PAPERS') : structured[0]?.sourcePaper || (p6 ? 'Paper 6' : 'Paper 4');
    $('theory-exam-banner-title').textContent = chosenPaper + (p6 ? ' · ALTERNATIVE TO PRACTICAL' : ' · EXTENDED THEORY');
    $('theory-exam-banner-description').textContent = `${structured.length} structured questions · ${maximumMarks} marks · ${p6 ? '1 hour' : '1 h 15 min'} per paper`;
    $('theory-exam-score').textContent = `${structured.reduce((sum,t)=> sum + t.parts.reduce((n,p)=>n+(state.theoryAnswers[`${t.id}:${p.label}`]?.awarded||0),0),0)} / ${maximumMarks}`;
    $('filter-count').textContent = `${visibleQs().length} questions · ${theoryPartCount()} matching subquestions`;
    $('completed-indicator').textContent = `${theoryCompleted()}/${theoryPartCount()}`;
    $('completed-progress').style.width = `${100 * theoryCompleted() / Math.max(theoryPartCount(), 1)}%`;
    renderNav(...activeItem());
    const [items, t] = activeItem();
    if (!t) return renderEmpty('No matching exercises found.');
    renderTheory(items, t);
  } else {
    $('filter-count').textContent = 'Paper 6';
    $('completed-indicator').textContent = 'Soon';
    $('completed-progress').style.width = '0%';
    $('question-nav').innerHTML = '<p class="nav-empty">Paper 6 practical content will be added in the next version.</p>';
  }
  if (state.paper !== 'p4' && state.paper !== 'p6') $('theory-exam-banner').hidden = true;
  if (state.padOpen) setupPad();
  requestAnimationFrame(refreshPageInkCanvas);
}

function renderNav(items, current) {
  const nav = $('question-nav');
  nav.innerHTML = '';
  if (!items.length) {
    nav.innerHTML = '<p class="nav-empty">No matching items. Try reset.</p>';
    return;
  }
  items.forEach((item, i) => {
    const entry=document.createElement('div');
    entry.className='question-nav-item';
    const b = document.createElement('button');
    b.type = 'button';
    b.className='question-nav-question';
    const number = String(state.paper === 'p2'
      ? (state.bank === 'all' ? questionNumber.get(item.id) : item.originalNumber || i + 1)
      : (structuredBank() === 'all' ? (state.paper === 'p6' ? paper6Number.get(item.id) : theoryNumber.get(item.id)) : item.originalNumber || i + 1));
    const numberLabel=document.createElement('span');
    numberLabel.className='question-nav-number';
    numberLabel.textContent=number;
    b.appendChild(numberLabel);
    b.title = `${item.sourcePaper} · Question ${item.originalNumber || i + 1}`;
    if (item.id === current?.id) {
      b.classList.add('current');
      b.setAttribute('aria-current', 'step');
    }
    if (state.paper === 'p2') {
      const r = state.responses[item.id];
      if (item.discounted || r?.checked) {
        const correct=item.discounted||r.selected===item.correct;
        const status=document.createElement('span');
        status.className='question-nav-status';
        status.setAttribute('aria-hidden','true');
        status.textContent=correct?'✓':'×';
        b.classList.add(correct?'correct':'wrong');
        b.appendChild(status);
        b.title+=correct?' · Correct':' · Incorrect';
      }else if(state.skippedQuestions[item.id]){
        b.classList.add('skipped');
        b.title+=' · Skipped';
      }
    } else if (item.parts?.some(p => state.theoryAnswers[`${item.id}:${p.label}`]?.shown)) {
      b.classList.add('correct');
    }
    if (state.flaggedQuestions[item.id]) {
      const flag = document.createElement('span');
      flag.className = 'question-nav-flag';
      flag.setAttribute('aria-hidden', 'true');
      flag.textContent = '★';
      b.appendChild(flag);
      b.title += ' · Flagged';
    }
    b.addEventListener('click', () => {
      if (state.paper === 'p2') {
        if(state.qid!==item.id)markQuestionSkipped(state.qid);
        state.qid = item.id;
      }
      else { setStructuredId(item.id); setStructuredPart(visibleTheoryParts().find(({t})=>t.id===item.id)?.p.label ?? item.parts?.[0]?.label); }
      save();
      render();
      closeSidebarOverlay();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    entry.appendChild(b);
    nav.appendChild(entry);
  });
}

function syncQuestionFlag(buttonId,id){
  const button=$(buttonId);
  if(!button)return;
  const flagged=!!state.flaggedQuestions[id];
  button.hidden=false;
  button.textContent=flagged?'★':'☆';
  button.classList.toggle('flagged',flagged);
  button.setAttribute('aria-pressed',String(flagged));
  button.setAttribute('aria-label',`${flagged?'Unflag':'Flag'} question`);
  button.title=flagged?'Unflag question':'Flag question';
}

function toggleQuestionFlag(id){
  if(state.flaggedQuestions[id])delete state.flaggedQuestions[id];
  else state.flaggedQuestions[id]=true;
  save();render();
}

function markQuestionSkipped(id){
  if(!id)return;
  const item=qById(id);
  if(!item||item.discounted||state.responses[id]?.checked)return;
  state.skippedQuestions[id]=true;
}

function renderEmpty(msg) {
  if (state.paper === 'p2') {
    $('question-text').textContent = msg;
    $('question-flag').hidden=true;
    $('question-visual').hidden = true;
    $('answer-list').innerHTML = '';
    $('answer-feedback').hidden = true;
    $('check-answer').disabled = true;
  } else if (state.paper === 'p4' || state.paper === 'p6') {
    $('theory-title').textContent = msg;
    $('theory-flag').hidden=true;
    $('theory-context').textContent = 'Change your filters to see exercises.';
    $('theory-parts').innerHTML = '';
  }
}

function trimQuestionScanMargins(img) {
  if(!img.isConnected||!img.naturalWidth||!img.naturalHeight)return false;
  const figure=img.closest('.paper-scan');
  if(!figure||figure.classList.contains('paper-scan-cropped'))return false;
  const width=img.naturalWidth,height=img.naturalHeight;
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx)return false;
  ctx.drawImage(img,0,0);
  const pixels=ctx.getImageData(0,0,width,height).data;
  const rowThreshold=Math.max(3,Math.floor(width*.002));
  let left=width,top=height,right=-1,bottom=-1;
  for(let y=0;y<height;y++){
    let rowPixels=0,rowLeft=width,rowRight=-1;
    for(let x=0;x<width;x++){
      const i=(y*width+x)*4;
      if(pixels[i]<245||pixels[i+1]<245||pixels[i+2]<245){
        rowPixels++;rowLeft=Math.min(rowLeft,x);rowRight=x;
      }
    }
    if(rowPixels<rowThreshold)continue;
    left=Math.min(left,rowLeft);right=Math.max(right,rowRight);
    top=Math.min(top,y);bottom=y;
  }
  if(right<left||bottom<top)return false;
  const padding=Math.max(10,Math.round(Math.min(right-left+1,bottom-top+1)*.02));
  left=Math.max(0,left-padding);top=Math.max(0,top-padding);
  right=Math.min(width-1,right+padding);bottom=Math.min(height-1,bottom+padding);
  const cropWidth=right-left+1,cropHeight=bottom-top+1;
  if(cropWidth>=width*.92&&cropHeight>=height*.92)return false;
  return applyPaperScanCrop(figure,left,top,right,bottom,width,height);
}

function applyPaperScanCrop(figure,left,top,right,bottom,width,height) {
  const cropWidth=right-left+1,cropHeight=bottom-top+1;
  if(cropWidth>=width*.92&&cropHeight>=height*.92)return false;
  const position=(start,cropSize,fullSize)=>fullSize>cropSize
    ? `${Math.max(0,Math.min(100,start/(fullSize-cropSize)*100)).toFixed(2)}%`
    : '50%';
  figure.classList.add('paper-scan-cropped');
  figure.style.setProperty('--preview-aspect-ratio',(cropWidth/cropHeight).toFixed(4));
  figure.style.setProperty('--preview-position',`${position(left,cropWidth,width)} ${position(top,cropHeight,height)}`);
  return true;
}

function trimSubpartScreenshot(img) {
  if(!img.isConnected||!img.naturalWidth||!img.naturalHeight)return false;
  const figure=img.closest('.paper-scan');
  if(!figure||figure.classList.contains('paper-scan-cropped'))return false;
  const width=img.naturalWidth,height=img.naturalHeight;
  if(height<400)return false;
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx)return false;
  ctx.drawImage(img,0,0);
  const pixels=ctx.getImageData(0,0,width,height).data;
  const rowThreshold=Math.max(3,Math.floor(width*.002));
  const activeRows=[];
  for(let y=0;y<height;y++){
    let count=0,left=width,right=-1;
    for(let x=0;x<width;x++){
      const i=(y*width+x)*4;
      if(pixels[i]<245||pixels[i+1]<245||pixels[i+2]<245){
        count++;left=Math.min(left,x);right=x;
      }
    }
    if(count>=rowThreshold)activeRows.push({y,left,right});
  }
  const minimumGap=Math.max(64,Math.floor(height*.15));
  let largestGap=minimumGap-1,gapAfter=-1;
  for(let i=1;i<activeRows.length;i++){
    const gap=activeRows[i].y-activeRows[i-1].y-1;
    if(gap>largestGap){largestGap=gap;gapAfter=i-1;}
  }
  if(gapAfter<0)return false;
  const firstPartRows=activeRows.slice(0,gapAfter+1);
  let left=width,right=-1;
  for(const row of firstPartRows){
    left=Math.min(left,row.left);right=Math.max(right,row.right);
  }
  const top=firstPartRows[0].y;
  const bottom=firstPartRows[firstPartRows.length-1].y;
  const padding=Math.max(10,Math.round(Math.min(right-left+1,bottom-top+1)*.02));
  return applyPaperScanCrop(
    figure,
    Math.max(0,left-padding),
    Math.max(0,top-padding),
    Math.min(width-1,right+padding),
    Math.min(height-1,bottom+padding),
    width,
    height
  );
}

function renderMCQ(items, q) {
  const idx = items.indexOf(q);
  const r = state.responses[q.id] || {};
  $('question-position').textContent = state.bank === 'all' ? `Quiz Q${questionNumber.get(q.id)} of ${questions.length} · Paper Q${q.originalNumber}` : `Quiz Q${q.originalNumber || idx+1} of ${items.length}`;
  $('question-chapter').textContent = `Chapter ${q.chapter}`;
  $('question-skill').textContent = (q.skill || 'Concept').toUpperCase();
  $('question-progress-fill').style.width = `${100 * (idx + 1) / Math.max(items.length, 1)}%`;
  const heading = $('question-text');
  const paperCode = q.sourcePaper || q.set;
  const originalScanHeading = `${paperCode} · Question ${q.originalNumber} (original scan)`;
  if (q.question === originalScanHeading) {
    const sourceLink = createQuestionPaperLink(q, paperCode, 'question-paper-code-link');
    if (sourceLink) {
      heading.replaceChildren(sourceLink, document.createTextNode(q.question.slice(paperCode.length)));
    } else {
      heading.textContent = q.question;
    }
  } else {
    heading.textContent = q.question;
  }
  syncQuestionFlag('question-flag',q.id);

  let diagram = '';
  if (q.sourceImage) {
    const crop = q.sourcePreviewCrop;
    const aspectRatio = Number(crop?.aspectRatio);
    const position = ['top', 'center', 'bottom'].includes(crop?.position) ? crop.position : 'top';
    const hasPreviewCrop = Number.isFinite(aspectRatio) && aspectRatio >= 0.5 && aspectRatio <= 4;
    const previewCropStyle = hasPreviewCrop
      ? ` style="--preview-aspect-ratio:${aspectRatio};--preview-position:${position}"`
      : '';
    diagram = `<figure class="paper-scan image-annotatable${hasPreviewCrop ? ' paper-scan-cropped' : ''}"${previewCropStyle}><div class="paper-image-open" data-annotation-key="p2:${escapeHTML(q.id)}"><img src="${escapeHTML(q.sourceImage)}" alt="Question ${q.originalNumber}, original Cambridge examination wording, answer choices and diagrams, page ${q.sourcePage}"></div><figcaption class="paper-source-caption"></figcaption></figure>`;
  } else if (q.visual) {
    diagram = visualFor(q.visual);
  }
  $('question-visual').hidden = !diagram;
  $('question-visual').innerHTML = diagram;
  const sourceCaption = $('question-visual').querySelector('.paper-source-caption');
  if (sourceCaption) {
    if (q.question !== originalScanHeading) {
      const sourceLink = createQuestionPaperLink(q, paperCode, 'paper-source-link');
      if (sourceLink) sourceCaption.append(sourceLink);
      else sourceCaption.append(document.createTextNode(paperCode));
      sourceCaption.append(document.createTextNode(' · '));
    }
    sourceCaption.append(document.createTextNode(`page ${docPage(q)} · Question ${q.originalNumber}`));
  }
  const scanImage=$('question-visual').querySelector('.paper-scan:not(.paper-scan-cropped) img');
  if(scanImage){
    const trimPreview=()=>{
      if(trimQuestionScanMargins(scanImage))requestAnimationFrame(refreshPageInkCanvas);
    };
    if(scanImage.complete)trimPreview();
    else scanImage.addEventListener('load',trimPreview,{once:true});
  }
  requestAnimationFrame(refreshPageInkCanvas);


  const choices = $('answer-list');
  choices.innerHTML = '';
  choices.classList.toggle('paper-answers', !!q.sourceImage);
  q.options.forEach((text, i) => {
    const label = document.createElement('label');
    label.className = 'choice';
    if (r.selected === i) label.classList.add('selected');
    if (r.checked) {
      if (i === q.correct) label.classList.add('correct');
      else if (r.selected === i) label.classList.add('wrong');
    }
    label.innerHTML = `<input type="radio" name="mcq-answer" value="${i}" aria-label="Option ${answerLetters[i]}" ${r.selected === i ? 'checked' : ''} ${r.checked ? 'disabled' : ''}><span class="choice-letter">${answerLetters[i]}${q.sourceImage ? '.' : ''}</span>${q.sourceImage ? '' : `<span class="choice-text">${escapeHTML(text)}</span>`}${r.checked && i === q.correct ? '<span class="choice-icon" aria-label="Correct">✓</span>' : r.checked && i === r.selected ? '<span class="choice-icon" aria-label="Incorrect">×</span>' : ''}`;
    label.querySelector('input').addEventListener('change', () => {
      delete state.skippedQuestions[q.id];
      state.responses[q.id] = { selected: i, checked: false };
      save();
      renderMCQ(items, q);
      renderNav(visibleQs(),q);
    });
    choices.appendChild(label);
  });

  $('check-answer').hidden = !!r.checked;
  $('check-answer').disabled = r.checked || typeof r.selected !== 'number';
  $('next-question').disabled = idx === items.length - 1;
  $('previous-question').disabled = idx === 0;
  $('next-question').textContent = idx === items.length - 1 ? 'End of selection ✓' : 'Next question →';

  const feedback = $('answer-feedback');
  if (q.discounted) {
    // Cambridge withdrew this question. The published mark scheme awards the mark without selecting A–D.
    choices.innerHTML = '';
    $('check-answer').hidden = true;
    $('check-answer').disabled = true;
    feedback.hidden = false;
    feedback.className = 'feedback';
    feedback.innerHTML = '<div class="feedback-header">✓ Question withdrawn by Cambridge</div><p>The published mark scheme lists this question as <strong>Question Discounted</strong>. One mark is credited automatically; no answer selection is required.</p>';
    appendAnswerSourceLinks(feedback, q);
    return;
  }
  if (r.checked) {
    const correct = r.selected === q.correct;
    feedback.hidden = false;
    feedback.className = `feedback ${correct ? '' : 'incorrect'}`;
    feedback.innerHTML = `
      <div class="feedback-result ${correct ? 'is-correct' : 'is-incorrect'}" role="status">
        <span class="feedback-result-icon" aria-hidden="true">${correct ? '✓' : '×'}</span>
        <div><strong>${correct ? 'Correct!' : 'Incorrect'}</strong>
          <p>${correct
            ? `Your answer ${answerLetters[r.selected]} is correct. You earned 1 mark.`
            : `You chose ${answerLetters[r.selected]}. The correct answer is ${answerLetters[q.correct]}.`}</p>
        </div>
      </div>
      <p><strong>Correct choice: ${answerLetters[q.correct]}.</strong> ${q.sourceImage ? 'See the original answer option above.' : escapeHTML(q.options[q.correct] || '')}</p>
      <div class="explain-box">
        <strong>${q.batchImported ? 'Physics revision hint · bulk imported' : 'Step-by-step explanation'}</strong>
        <p>${escapeHTML(q.explanation || 'Use the key physics idea shown by the mark scheme and the topic principle.')}</p>
        ${explanationDiagramHTML(q)}
        <p class="explain-note">${correct ? 'Well done — review the explanation to lock in the idea.' : 'Review the reasoning, then try the next question.'}</p>
      </div>`;
    appendAnswerSourceLinks(feedback, q);
  } else {
    feedback.hidden = true;
    feedback.innerHTML = '';
  }
}

// Original, offline teaching illustrations are available for Paper 2 All Papers Q1–Q250.
// The mapping is by stable question ID; switching collection or applying topic filters
// never changes the illustration belonging to a question. No remote images are used.
function explanationDiagramHTML(q) {
  const diagram = explanationDiagramBank[q.id];
  if (!diagram) return '';
  return `<div class="explanation-media">
    <figure class="explain-diagram" aria-label="Illustrative explanation for question ${diagram.number}">
      <div class="explain-card-head">Illustrative diagram · Paper 2 Q${diagram.number}</div>
      ${diagram.svg}
      <figcaption>Original teaching schematic for this question · not to scale</figcaption>
    </figure>
  </div>`;
}

function changePosition(delta) {
  if (!delta) return;
  if (state.paper === 'p4' || state.paper === 'p6') {
    const matched = visibleTheoryParts();
    const pos = matched.findIndex(({t,p}) => t.id===structuredId() && p.label===structuredPart());
    const target = matched[pos+delta];
    if (!target) return;
    setStructuredId(target.t.id);
    setStructuredPart(target.p.label);
  } else {
    const [items, item] = activeItem();
    const next=items[items.indexOf(item)+delta];
    if (!next) return;
    if(state.paper==='p2'&&item.id!==next.id)markQuestionSkipped(item.id);
    state.qid=next.id;
  }
  save();render();
  window.scrollTo({top:0,behavior:'smooth'});
}

function playSound(correct) {
  if (!state.sound) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(correct ? 620 : 300, ctx.currentTime);
    if (correct) osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.13);
    gain.gain.setValueAtTime(0.035, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.23);
    osc.onended = () => ctx.close();
  } catch (e) {}
}

function renderTheory(items, t) {
  const matched = visibleTheoryParts();
  const groupParts=matched.filter(({t:parent})=>parent.id===t.id).map(({p})=>p);
  if (!groupParts.length) return renderEmpty('No matching Paper 4 subquestions.');
  let partIdx = groupParts.findIndex(p=>p.label===structuredPart());
  if (partIdx<0) {partIdx=0;setStructuredPart(groupParts[0].label);save();}
  const part=groupParts[partIdx];
  const key=`${t.id}:${part.label}`;
  const saved=state.theoryAnswers[key] || {text:'',shown:false,awarded:0};
  const isNumber=part.method==='number' && Number.isFinite(part.target);
  const answerMode=saved.answerMode==='text'?'text':'lines';
  const answerLineCount=Math.max(0,Math.floor(Number(part.marks)||0))*2;
  const label=`Q${t.originalNumber}${part.label.replace(/\s/g,'')}`;
  const countOfParts=groupParts.length;
  const matchIndex=matched.findIndex(({t:parent,p})=>parent.id===t.id && p.label===part.label);
  const isLast=matchIndex===matched.length-1;
  const isFirst=matchIndex===0;
  $('theory-position').textContent=structuredBank()==='all' ? `${state.paper === 'p6' ? 'Paper 6' : 'Paper 4'} · ${matchIndex+1} of ${matched.length} · ${label}` : `Subquestion ${matchIndex+1} of ${matched.length} · ${label}`;
  $('theory-chapter').textContent=`Chapter ${chapterOfPart(t,part)}`;
  $('theory-marks').textContent=`${part.marks} mark${part.marks===1?'':'s'}`;
  $('theory-title').textContent=label;
  syncQuestionFlag('theory-flag',t.id);
  $('theory-context').hidden = true;
  $('theory-progress-fill').style.width = `${100 * (matchIndex+1) / Math.max(matched.length,1)}%`;
  const subNav = $('theory-part-nav');
  subNav.innerHTML = '';
  groupParts.forEach((p,i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = p.label || 'Plan';
    b.title = `Question ${t.originalNumber}, part ${p.label}`;
    b.className = 'part-nav-pill'+(i===partIdx?' active':'')+(state.theoryAnswers[`${t.id}:${p.label}`]?.shown?' checked':'');
    b.setAttribute('aria-current',i===partIdx?'step':'false');
    b.addEventListener('click',()=>{setStructuredPart(p.label);save();render();});
    subNav.appendChild(b);
  });
  // Exactly one question-part crop; original combined question figures are not shown.
  $('theory-question-visual').hidden = true;
  $('theory-question-visual').innerHTML = '';
  $('theory-mark-scheme-figures').hidden = true;
  $('theory-mark-scheme-figures').innerHTML = '';
  const target = $('theory-parts');
  target.innerHTML = '';
  const node = document.createElement('section');
  node.className = 'theory-part theory-subpart-flow';
  const imgSrc = part.questionScreenshot;
  const rawPrompt = String(part.prompt || '');
  const helpfulPrompt = rawPrompt.startsWith('Answer part ') ? 'Read the screenshot and answer this subquestion. Show working and units where needed.' : rawPrompt;
  const answerInput = answerMode==='lines'
    ? `<div class="answer-writing-sheet" role="img" aria-label="Answer sheet with ${answerLineCount} writing lines">${'<span aria-hidden="true"></span>'.repeat(answerLineCount)}</div>
       <p class="answer-sheet-hint">Open the floating pencil to write on these lines with the active annotation tool.</p>`
    : isNumber
      ? `<input type="text" inputmode="decimal" id="theory-current-answer" aria-label="Answer to ${escapeHTML(label)}" placeholder="Enter your answer${part.units ? ' ('+escapeHTML(part.units)+')' : ''}" value="${escapeHTML(saved.text)}">`
      : `<textarea id="theory-current-answer" aria-label="Answer to ${escapeHTML(label)}" placeholder="Write your answer here. Include working, equations and units where relevant…">${escapeHTML(saved.text)}</textarea>`;
  const answerModeToggle = `<button type="button" class="answer-mode-toggle" aria-pressed="${answerMode==='text'}">${answerMode==='text'?'Use lined answer sheet':'Switch to text box'}</button>`;
  const answerModeControl = `<div class="answer-mode-area answer-mode-area-${answerMode}">${answerInput}</div>`;
  const score = saved.awarded || 0;
  const screenshot = imgSrc ? `
    <div class="part-flow-heading">1. Question screenshot · ${escapeHTML(label)}</div>
    <figure class="paper-scan image-annotatable subpart-original">
      <div class="paper-image-open" data-annotation-key="${state.paper}:${escapeHTML(t.id)}:${escapeHTML(part.label)}:qp">
        <img src="${escapeHTML(imgSrc)}" alt="Only the original Cambridge question ${escapeHTML(label)} and any relevant shared setup" loading="eager">
      </div>
      <figcaption class="paper-source-caption"></figcaption>
      
    </figure>` : `<div class="part-flow-heading">1. Question ${escapeHTML(label)}</div><p>${escapeHTML(rawPrompt)}</p>`;
  node.innerHTML = `${screenshot}
    <div class="part-answer-section">
      <div class="part-flow-heading answer-heading"><span class="answer-heading-label">2. Your answer <span class="marks">[${part.marks}]</span></span>${answerModeToggle}</div>
      <p class="subpart-instruction">${escapeHTML(helpfulPrompt)}</p>
      ${answerModeControl}
      <div class="theory-part-actions"><button type="button" class="part-check" aria-expanded="${saved.shown}">${saved.shown ? 'Hide answer feedback' : 'Check answer'}</button><small>Saved automatically on this device</small></div>
    </div>
    <div class="subpart-feedback" id="subpart-feedback" aria-live="polite" ${saved.shown?'':'hidden'}>
      <div class="part-flow-heading">3. Answer feedback · ${escapeHTML(label)}</div>
      <div class="theory-answer"><strong>Marking guidance (${part.marks} marks)</strong><p>${escapeHTML(part.answer)}</p></div>
      <div class="subpart-ms-slot"></div>
      <div class="subpart-mark-row"></div>
    </div>`;
  target.appendChild(node);
  const subpartImage=node.querySelector('.subpart-original img');
  if(state.paper==='p6'&&subpartImage){
    const trim=()=>{
      if(trimSubpartScreenshot(subpartImage))requestAnimationFrame(refreshPageInkCanvas);
    };
    if(subpartImage.complete)trim();
    else subpartImage.addEventListener('load',trim,{once:true});
  }
  const theorySourceCaption = node.querySelector('.paper-source-caption');
  if (theorySourceCaption) {
    const sourceLink = createQuestionPaperLink(t, t.sourcePaper || t.set, 'paper-source-link');
    if (sourceLink) theorySourceCaption.append(sourceLink);
    theorySourceCaption.append(document.createTextNode(` · page ${docPage(t)} · ${label} · Use the floating pencil to annotate this page`));
  }
  appendAnswerSourceLinks(node.querySelector('.subpart-feedback'), t);
  const answerField=node.querySelector('#theory-current-answer');
  if(answerField)answerField.addEventListener('input',e=>{
    const current = state.theoryAnswers[key] || {};
    state.theoryAnswers[key] = { ...current, text:e.target.value, shown:Boolean(current.shown), awarded:current.awarded||0 };
    save();
  });
  node.querySelector('.answer-mode-toggle').addEventListener('click',()=>{
    const current=state.theoryAnswers[key]||{};
    state.theoryAnswers[key]={...current,answerMode:answerMode==='lines'?'text':'lines'};
    save();render();
  });
  node.querySelector('.part-check').addEventListener('click',()=>{
    const current = state.theoryAnswers[key] || {text:'',awarded:0};
    const willShow = !current.shown;
    state.theoryAnswers[key] = {...current,shown:willShow,awarded:willShow&&isNumber?(checkNumber(current.text,part.target)?part.marks:0):current.awarded||0};
    save();render();
  });
  if (saved.shown) {
    const shot = node.querySelector('.subpart-ms-slot');
    if (part.markSchemeScreenshot) {
      const markSrc = part.markSchemeScreenshot;
      shot.innerHTML = `<div class="part-ms-head">Official MS screenshot · ${escapeHTML(label)} only</div>
        <figure class="paper-scan image-annotatable subpart-mark-image">
          <div class="paper-image-open" data-annotation-key="${state.paper}:${escapeHTML(t.id)}:${escapeHTML(part.label)}:ms"><img src="${escapeHTML(markSrc)}" loading="lazy" alt="Official Cambridge mark scheme for ${escapeHTML(label)}; no other subquestions"></div>
          <figcaption>Published mark scheme · ${escapeHTML(label)} · Use the floating pencil to annotate this page</figcaption>
          
        </figure>`;

    } else {
      shot.innerHTML = `<p class="subpart-ms-unavailable">Official MS screenshot is not bundled for this subquestion. Use the original mark-scheme PDF link below.</p>`;
    }
    const markNode = node.querySelector('.subpart-mark-row');
    if (isNumber) {
      const numberCorrect=checkNumber(saved.text,part.target);
      const numMarks=numberCorrect?part.marks:0;
      markNode.classList.add('number-answer-result',numberCorrect?'is-correct':'is-incorrect');
      markNode.setAttribute('role','status');
      markNode.innerHTML = `<strong>${numberCorrect?'Correct!':'Incorrect'}</strong><span>${numberCorrect
        ? `Your answer matches within tolerance — ${numMarks} / ${part.marks} marks. Confirm the required units.`
        : `The expected value is ${escapeHTML(part.target)}${part.units?' '+escapeHTML(part.units):''} — ${numMarks} / ${part.marks} marks.`}</span>`;
    } else {
      markNode.innerHTML = `<strong>Compare &amp; self-mark</strong><span>Compare your response with the guidance above, then choose marks earned (${score} / ${part.marks} so far).</span> `;
      for(let n=0;n<=part.marks;n++) {
        const b=document.createElement('button');
        b.type='button';b.textContent=String(n);b.className='mark-choice'+(score===n?' picked':'');
        b.addEventListener('click',()=>{const curr=state.theoryAnswers[key]||{text:'',shown:true};state.theoryAnswers[key]={...curr,shown:true,awarded:n};save();render();});
        markNode.appendChild(b);
      }
    }
  }
  $('theory-next').disabled = isLast;
  $('theory-prev').disabled = isFirst;
  $('theory-next').textContent = isLast ? 'End of selection ✓' : 'Next subquestion →';
  $('theory-prev').textContent = '← Previous subquestion';
  const awarded = t.parts.reduce((n,p)=>n+(state.theoryAnswers[`${t.id}:${p.label}`]?.awarded||0),0);
  $('theory-total').textContent = t.needsMarkReview ? `Question ${t.originalNumber} · provisional self-mark: ${awarded}/${t.total}; part-mark allocation needs teacher review. ${t.parts.filter(p=>state.theoryAnswers[`${t.id}:${p.label}`]?.shown).length}/${t.parts.length} parts checked.` : `Question ${t.originalNumber} score: ${awarded}/${t.total} marks · ${t.parts.filter(p=>state.theoryAnswers[`${t.id}:${p.label}`]?.shown).length}/${t.parts.length} parts checked. Written answers are self-marked.`;
}

function checkNumber(text, target) {
  if (!String(text).trim()) return false;
  const cleaned = String(text).trim().replace(/[\s,]/g, '').replace(/×10\^([+-]?\d+)/i, 'e$1');
  const val = Number(cleaned);
  return Number.isFinite(val) && Math.abs(val - target) <= Math.max(0.005, Math.abs(target) * 0.005);
}

const exactSourcePages = window.PHYSICS_SOURCE_PAGES || {};
const pdfBlobCache = new Map();
function docPage(item) {
  if (state.paper === 'p2') return Number(item.sourcePage) || 1;
  if (state.paper === 'p6') return Number(item.parts.find(p=>p.label===structuredPart())?.sourcePage) || Number(exactSourcePages[item.set]?.[String(item.originalNumber)]?.qp) || 1;
  return Number(exactSourcePages[item.set]?.[String(item.originalNumber)]?.qp) || 1;
}
function markSchemePage(item) {
  const page = Number(exactSourcePages[item.set]?.[String(item.originalNumber)]?.ms);
  return Number.isInteger(page) && page > 0 ? page : null;
}
function openPdfAtPage(source, page, filename) {
  if (!source) return;
  if (window.PHYSICS_COMPACT_PDF_MODE && source.startsWith('assets/')) {
    toast('Original PDF is in the editable ZIP. Question images work offline here.');
    return;
  }
  // The editable build opens a normal PDF URL with #page=N.
  // The self-contained HTML embeds PDFs as data: URIs, so create a Blob URL at click time.
  let url = source;
  if (source.startsWith('data:application/pdf;base64,')) {
    const cacheKey = filename;
    if (!pdfBlobCache.has(cacheKey)) {
      const binary = atob(source.slice('data:application/pdf;base64,'.length));
      const bytes = new Uint8Array(binary.length);
      for (let i=0; i<binary.length; i++) bytes[i] = binary.charCodeAt(i);
      pdfBlobCache.set(cacheKey, URL.createObjectURL(new Blob([bytes], {type:'application/pdf'})));
    }
    url = pdfBlobCache.get(cacheKey);
  } else if (!/^https?:/i.test(source)) {
    url = new URL(source, document.baseURI).href;
  }
  const pageFragment = Number.isInteger(Number(page)) && Number(page)>0 ? '#page='+Number(page) : '';
  const tab = window.open(url.replace(/#.*$/, '') + pageFragment, '_blank');
  if (tab) { try { tab.opener = null; } catch(e) {} }
  else toast('Allow pop-ups to open the PDF at its linked page.');
}
function createSourceDocumentLink(item, type, label, className) {
  const source = sources[item?.set];
  const sourceUrl = source?.[type];
  if (!sourceUrl) return null;
  const page = type === 'qp' ? docPage(item) : markSchemePage(item);
  const link=document.createElement('a');
  link.className=className;
  link.textContent=label;
  link.title=`Open ${type === 'qp' ? 'question paper' : 'mark scheme'} for ${item.sourcePaper || item.set}, question ${item.originalNumber}${page ? `, page ${page}` : ''}`;
  if(sourceUrl.startsWith('data:')||(window.PHYSICS_COMPACT_PDF_MODE&&sourceUrl.startsWith('assets/'))){
    link.href='#';
    link.addEventListener('click',event=>{
      event.preventDefault();
      openPdfAtPage(sourceUrl,page,source[`${type}Filename`]);
    });
  }else{
    link.href=`${sourceUrl.replace(/#.*$/,'')}${page ? `#page=${page}` : ''}`;
    link.target='_blank';
    link.rel='noopener noreferrer';
  }
  return link;
}

function createQuestionPaperLink(item, label, className) {
  return createSourceDocumentLink(item, 'qp', label, className);
}

function createMarkSchemeLink(item, label, className) {
  return createSourceDocumentLink(item, 'ms', label, className);
}

function appendAnswerSourceLinks(container, item) {
  if (!container) return;
  const questionPage = docPage(item);
  const schemePage = markSchemePage(item);
  const links = [
    createQuestionPaperLink(item, `Open original question · page ${questionPage}`, 'feedback-question-link'),
    createMarkSchemeLink(item, `Open original mark scheme${schemePage ? ` · page ${schemePage}` : ''}`, 'feedback-mark-scheme-link')
  ].filter(Boolean);
  if (!links.length) return;
  const wrapper = document.createElement('p');
  wrapper.className = 'feedback-source-link';
  links.forEach((link, index) => {
    if (index) wrapper.append(document.createTextNode(' · '));
    wrapper.append(link);
  });
  container.append(wrapper);
}

// Whole-page annotations overlay the existing content without catching pointer events.
// Drawing starts only outside interactive controls. Once drawing begins, pointer capture
// keeps a stroke from clicking any buttons it passes across.
const pageInkRuntime = {active:false, settingsOpen:false, pointerId:null, stroke:null, ready:false, redo:new Map(), isDraggingDock:false, renderFrame:null, renderedPoints:0};
const pageInkKey = () => state.paper === 'p2' ? `p2:${state.qid}` : state.paper === 'p4' ? `p4:${state.tid}:${state.p4part || ''}` : `p6:${state.p6id}:${state.p6part || ''}`;
const pageInkList = () => state.pageInk[pageInkKey()] || [];
const pageInkUI = () => state.pageInkUI;
const newPageInkStrokeId = () => `ink-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const pageInkPageSize = () => ({width:Math.max(window.innerWidth,document.documentElement.scrollWidth,document.body.scrollWidth),height:Math.max(window.innerHeight,document.documentElement.scrollHeight,document.body.scrollHeight)});
function pageInkPosition(e,pageWidth=pageInkPageSize().width) {
  return [Math.max(0,Math.min(1,(e.clientX+window.scrollX)/pageWidth)),Math.max(0,e.clientY+window.scrollY)];
}
function drawPageInkStroke(ctx,c,stroke,from=0){
  const dpr=Math.min(window.devicePixelRatio||1,1.6),points=stroke.pts;
  if(!points?.length||from>=points.length)return;
  const pageWidth=Number(stroke.pageWidth)||c.width/dpr;
  ctx.save();
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.globalCompositeOperation=stroke.tool==='eraser'?'destination-out':'source-over';
  ctx.globalAlpha=stroke.tool==='highlighter'?0.32:1;
  ctx.strokeStyle=stroke.color||'#df442d';
  ctx.lineWidth=(stroke.size||3)*dpr*(stroke.tool==='highlighter'?5:stroke.tool==='eraser'?9:1);
  ctx.beginPath();
  const start=from===0?0:from-1,first=points[start];
  ctx.moveTo(first[0]*pageWidth*dpr,first[1]*dpr);
  for(let i=from===0?1:from;i<points.length;i++)ctx.lineTo(points[i][0]*pageWidth*dpr,points[i][1]*dpr);
  if(from===0&&points.length===1)ctx.lineTo(first[0]*pageWidth*dpr+0.15,first[1]*dpr+0.15);
  ctx.stroke();ctx.restore();
}
function visiblePageInkStrokes(){
  const visible=[];
  for(const stroke of pageInkList()){
    if(stroke.tool==='object-eraser'){
      const erasedIds=new Set(stroke.erasedIds||[]);
      for(let i=visible.length-1;i>=0;i--)if(erasedIds.has(visible[i].id))visible.splice(i,1);
      continue;
    }
    if(!Number(stroke.pageWidth))stroke.pageWidth=pageInkPageSize().width;
    if(!stroke.id)stroke.id=newPageInkStrokeId();
    visible.push(stroke);
  }
  return visible;
}
function objectEraseAt(point,action){
  const pageWidth=Number(action.pageWidth)||pageInkPageSize().width;
  const erasedIds=new Set(action.erasedIds);
  let changed=false;
  const distanceToSegment=(a,b,strokeWidth=pageWidth)=>{
    const ax=a[0]*strokeWidth,ay=a[1],bx=b[0]*strokeWidth,by=b[1];
    const px=point[0]*pageWidth,py=point[1];
    const dx=bx-ax,dy=by-ay,lengthSquared=dx*dx+dy*dy;
    const t=lengthSquared?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/lengthSquared)):0;
    return Math.hypot(px-(ax+t*dx),py-(ay+t*dy));
  };
  for(const stroke of visiblePageInkStrokes()){
    if(stroke.tool==='eraser'||stroke.tool==='object-eraser'||erasedIds.has(stroke.id))continue;
    const points=stroke.pts||[];
    const radius=Math.max(10,(Number(action.size)||3)*3+(Number(stroke.size)||3)/2);
    const strokeWidth=Number(stroke.pageWidth)||pageWidth;
    const touched=points.length===1
      ? distanceToSegment(points[0],points[0],strokeWidth)<=radius
      : points.some((pointOnStroke,index)=>index>0&&distanceToSegment(points[index-1],pointOnStroke,strokeWidth)<=radius);
    if(touched){action.erasedIds.push(stroke.id);erasedIds.add(stroke.id);changed=true;}
  }
  if(changed)refreshPageInkCanvas();
}
function refreshPageInkCanvas(){
  const c=$('page-ink-canvas'); if(!c) return;
  const {width,height}=pageInkPageSize();
  const dpr=Math.min(window.devicePixelRatio||1,1.6);
  const pixelWidth=Math.round(width*dpr),pixelHeight=Math.round(height*dpr);
  c.style.width=width+'px';c.style.height=height+'px';
  if(c.width!==pixelWidth)c.width=pixelWidth;
  if(c.height!==pixelHeight)c.height=pixelHeight;
  const ctx=c.getContext('2d');if(!ctx)return;
  ctx.clearRect(0,0,c.width,c.height);
  for(const stroke of visiblePageInkStrokes())drawPageInkStroke(ctx,c,stroke);
  pageInkRuntime.renderedPoints=pageInkRuntime.stroke?.pts.length||0;
}
function renderPageInkStroke(){
  pageInkRuntime.renderFrame=null;
  const stroke=pageInkRuntime.stroke,from=pageInkRuntime.renderedPoints;
  if(!stroke||from>=stroke.pts.length)return;
  if(stroke.tool==='object-eraser'){refreshPageInkCanvas();return;}
  const c=$('page-ink-canvas'),ctx=c?.getContext('2d');if(!c||!ctx)return;
  drawPageInkStroke(ctx,c,stroke,from);
  pageInkRuntime.renderedPoints=stroke.pts.length;
}
function schedulePageInkStrokeRender(){
  if(pageInkRuntime.renderFrame===null)pageInkRuntime.renderFrame=requestAnimationFrame(renderPageInkStroke);
}
function flushPageInkStrokeRender(){
  if(pageInkRuntime.renderFrame!==null)cancelAnimationFrame(pageInkRuntime.renderFrame);
  renderPageInkStroke();
}
function pageInkViewport(){return {width:Math.min(window.innerWidth,window.visualViewport?.width||window.innerWidth),height:Math.min(window.innerHeight,window.visualViewport?.height||window.innerHeight)};}
function clampDock(x,y){
  const margin=8,{width,height}=pageInkViewport();
  return {x:Math.max(margin,Math.min(x,width-58-margin)),y:Math.max(margin,Math.min(y,height-58-margin))};
}
function placeInkDock() {
  const dock=$('page-annotation-dock');if(!dock)return;
  let pos=pageInkUI().position;
  const view=pageInkViewport();
  if(!pos)pos={x:view.width-84,y:Math.min(view.height-88,Math.max(100,view.height*0.64))};
  pos=clampDock(pos.x,pos.y);
  dock.style.left=pos.x+'px';dock.style.top=pos.y+'px';
  const dockWidth=dock.offsetWidth||54,dockHeight=dock.offsetHeight||54;
  const leftDistance=pos.x,rightDistance=view.width-pos.x-dockWidth;
  const topDistance=pos.y,bottomDistance=view.height-pos.y-dockHeight;
  const horizontal=Math.min(topDistance,bottomDistance)<=Math.min(leftDistance,rightDistance);
  const leftSide=pos.x<view.width/2,upperSide=pos.y<view.height/2;
  dock.classList.toggle('dock-left',leftSide);
  dock.classList.toggle('dock-upper',horizontal&&upperSide);
  dock.classList.toggle('dock-lower',horizontal&&!upperSide);
  dock.classList.toggle('dock-horizontal',horizontal);
  dock.classList.toggle('dock-vertical',!horizontal);
  const tools=$('page-annotation-tools');
  if(tools&&!tools.hidden){
    const row=tools.firstElementChild;
    const rowRect=row.getBoundingClientRect();
    const toolbarWidth=rowRect.width,toolbarHeight=rowRect.height;
    let toolbarX,toolbarY;
    if(horizontal){
      toolbarX=Math.max(8,Math.min(pos.x+dockWidth/2-toolbarWidth/2,view.width-toolbarWidth-8));
      toolbarY=upperSide?pos.y+dockHeight+8:pos.y-toolbarHeight-8;
      toolbarY=Math.max(8,Math.min(toolbarY,view.height-toolbarHeight-8));
      tools.style.left=(toolbarX-pos.x)+'px';tools.style.right='auto';
      tools.style.top=(toolbarY-pos.y)+'px';tools.style.bottom='auto';
    }else{
      toolbarX=leftSide?pos.x+dockWidth+8:pos.x-toolbarWidth-8;
      toolbarX=Math.max(8,Math.min(toolbarX,view.width-toolbarWidth-8));
      toolbarY=Math.max(8,Math.min(pos.y+dockHeight/2-toolbarHeight/2,view.height-toolbarHeight-8));
      tools.style.left=(toolbarX-pos.x)+'px';tools.style.right='auto';
      tools.style.top=(toolbarY-pos.y)+'px';tools.style.bottom='auto';
    }
    tools.style.transform='none';
    const settings=$('page-ink-settings');
    if(!settings.hidden){
      const edge=8,gap=8,toolbarRect=row.getBoundingClientRect();
      settings.style.right='auto';settings.style.bottom='auto';settings.style.transform='none';
      if(horizontal){
        const aboveSpace=Math.max(0,toolbarRect.top-edge-gap);
        const belowSpace=Math.max(0,view.height-toolbarRect.bottom-edge-gap);
        const placeAbove=aboveSpace>=belowSpace;
        settings.style.width='';
        settings.style.maxWidth=`calc(100vw - ${edge*2}px)`;
        settings.style.maxHeight=`${placeAbove?aboveSpace:belowSpace}px`;
        const settingsRect=settings.getBoundingClientRect();
        const settingsX=Math.max(edge,Math.min(pos.x+dockWidth/2-settingsRect.width/2,view.width-settingsRect.width-edge));
        const settingsY=placeAbove?toolbarRect.top-gap-settingsRect.height:toolbarRect.bottom+gap;
        settings.style.left=settingsX+'px';settings.style.top=settingsY+'px';
      }else{
        const leftSpace=Math.max(0,toolbarRect.left-edge-gap);
        const rightSpace=Math.max(0,view.width-toolbarRect.right-edge-gap);
        const placeRight=rightSpace>=leftSpace;
        const availableWidth=placeRight?rightSpace:leftSpace;
        settings.style.width='';
        settings.style.maxWidth=`${availableWidth}px`;
        settings.style.maxHeight=`${Math.max(0,view.height-edge*2)}px`;
        const settingsRect=settings.getBoundingClientRect();
        const settingsX=placeRight?toolbarRect.right+gap:toolbarRect.left-gap-settingsRect.width;
        const settingsY=Math.max(edge,Math.min(toolbarRect.top+toolbarRect.height/2-settingsRect.height/2,view.height-settingsRect.height-edge));
        settings.style.left=settingsX+'px';settings.style.top=settingsY+'px';
      }
    }
  }
}
function syncInkUI(){
  const dock=$('page-annotation-dock');if(!dock)return;
  dock.classList.toggle('expanded',pageInkRuntime.active);
  $('page-annotation-fab').setAttribute('aria-expanded',String(pageInkRuntime.active));
  $('page-annotation-tools').hidden=!pageInkRuntime.active;
  $('page-ink-settings').hidden=!pageInkRuntime.active||!pageInkRuntime.settingsOpen;
  const tool=pageInkUI().tool;
  document.body.classList.toggle('page-ink-armed',pageInkRuntime.active&&tool!=='hand');
  document.body.classList.toggle('page-ink-panning',pageInkRuntime.active&&tool==='hand');
  document.body.classList.toggle('page-ink-pen',pageInkRuntime.active&&tool==='pen');
  document.body.classList.toggle('page-ink-highlighter',pageInkRuntime.active&&tool==='highlighter');
  document.body.classList.toggle('page-ink-eraser',pageInkRuntime.active&&tool==='eraser');
  for(const b of document.querySelectorAll('#page-annotation-dock [data-ink-tool]')){
    const on=b.dataset.inkTool===tool;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));
  }
  for(const b of document.querySelectorAll('#page-annotation-dock [data-ink-color]')){
    const on=b.dataset.inkColor===pageInkUI().color;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));
  }
  for(const b of document.querySelectorAll('#page-annotation-dock [data-ink-size]')){
    b.classList.toggle('selected',Number(b.dataset.inkSize)===pageInkUI().size);
  }
  for(const b of document.querySelectorAll('#page-annotation-dock [data-eraser-mode]')){
    const on=b.dataset.eraserMode===(pageInkUI().eraserMode||'pixel');
    b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));
  }
  const settingsButton=document.querySelector('#page-annotation-tools [data-ink-action="settings"]');
  settingsButton.setAttribute('aria-expanded',String(pageInkRuntime.settingsOpen));
  settingsButton.classList.toggle('selected',pageInkRuntime.settingsOpen);
  $('page-annotation-tools').style.setProperty('--page-ink-color',pageInkUI().color);
  document.querySelector('.page-ink-current-color').style.background=pageInkUI().color;
  placeInkDock();
}
function undoPageInk(){
  const key=pageInkKey(),items=state.pageInk[key]||[];
  if(!items.length)return;
  const redo=pageInkRuntime.redo.get(key)||[];redo.push(items.pop());pageInkRuntime.redo.set(key,redo);
  save();refreshPageInkCanvas();
}
function redoPageInk(){
  const key=pageInkKey(),redo=pageInkRuntime.redo.get(key)||[];
  if(!redo.length)return;
  (state.pageInk[key]||=[]).push(redo.pop());
  save();refreshPageInkCanvas();
}
function clearPageInk(){
  if(!pageInkList().length)return;
  if(!confirm('Clear all drawings on this question page?'))return;
  state.pageInk[pageInkKey()]=[];pageInkRuntime.redo.delete(pageInkKey());
  save();refreshPageInkCanvas();
}
function isPageInteractiveTarget(target){
  const node=target?.nodeType===1?target:target?.parentElement;
  if(!node)return false;
  if(node.closest('#page-annotation-dock,#sidebar,#sidebar-backdrop,#mobile-library,.modal'))return true;
  return !!node.closest('button,a,input,textarea,select,label,summary,[role="button"],[contenteditable="true"],.question-nav,.image-zoom-tools');
}
function setupPageAnnotations(){
  if(pageInkRuntime.ready)return;pageInkRuntime.ready=true;
  const fab=$('page-annotation-fab'),dock=$('page-annotation-dock');
  const toolbar=$('page-annotation-tools').firstElementChild;
  let drag=null,wasDrag=false,toolbarDrag=null,wasToolbarDrag=false,previousHeldCursor='';
  fab.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    e.preventDefault(); e.stopPropagation();
    fab.setPointerCapture(e.pointerId);
    drag={pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,pos:{x:dock.getBoundingClientRect().left,y:dock.getBoundingClientRect().top}};
    wasDrag=false;
  });
  fab.addEventListener('pointermove',e=>{
    if(!drag||drag.pointerId!==e.pointerId)return;
    const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;
    if(Math.hypot(dx,dy)>5)wasDrag=true;
    if(!wasDrag)return;
    e.preventDefault();e.stopPropagation();
    const pos=clampDock(drag.pos.x+dx,drag.pos.y+dy);
    dock.style.left=pos.x+'px';dock.style.top=pos.y+'px';
    dock.classList.toggle('dock-left',pos.x<pageInkViewport().width/2);

  });
  fab.addEventListener('pointerup',e=>{
    if(!drag||drag.pointerId!==e.pointerId)return;
    e.preventDefault();e.stopPropagation();
    try{fab.releasePointerCapture(e.pointerId);}catch(_){}
    drag=null;
    if(wasDrag){
      state.pageInkUI.position={x:dock.getBoundingClientRect().left,y:dock.getBoundingClientRect().top};save();placeInkDock();
      // Ignore the synthetic click generated after dragging.
      fab.dataset.ignoreNextClick='1';
    }else{
      pageInkRuntime.active=!pageInkRuntime.active;syncInkUI();
    }
  });
  fab.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();delete fab.dataset.ignoreNextClick;});
  toolbar.addEventListener('pointerdown',e=>{
    if(e.target.closest('button')||(e.pointerType==='mouse'&&e.button!==0)||(e.pointerType==='touch'&&!e.isPrimary))return;
    e.preventDefault();e.stopPropagation();
    toolbar.setPointerCapture(e.pointerId);
    const pos=dock.getBoundingClientRect();
    toolbarDrag={pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,x:pos.left,y:pos.top};
    wasToolbarDrag=false;
  });
  toolbar.addEventListener('pointermove',e=>{
    if(!toolbarDrag||toolbarDrag.pointerId!==e.pointerId)return;
    const dx=e.clientX-toolbarDrag.startX,dy=e.clientY-toolbarDrag.startY;
    if(Math.hypot(dx,dy)<=5)return;
    wasToolbarDrag=true;
    e.preventDefault();e.stopPropagation();
    const pos=clampDock(toolbarDrag.x+dx,toolbarDrag.y+dy);
    dock.style.left=pos.x+'px';dock.style.top=pos.y+'px';
    placeInkDock();
  });
  const finishToolbarDrag=e=>{
    if(!toolbarDrag||toolbarDrag.pointerId!==e.pointerId)return;
    e.preventDefault();e.stopPropagation();
    try{toolbar.releasePointerCapture(e.pointerId);}catch(_){}
    toolbarDrag=null;
    if(wasToolbarDrag){
      state.pageInkUI.position={x:dock.getBoundingClientRect().left,y:dock.getBoundingClientRect().top};
      save();placeInkDock();
    }
  };
  toolbar.addEventListener('pointerup',finishToolbarDrag);
  toolbar.addEventListener('pointercancel',finishToolbarDrag);
  for(const button of document.querySelectorAll('#page-annotation-tools button,#page-ink-settings button')){
    button.addEventListener('click',e=>{
      const b=e.currentTarget,tool=b.dataset.inkTool,color=b.dataset.inkColor,action=b.dataset.inkAction;
      if(tool){pageInkUI().tool=tool;if(tool==='eraser')pageInkRuntime.settingsOpen=true;save();syncInkUI();return;}
      if(color){pageInkUI().color=color;pageInkUI().tool='pen';save();syncInkUI();return;}
      if(b.dataset.inkSize){pageInkUI().size=Number(b.dataset.inkSize);save();syncInkUI();return;}
      if(b.dataset.eraserMode){pageInkUI().eraserMode=b.dataset.eraserMode;pageInkUI().tool='eraser';pageInkRuntime.settingsOpen=false;save();syncInkUI();return;}
      if(action==='settings'){pageInkRuntime.settingsOpen=!pageInkRuntime.settingsOpen;syncInkUI();return;}
      if(action==='smaller'||action==='larger')pageInkUI().size=Math.max(1,Math.min(10,pageInkUI().size+(action==='larger'?1:-1)));
      else if(action==='undo')undoPageInk();
      else if(action==='redo')redoPageInk();
      else if(action==='clear')clearPageInk();
      else if(action==='close'){pageInkRuntime.active=false;pageInkRuntime.settingsOpen=false;}
      save();syncInkUI();
    });
  }
  // Global capture keeps the native click behaviour of interactive controls.
  document.addEventListener('pointerdown',e=>{
    if(!pageInkRuntime.active || pageInkUI().tool==='hand' || pageInkRuntime.pointerId!==null || isPageInteractiveTarget(e.target))return;
    if(e.pointerType==='mouse'&&e.button!==0)return;
    if(e.pointerType==='touch'&&!e.isPrimary)return;
    e.preventDefault();e.stopPropagation();
    pageInkRuntime.pointerId=e.pointerId;
    previousHeldCursor=document.documentElement.style.cursor;
    document.documentElement.style.cursor=getComputedStyle(document.querySelector('.study-card')).cursor;
    pageInkRuntime.blockClick=true;
    const objectEraser=pageInkUI().tool==='eraser'&&pageInkUI().eraserMode==='object';
    const pageWidth=pageInkPageSize().width;
    const stroke={id:newPageInkStrokeId(),tool:objectEraser?'object-eraser':pageInkUI().tool,color:pageInkUI().color,size:pageInkUI().size,pageWidth,pts:[pageInkPosition(e,pageWidth)]};
    if(objectEraser)stroke.erasedIds=[];
    pageInkRuntime.stroke=stroke;
    pageInkRuntime.renderedPoints=0;
    const key=pageInkKey();(state.pageInk[key]||=[]).push(stroke);pageInkRuntime.redo.delete(key);
    try{document.documentElement.setPointerCapture(e.pointerId);}catch(_){}
    if(objectEraser){refreshPageInkCanvas();objectEraseAt(stroke.pts[0],stroke);}
    else schedulePageInkStrokeRender();
  },true);
  document.addEventListener('pointermove',e=>{
    if(pageInkRuntime.pointerId!==e.pointerId || !pageInkRuntime.stroke)return;
    e.preventDefault();e.stopPropagation();
    const stroke=pageInkRuntime.stroke;
    const point=pageInkPosition(e,stroke.pageWidth),prev=stroke.pts.at(-1);
    if(Math.hypot(point[0]-prev[0],(point[1]-prev[1])/pageInkPageSize().width)<.001)return;
    stroke.pts.push(point);
    if(stroke.tool==='object-eraser')objectEraseAt(point,stroke);
    else schedulePageInkStrokeRender();
  },true);
  function finishPageStroke(e){
    if(pageInkRuntime.pointerId!==e.pointerId)return;
    e.preventDefault();e.stopPropagation();
    try{document.documentElement.releasePointerCapture(e.pointerId);}catch(_){}
    flushPageInkStrokeRender();
    pageInkRuntime.pointerId=null;pageInkRuntime.stroke=null;
    document.documentElement.style.cursor=previousHeldCursor;
    save();
    // Prevent a release over an interactive control from synthesizing a click.
    setTimeout(()=>{pageInkRuntime.blockClick=false;},80);
  }
  document.addEventListener('pointerup',finishPageStroke,true);
  document.addEventListener('pointercancel',finishPageStroke,true);
  document.addEventListener('click',e=>{
    if(!pageInkRuntime.blockClick)return;
    if(!e.target.closest('#page-annotation-dock')){e.preventDefault();e.stopImmediatePropagation();pageInkRuntime.blockClick=false;}
  },true);
  window.addEventListener('resize',()=>{placeInkDock();refreshPageInkCanvas();});
  window.addEventListener('load',refreshPageInkCanvas);
  if(window.ResizeObserver){
    const observer=new ResizeObserver(()=>requestAnimationFrame(refreshPageInkCanvas));
    observer.observe(document.querySelector('.app-shell'));
  }
  syncInkUI();refreshPageInkCanvas();
}

function openFormulas() { $('equation-modal').hidden = false; document.body.classList.add('equation-modal-open'); document.body.style.overflow = 'hidden'; $('formula-close').focus(); }
function closeFormulas() { $('equation-modal').hidden = true; document.body.classList.remove('equation-modal-open'); document.body.style.overflow = ''; }

const formulas = [
  ['Chapter 1 — Making measurements', [
    ['Density', 'ρ = \\frac{m}{V}'], ['Mass', 'm = ρV'], ['Volume', 'V = \\frac{m}{ρ}'],
    ['Volume of a cuboid', 'V = length × width × height'],
    ['Volume by displacement', 'Vobject = Vfinal − Vinitial'],
    ['Average measurement', 'mean = \\frac{sum of measurements}{number of measurements}'],
    ['Period of oscillation', 'T = \\frac{total time}{number of oscillations}']
  ]],
  ['Chapter 2 — Describing motion', [
    ['Speed', 'v = \\frac{s}{t}'], ['Distance', 's = vt'], ['Time', 't = \\frac{s}{v}'],
    ['Average speed', '\\frac{total distance}{total time}'],
    ['Acceleration', 'a = \\frac{v − u}{t}'], ['Final velocity', 'v = u + at'],
    ['Speed from graph', 'gradient of a distance–time graph'],
    ['Acceleration from graph', 'gradient of a speed–time graph'],
    ['Distance from graph', 'area under a speed–time graph']
  ]],
  ['Chapter 3 — Forces and motion', [
    ['Weight', 'W = mg'], ['Gravitational field strength', 'g = \\frac{W}{m}'],
    ['Resultant force (S)', 'F = ma'], ['Momentum (S)', 'p = mv'],
    ['Change in momentum (S)', 'Δp = m(v − u)'],
    ['Impulse (S)', 'J = FΔt = Δp'],
    ['Rate of change of momentum (S)', 'F = \\frac{Δp}{Δt}'],
    ['Conservation of momentum (S)', 'm₁u₁ + m₂u₂ = m₁v₁ + m₂v₂'],
    ['Perpendicular vector resultant (S)', 'R = √(A² + B²)'],
    ['Gravitational field strength on Earth', 'g ≈ 9.8 N kg⁻¹ (use 10 N kg⁻¹ if instructed)']
  ]],
  ['Chapter 4 — Turning effects', [
    ['Moment of force', 'M = Fd (d is perpendicular distance from pivot)'],
    ['Principle of moments', 'F₁d₁ = F₂d₂'],
    ['Rotational equilibrium', 'ΣMclockwise = ΣManticlockwise'],
    ['Translational equilibrium', 'ΣF = 0']
  ]],
  ['Chapter 5 — Forces and matter', [
    ['Extension', 'x = l − l₀'],
    ['Hooke’s law (S)', 'F = kx'], ['Spring constant (S)', 'k = \\frac{F}{x}'],
    ['Pressure', 'p = \\frac{F}{A}'], ['Force', 'F = pA'],
    ['Pressure difference in a liquid (S)', 'Δp = ρgΔh']
  ]],
  ['Chapter 6 — Energy stores and transfers', [
    ['Kinetic energy (S)', 'Eₖ = ½mv²'],
    ['Gravitational potential energy (S)', 'ΔEₚ = mgΔh (Eₚ = mgh)'],
    ['Conservation of energy', 'Einput = Euseful + Ewasted'],
    ['Efficiency (fraction)', 'η = \\frac{Euseful}{Einput}'],
    ['Percentage energy efficiency', 'η = \\frac{Euseful}{Einput} × 100%'],
    ['Percentage power efficiency', 'η = \\frac{Puseful}{Pinput} × 100%']
  ]],
  ['Chapter 7 — Energy resources', [
    ['Numerical formulas', 'No new major formulas; efficiency equations are in Chapter 6.']
  ]],
  ['Chapter 8 — Work and power', [
    ['Work done and energy transferred', 'W = Fd = ΔE (d is along the force)'],
    ['Power', 'P = \\frac{W}{t} = \\frac{ΔE}{t}'],
    ['Energy transferred', 'E = Pt'],
    ['Watt', '1 W = 1 J s⁻¹']
  ]],
  ['Chapter 9 — The kinetic particle model of matter', [
    ['Celsius to kelvin', 'T(K) = θ(°C) + 273'],
    ['Kelvin to Celsius', 'θ(°C) = T(K) − 273'],
    ['Boyle’s law (S)', 'pV = constant (fixed mass, constant temperature)'],
    ['Pressure–volume relationship (S)', 'p₁V₁ = p₂V₂']
  ]],
  ['Chapter 10 — Thermal properties of matter', [
    ['Specific heat capacity (S)', 'c = \\frac{ΔE}{mΔθ}'],
    ['Thermal energy transferred (S)', 'ΔE = mcΔθ'],
    ['Temperature change', 'Δθ = θ₂ − θ₁']
  ]],
  ['Chapter 11 — Thermal energy transfers', [
    ['Numerical formulas', 'No new major numerical formulas.']
  ]],
  ['Chapter 12 — Sound', [
    ['Speed of sound', 'v = \\frac{d}{t}'],
    ['Distance to a reflector from an echo', 'd = \\frac{vt}{2}'],
    ['Speed using frequency', 'v = fλ'], ['Frequency', 'f = \\frac{1}{T}'],
    ['Speed of sound in air', 'approximately 330–340 m s⁻¹'],
    ['Human hearing range', 'approximately 20 Hz to 20 000 Hz'],
    ['Ultrasound', 'frequency above 20 000 Hz']
  ]],
  ['Chapter 13 — Light', [
    ['Law of reflection', 'angle of incidence = angle of reflection'],
    ['Refractive index (S)', 'n = \\frac{sin i}{sin r}'],
    ['Refractive index using speed', 'n = \\frac{c}{v}'],
    ['Critical angle (S)', 'n = \\frac{1}{sin c}'],
    ['Critical angle (S)', 'c = sin⁻¹(\\frac{1}{n})'],
    ['Magnification', '\\frac{image height}{object height}']
  ]],
  ['Chapter 14 — Properties of waves', [
    ['Wave speed', 'v = fλ'], ['Frequency', 'f = \\frac{v}{λ}'],
    ['Wavelength', 'λ = \\frac{v}{f}'], ['Frequency using period', 'f = \\frac{1}{T}'],
    ['Period', 'T = \\frac{1}{f}'], ['Frequency using number of waves', 'f = \\frac{number of waves}{time}']
  ]],
  ['Chapter 15 — The electromagnetic spectrum', [
    ['Electromagnetic wave speed', 'c = fλ'],
    ['Frequency', 'f = \\frac{c}{λ}'], ['Wavelength', 'λ = \\frac{c}{f}'],
    ['Distance travelled', 'd = ct'], ['Speed in a vacuum', 'c = 3.0 × 10⁸ m s⁻¹']
  ]],
  ['Chapter 16 — Magnetism', [
    ['Numerical formulas', 'No new major numerical formulas.']
  ]],
  ['Chapter 17 — Static electricity', [
    ['Numerical formulas', 'No new major numerical formulas.']
  ]],
  ['Chapter 18 — Electrical quantities', [
    ['Electric current', 'I = \\frac{Q}{t}'], ['Electric charge', 'Q = It'],
    ['Potential difference', 'V = \\frac{W}{Q}'],
    ['Electromotive force', 'ε = \\frac{E}{Q}'],
    ['Resistance and Ohm’s law', 'R = \\frac{V}{I}; V = IR; I = \\frac{V}{R}'],
    ['Electrical power', 'P = IV = I²R = \\frac{V²}{R}'],
    ['Electrical energy', 'E = IVt = Pt = QV'],
    ['Electricity cost', 'energy used (kWh) × cost per kWh'],
    ['Electrical energy consumption', 'energy (kWh) = power (kW) × time (h)'],
    ['Resistance of a wire', 'R ∝ length; R ∝ \\frac{1}{area} (same material and temperature)'],
    ['Current symbol and unit', 'I; ampere (A)'],
    ['Potential difference symbol and unit', 'V; volt (V)'],
    ['Resistance symbol and unit', 'R; ohm (Ω)'],
    ['Charge symbol and unit', 'Q; coulomb (C)'],
    ['Power symbol and unit', 'P; watt (W)'],
    ['Energy symbol and unit', 'E; joule (J)'],
    ['Time symbol and unit', 't; second (s)'],
    ['Kilowatt-hour conversion', '1 kWh = 3.6 × 10⁶ J']
  ]],
  ['Chapter 19 — Electrical circuits', [
    ['Series resistance', 'Rₜ = R₁ + R₂ + R₃ + …'],
    ['Series current', 'Iₜ = I₁ = I₂ = I₃'],
    ['Series potential difference', 'Vₜ = V₁ + V₂ + V₃'],
    ['Parallel resistance', '\\frac{1}{Rₜ} = \\frac{1}{R₁} + \\frac{1}{R₂} + \\frac{1}{R₃} + …'],
    ['Parallel current', 'Iₜ = I₁ + I₂ + I₃'],
    ['Parallel potential difference', 'Vₜ = V₁ = V₂ = V₃'],
    ['Two resistors in parallel', 'Rₜ = \\frac{R₁R₂}{R₁ + R₂}'],
    ['N identical resistors in parallel', 'Rₜ = \\frac{R}{N}'],
    ['Potential divider (S)', '\\frac{R₁}{R₂} = \\frac{V₁}{V₂}'],
    ['Potential divider output (S)', 'Vout = Vin × \\frac{R₂}{R₁ + R₂} (output across R₂)']
  ]],
  ['Chapter 20 — Electromagnetic forces', [
    ['Numerical formulas', 'No new major numerical formulas.']
  ]],
  ['Chapter 21 — Electromagnetic induction', [
    ['Transformer equation', '\\frac{Vₚ}{Vₛ} = \\frac{Nₚ}{Nₛ}'],
    ['Ideal transformer power (S)', 'VₚIₚ = VₛIₛ'],
    ['Current ratio (S)', '\\frac{Iₚ}{Iₛ} = \\frac{Nₛ}{Nₚ}'],
    ['Power loss in cables (S)', 'P = I²R'],
    ['Transformer efficiency', 'η = \\frac{VₛIₛ}{VₚIₚ} × 100%']
  ]],
  ['Chapter 22 — The nuclear atom', [
    ['Nucleon number', 'A = Z + N'],
    ['Neutron number', 'N = A − Z'],
    ['Proton number', 'Z = A − N'],
    ['Electrons in a neutral atom', 'number of electrons = number of protons = Z'],
    ['Nuclide notation', 'write A above and Z below, before the element symbol']
  ]],
  ['Chapter 23 — Radioactivity', [
    ['Corrected count rate', 'measured count rate − background count rate'],
    ['Activity', 'A = \\frac{number of decays}{time} (1 Bq = 1 decay per second)'],
    ['Number of half-lives', 'n = \\frac{elapsed time}{half-life}'],
    ['Remaining nuclei', 'N = N₀(½)ⁿ'],
    ['Remaining activity', 'A = A₀(½)ⁿ'],
    ['Half-life', 'T½ = \\frac{elapsed time}{number of half-lives}'],
    ['Alpha decay', 'X(A, Z) → Y(A − 4, Z − 2) + ⁴₂He'],
    ['Beta-minus decay', 'X(A, Z) → Y(A, Z + 1) + ⁰₋₁e'],
    ['Gamma decay', 'X*(A, Z) → X(A, Z) + γ']
  ]],
  ['Chapter 24 — Earth and the Solar System', [
    ['Circumference of a circular orbit', 'C = 2πr'],
    ['Average orbital speed', 'v = \\frac{distance}{time} = \\frac{2πr}{T}'],
    ['Orbital period', 'T = \\frac{2πr}{v}'],
    ['Orbital radius', 'r = \\frac{vT}{2π}'],
    ['Light travel time', 't = \\frac{d}{c}']
  ]],
  ['Chapter 25 — Stars and the Universe', [
    ['Distance travelled by light', 'd = ct'],
    ['Hubble’s constant (S)', 'H₀ = \\frac{v}{d}'],
    ['Recession speed (S)', 'v = H₀d'],
    ['Distance of a galaxy (S)', 'd = \\frac{v}{H₀}'],
    ['Estimated age of the Universe (S)', 't ≈ \\frac{1}{H₀}'],
    ['Light-year', '1 ly ≈ 9.46 × 10¹⁵ m'],
    ['Hubble constant', 'H₀ ≈ 2.2 × 10⁻¹⁸ s⁻¹']
  ]],
  ['Useful unit conversions', [
    ['Length', '1 km = 1000 m; 1 cm = 0.01 m; 1 mm = 10⁻³ m'],
    ['Small lengths', '1 μm = 10⁻⁶ m; 1 nm = 10⁻⁹ m'],
    ['Area and volume', '1 cm² = 10⁻⁴ m²; 1 cm³ = 10⁻⁶ m³; 1 L = 10⁻³ m³'],
    ['Mass and density', '1 g = 10⁻³ kg; 1 g cm⁻³ = 1000 kg m⁻³'],
    ['Time and speed', '1 h = 3600 s; 1 m s⁻¹ = 3.6 km h⁻¹'],
    ['Energy', '1 kJ = 1000 J; 1 MJ = 10⁶ J'],
    ['Power', '1 kW = 1000 W; 1 MW = 10⁶ W'],
    ['Pressure', '1 Pa = 1 N m⁻²'],
    ['Current', '1 mA = 10⁻³ A'],
    ['Frequency', '1 kHz = 10³ Hz; 1 MHz = 10⁶ Hz; 1 GHz = 10⁹ Hz']
  ]]
];
const formulaFractionPattern=/\\frac\{([^{}]+)\}\{([^{}]+)\}/g;
function formatFormula(eq){
  let html='',lastIndex=0;
  for(const match of eq.matchAll(formulaFractionPattern)){
    html+=escapeHTML(eq.slice(lastIndex,match.index));
    const numerator=escapeHTML(match[1]),denominator=escapeHTML(match[2]);
    html+=`<span class="formula-fraction" role="math" aria-label="${numerator} over ${denominator}"><span>${numerator}</span><span>${denominator}</span></span>`;
    lastIndex=match.index+match[0].length;
  }
  return html+escapeHTML(eq.slice(lastIndex));
}
function fillFormulas() {
  $('formula-groups').innerHTML = formulas.map(([title, eqs]) => {
    const diagram=formulaDiagramFor(title);
    return `<section class="formula-group"><h3>${escapeHTML(title)}</h3>${eqs.map(([name, eq]) => `<p><span>${escapeHTML(name)}</span><strong>${formatFormula(eq)}</strong></p>`).join('')}${diagram?`<div class="formula-diagrams">${diagram}</div>`:''}</section>`;
  }).join('');
}

const svgBase = (inner, caption) => `<figure><svg viewBox="0 0 640 250" role="img" aria-label="${escapeHTML(caption)}" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="640" height="250" rx="12" fill="#f7fbfc"/>${inner}</svg><figcaption>${escapeHTML(caption)} · Schematic only.</figcaption></figure>`;
const svgText = (x, y, t, size = 18, fill = '#274255') => `<text x="${x}" y="${y}" font-family="Arial, Helvetica, sans-serif" font-size="${size}" fill="${fill}">${escapeHTML(t)}</text>`;
function visualFor(key) {
  const axis = '<path d="M80 205 H560" stroke="#557083" stroke-width="3"/><path d="M80 205 V34" stroke="#557083" stroke-width="3"/><path d="M76 42 L82 28 88 42 M555 196 L568 202 555 208" fill="none" stroke="#35556c" stroke-width="2"/>';
  if (key === 'distance-graph') return svgBase(axis + '<path d="M82 201 L410 54 L552 54" fill="none" stroke="#0b85a6" stroke-width="5" stroke-linecap="round"/>' + svgText(15, 23, 'Distance (m)') + svgText(490, 226, 'Time (s)') + svgText(240, 100, 'gradient = speed') + svgText(425, 44, 'stationary'), 'Distance–time graph showing motion followed by a stop');
  if (key === 'speed-graph') return svgBase(axis + '<path d="M82 202 L210 82 L402 82 L520 200" fill="none" stroke="#0b85a6" stroke-width="5"/><path d="M82 202 L210 82 L402 82 L520 200 Z" fill="#7cd2db" fill-opacity=".21"/>' + svgText(18, 22, 'Speed (m/s)') + svgText(490, 226, 'Time (s)') + svgText(213, 155, 'Area = distance'), 'Speed–time graph; shaded area represents distance travelled');
  if (key === 'wave') return svgBase('<path d="M46 131 H598" stroke="#9cb2c2" stroke-dasharray="5 5"/><path d="M46 130 C82 130 85 54 121 54 S164 208 209 208 S255 54 298 54 S343 208 387 208 S430 54 475 54 S520 208 570 208" fill="none" stroke="#098cac" stroke-width="5"/><path d="M121 32 H298 M121 27 V38 M298 27 V38" stroke="#c48f35" stroke-width="3"/>' + svgText(168, 23, 'wavelength λ') + svgText(130, 123, 'amplitude'), 'Transverse wave with wavelength and amplitude');
  if (key === 'reflection') return svgBase('<rect x="70" y="198" width="500" height="15" fill="#b9d0d9"/><path d="M70 198 H570" stroke="#315873" stroke-width="4"/><path d="M319 21 V198" stroke="#7a98a7" stroke-width="2" stroke-dasharray="7 5"/><path d="M145 42 L319 198 L495 42" stroke="#0b85a6" stroke-width="4" fill="none"/><path d="M306 183 L319 198 L324 177" stroke="#0b85a6" stroke-width="3" fill="none"/>' + svgText(328, 39, 'Normal') + svgText(207, 102, '35°') + svgText(404, 101, '35°') + svgText(290, 236, 'Plane mirror'), 'Angles are measured between each ray and the normal');
  if (key === 'circuit') return svgBase('<path d="M160 54 H490 V195 H160 V54" fill="none" stroke="#315873" stroke-width="4"/><path d="M286 51 v-13 m0 33 V51 M308 43 V60" stroke="#315873" stroke-width="4"/><circle cx="160" cy="121" r="24" fill="#f7fbfc" stroke="#315873" stroke-width="4"/><circle cx="375" cy="195" r="24" fill="#f7fbfc" stroke="#315873" stroke-width="4"/>' + svgText(153, 128, 'A', 24) + svgText(368, 202, 'X', 23) + svgText(311, 27, 'Cell') + svgText(405, 224, 'Lamp') + svgText(69, 123, 'Ammeter'), 'Ammeter A in series with a cell and lamp X');
  if (key === 'half-life') return svgBase(axis + '<path d="M82 50 C144 119 194 159 273 182 S425 201 548 201" stroke="#0c86a2" stroke-width="5" fill="none"/><path d="M82 120 H564 M82 161 H564" stroke="#b9cbd6" stroke-dasharray="6 6"/><circle cx="160" cy="120" r="5" fill="#eb9c45"/><circle cx="242" cy="161" r="5" fill="#eb9c45"/>' + svgText(10, 22, 'Activity') + svgText(493, 225, 'Time') + svgText(175, 115, 'half-life') + svgText(260, 155, 'half-life'), 'Decay curve: after each half-life, activity halves');
  if (key === 'gas-law') return svgBase('<rect x="120" y="60" width="180" height="110" rx="12" fill="#eef6f8" stroke="#446271" stroke-width="3"/><circle cx="160" cy="92" r="10" fill="#0b85a6"/><circle cx="210" cy="146" r="12" fill="#0b85a6"/><circle cx="250" cy="105" r="9" fill="#0b85a6"/><path d="M300 115 H430" stroke="#a9802b" stroke-width="4"/><path d="M430 90 V140" stroke="#a9802b" stroke-width="12" stroke-linecap="round"/>' + svgText(145, 45, 'Gas particles') + svgText(335, 108, 'Piston') + svgText(330, 145, '↑ T at constant pressure'), 'Particle model of a gas with a free-moving piston');
  if (key === 'magnetic-field') return svgBase('<rect x="140" y="95" width="80" height="70" rx="10" fill="#df6b52"/><rect x="220" y="95" width="80" height="70" rx="10" fill="#4b78d1"/><path d="M110 90 C100 55 340 55 330 90" fill="none" stroke="#6c8294" stroke-width="3"/><path d="M108 170 C100 205 340 205 332 170" fill="none" stroke="#6c8294" stroke-width="3"/><path d="M112 112 C145 72 296 72 328 112" fill="none" stroke="#6c8294" stroke-width="3"/><path d="M112 148 C145 188 296 188 328 148" fill="none" stroke="#6c8294" stroke-width="3"/>' + svgText(170, 137, 'N', 28, '#fff') + svgText(248, 137, 'S', 28, '#fff') + svgText(350, 116, 'field lines'), 'Magnetic field lines from N to S');
  if (key === 'orbit') return svgBase('<circle cx="320" cy="125" r="34" fill="#f6b63c"/><ellipse cx="320" cy="125" rx="185" ry="70" fill="none" stroke="#8fa8b7" stroke-width="3"/><circle cx="484" cy="124" r="13" fill="#4d89d6"/>' + svgText(305, 131, 'Sun', 20) + svgText(466, 154, 'planet') + svgText(160, 57, 'Orbital path'), 'Simplified orbit around the Sun');
  return svgBase(axis + '<path d="M82 201 L410 54 L552 54" fill="none" stroke="#0b85a6" stroke-width="5" stroke-linecap="round"/>' + svgText(15, 23, 'Physics concept') + svgText(490, 226, 'Progress'), 'Generic concept sketch');
}

function formulaDiagramFor(title){
  if(title==='Chapter 2 — Describing motion')return visualFor('distance-graph')+visualFor('speed-graph');
  if(title==='Chapter 3 — Forces and motion'){
    const vectors='<path d="M170 190 H455 M170 190 V50" stroke="#66808d" stroke-width="3"/><path d="M170 190 H420 M410 183 L422 190 410 197" stroke="#1683a0" stroke-width="5"/><path d="M420 190 V72 M413 82 420 70 427 82" stroke="#d08a28" stroke-width="5"/><path d="M170 190 L420 72 M405 76 422 70 417 87" stroke="#3074ba" stroke-width="5"/>'+svgText(290,216,'A')+svgText(433,142,'B')+svgText(300,112,'R');
    return svgBase(vectors,'Perpendicular vectors A and B combine to give resultant R');
  }
  if(title==='Chapter 4 — Turning effects'){
    const lever='<path d="M80 120 H560" stroke="#315873" stroke-width="9" stroke-linecap="round"/><path d="M320 125 L270 205 H370 Z" fill="#d9e8e8" stroke="#315873" stroke-width="3"/><path d="M160 35 V105 M152 93 160 108 168 93 M480 35 V105 M472 93 480 108 488 93" stroke="#d06b45" stroke-width="4"/><path d="M160 155 V175 M320 155 V175 M480 155 V175 M160 166 H320 M320 166 H480" stroke="#a9802b" stroke-width="2"/>'+svgText(145,27,'F₁')+svgText(465,27,'F₂')+svgText(225,158,'d₁')+svgText(385,158,'d₂')+svgText(298,224,'pivot');
    return svgBase(lever,'Lever showing force distances measured from a pivot');
  }
  if(title==='Chapter 5 — Forces and matter'){
    const pressure='<rect x="215" y="67" width="210" height="90" rx="8" fill="#dcecef" stroke="#315873" stroke-width="3"/><path d="M270 25 V58 M262 46 270 61 278 46 M320 25 V58 M312 46 320 61 328 46 M370 25 V58 M362 46 370 61 378 46" stroke="#d06b45" stroke-width="4"/><path d="M165 174 H475 M190 182 V199 M450 182 V199" stroke="#315873" stroke-width="3"/>'+svgText(300,121,'F')+svgText(298,224,'contact area A')+svgText(285,43,'force on surface');
    return svgBase(pressure,'Pressure is force distributed over a contact area');
  }
  if(title==='Chapter 6 — Energy stores and transfers'){
    const energy='<rect x="35" y="85" width="170" height="75" rx="12" fill="#e6f0e2" stroke="#71947b" stroke-width="3"/><rect x="395" y="42" width="195" height="65" rx="12" fill="#e2eff7" stroke="#4d82a6" stroke-width="3"/><rect x="395" y="142" width="195" height="65" rx="12" fill="#f8ebdf" stroke="#c28c54" stroke-width="3"/><path d="M205 122 H350 M338 113 352 122 338 131 M350 122 V74 H385 M350 122 V174 H385 M374 65 388 74 374 83 M374 165 388 174 374 183" fill="none" stroke="#536f79" stroke-width="4"/>'+svgText(60,119,'Input energy')+svgText(427,80,'Useful output')+svgText(435,181,'Wasted energy');
    return svgBase(energy,'Input energy is transferred into useful and wasted outputs');
  }
  if(title==='Chapter 9 — The kinetic particle model of matter'){
    const graph='<path d="M95 205 H555 M95 205 V35" stroke="#557083" stroke-width="3"/><path d="M89 44 95 30 101 44 M548 199 562 205 548 211" stroke="#35556c" stroke-width="2" fill="none"/><path d="M125 54 C180 78 214 121 275 151 S414 189 520 198" fill="none" stroke="#0b85a6" stroke-width="5"/>'+svgText(52,25,'Pressure p')+svgText(501,231,'Volume V')+svgText(300,86,'pV = constant');
    return svgBase(graph,'Boyle’s law: pressure decreases as volume increases at constant temperature');
  }
  if(title==='Chapter 13 — Light')return visualFor('reflection');
  if(title==='Chapter 14 — Properties of waves')return visualFor('wave');
  if(title==='Chapter 19 — Electrical circuits'){
    const circuits='<path d="M35 55 H95 M155 55 H225 V190 H35 V55 M335 55 H565 V190 H335 V55 M335 115 H565" fill="none" stroke="#315873" stroke-width="4"/><rect x="95" y="42" width="60" height="26" rx="3" fill="#fff" stroke="#315873" stroke-width="3"/><rect x="400" y="42" width="90" height="26" rx="3" fill="#fff" stroke="#315873" stroke-width="3"/><rect x="400" y="102" width="90" height="26" rx="3" fill="#fff" stroke="#315873" stroke-width="3"/><path d="M95 184 V169 M95 201 V184 M110 174 V195" stroke="#315873" stroke-width="3"/><path d="M395 184 V169 M395 201 V184 M410 174 V195" stroke="#315873" stroke-width="3"/>'+svgText(95,29,'Series')+svgText(405,29,'Parallel')+svgText(112,60,'R₁')+svgText(425,60,'R₁')+svgText(425,120,'R₂');
    return svgBase(circuits,'Series and parallel resistor circuit arrangements');
  }
  if(title==='Chapter 21 — Electromagnetic induction'){
    const transformer='<rect x="215" y="35" width="210" height="180" rx="8" fill="none" stroke="#72838a" stroke-width="8"/><rect x="270" y="67" width="100" height="116" fill="#dce8e7" stroke="#72838a" stroke-width="3"/><path d="M130 75 C95 75 95 95 130 95 S165 115 130 115 S95 135 130 135 S165 155 130 155 S95 175 130 175 M510 95 C475 95 475 115 510 115 S545 135 510 135 S475 155 510 155" fill="none" stroke="#24859b" stroke-width="5"/>'+svgText(48,55,'Primary')+svgText(442,75,'Secondary')+svgText(65,207,'Np, Vp, Ip')+svgText(440,207,'Ns, Vs, Is')+svgText(285,128,'Iron core');
    return svgBase(transformer,'Transformer with primary and secondary coils around an iron core');
  }
  if(title==='Chapter 23 — Radioactivity')return visualFor('half-life');
  if(title==='Chapter 24 — Earth and the Solar System')return visualFor('orbit');
  return '';
}

function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.hidden = true, 3000);
}

// The floating library menu overlays all three paper types and stays in the viewport.
// A short drag repositions the icon; a tap or keyboard activation opens the panel.
let libraryFabDrag=null;
let ignoreLibraryFabClick=false;
function clampLibraryFab(x,y){
  const w=window.visualViewport?.width||window.innerWidth;
  const h=window.visualViewport?.height||window.innerHeight;
  const size=$('mobile-library')?.getBoundingClientRect().width||54;
  return {x:Math.max(8,Math.min(x,w-size-8)),y:Math.max(8,Math.min(y,h-size-8))};
}
function placeLibraryFab(){
  const button=$('mobile-library');if(!button)return;
  const pos=state.libraryFabPosition||{x:12,y:92};
  const at=clampLibraryFab(pos.x,pos.y);
  button.style.left=at.x+'px';button.style.top=at.y+'px';
}
function closeSidebarOverlay(restoreFocus=false){
  const open=$('sidebar').classList.contains('open');
  $('sidebar').classList.remove('open');
  $('sidebar-backdrop').hidden=true;
  document.body.classList.remove('library-open');
  $('mobile-library').setAttribute('aria-expanded','false');
  $('mobile-library').setAttribute('aria-label','Open Practice Library; drag to move');
  if(open&&restoreFocus)$('mobile-library').focus();
}
function toggleSidebar(){
  const open=!$('sidebar').classList.contains('open');
  if(!open){closeSidebarOverlay(true);return;}
  $('sidebar').classList.add('open');
  $('sidebar-backdrop').hidden=false;
  document.body.classList.add('library-open');
  $('mobile-library').setAttribute('aria-expanded','true');
  $('mobile-library').setAttribute('aria-label','Practice Library open');
  $('sidebar-toggle').focus();
}
function setupFloatingLibrary(){
  const button=$('mobile-library');
  placeLibraryFab();
  button.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    const rect=button.getBoundingClientRect();
    libraryFabDrag={id:e.pointerId,x:e.clientX,y:e.clientY,px:rect.left,py:rect.top,moved:false};
    try{button.setPointerCapture(e.pointerId);}catch(_){}
  });
  button.addEventListener('pointermove',e=>{
    const d=libraryFabDrag;if(!d||d.id!==e.pointerId)return;
    const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(Math.hypot(dx,dy)>7)d.moved=true;
    if(!d.moved)return;
    e.preventDefault();
    const pos=clampLibraryFab(d.px+dx,d.py+dy);
    button.style.left=pos.x+'px';button.style.top=pos.y+'px';
  });
  button.addEventListener('pointerup',e=>{
    const d=libraryFabDrag;if(!d||d.id!==e.pointerId)return;
    libraryFabDrag=null;
    try{button.releasePointerCapture(e.pointerId);}catch(_){}
    if(!d.moved)return;
    ignoreLibraryFabClick=true;
    state.libraryFabPosition={x:button.getBoundingClientRect().left,y:button.getBoundingClientRect().top};
    save();
  });
  button.addEventListener('pointercancel',()=>{libraryFabDrag=null;});
  button.addEventListener('click',e=>{
    if(ignoreLibraryFabClick){ignoreLibraryFabClick=false;e.preventDefault();return;}
    toggleSidebar();
  });
  $('sidebar-backdrop').addEventListener('click',()=>closeSidebarOverlay(true));
  window.addEventListener('resize',placeLibraryFab);
}

function showMCQResult(correct){
  const element=$('mcq-result-flash');if(!element)return;
  clearTimeout(showMCQResult.timer);
  $('mcq-result-icon').textContent=correct?'✓':'×';
  $('mcq-result-title').textContent=correct?'CORRECT!':'INCORRECT';
  $('mcq-result-subtitle').textContent=correct?'Great work!':'Review the explanation below';
  element.hidden=true;
  element.className='mcq-result-flash '+(correct?'is-correct':'is-wrong');
  void element.offsetWidth; // Reset the 800 ms animation for each new answer.
  element.hidden=false;
  element.classList.add('is-playing');
  showMCQResult.timer=setTimeout(()=>{element.hidden=true;element.classList.remove('is-playing');},800);
}

function initEvents() {
  $('paper-select').addEventListener('change', e => switchPaper(e.target.value));
  $('p6-bank-select').addEventListener('change', e => { state.p6bank = e.target.value; state.chapter = 'all'; state.search = ''; state.mode = 'all'; const first = theoryQuestions()[0]; if(first){state.p6id=first.id;state.p6part=first.parts[0]?.label;} save(); updateChapters(); render(); });
  $('p4-bank-select').addEventListener('change', e => { state.p4bank = e.target.value; state.chapter = 'all'; state.search = ''; state.mode = 'all'; const first = theoryQuestions()[0]; if (first) state.tid = first.id; save(); updateChapters(); render(); });
 $('bank-select').addEventListener('change', e => { state.bank = e.target.value; state.chapter = 'all'; state.search = ''; const first = bankQuestions()[0]; if (first) state.qid = first.id; save(); updateChapters(); render(); });
  $('topic-select').addEventListener('change', e => { state.chapter = e.target.value; save(); render(); });
  $('search-input').addEventListener('input', e => { state.search = e.target.value; save(); render(); });
  $('clear-filters').addEventListener('click', () => { state.chapter = 'all'; state.search = ''; state.mode = 'all'; updateChapters(); save(); render(); });
  [['nav-all', 'all'], ['nav-unanswered', 'unanswered'], ['nav-review', 'wrong']].forEach(([id, val]) => $(id).addEventListener('click', () => { state.mode = val; save(); render(); }));
  $('question-flag').addEventListener('click',()=>toggleQuestionFlag(state.qid));
  $('theory-flag').addEventListener('click',()=>toggleQuestionFlag(state.tid));
  $('mcq-form').addEventListener('submit', e => { e.preventDefault(); const q = qById(state.qid); const r = state.responses[q?.id]; if (!q || !r || r.checked || typeof r.selected !== 'number') return; const correct=r.selected === q.correct; r.checked = true; delete state.skippedQuestions[q.id]; save(); playSound(correct); render(); showMCQResult(correct); });
  $('next-question').addEventListener('click', () => changePosition(1));
  $('previous-question').addEventListener('click', () => changePosition(-1));
  $('theory-next').addEventListener('click', () => changePosition(1));
  $('theory-prev').addEventListener('click', () => changePosition(-1));
  $('size-plus').addEventListener('click', () => { state.size = Math.min(1.6, Math.round((state.size + 0.1) * 10) / 10); save(); render(); });
  $('size-minus').addEventListener('click', () => { state.size = Math.max(0.8, Math.round((state.size - 0.1) * 10) / 10); save(); render(); });
  $('sound-toggle').addEventListener('click', () => { state.sound = !state.sound; save(); render(); });
  $('export-progress').addEventListener('click', exportProgress);
  $('restore-progress').addEventListener('click', ()=>$('restore-progress-file').click());
  $('restore-progress-file').addEventListener('change', async e=>{
    const file=e.target.files?.[0];
    e.target.value='';
    if(!file)return;
    try {
      const loaded=JSON.parse(await file.text());
      if(loaded?.schema !== 1 || !loaded.state || typeof loaded.state.responses !== 'object' || typeof loaded.state.theoryAnswers !== 'object') throw new Error('Incompatible backup file');
      if(!confirm('Restore this Physics progress backup? The current local answers and annotations will be replaced.'))return;
      const incoming=loaded.state;
      state={...defaults,...incoming,
        responses:incoming.responses||{},skippedQuestions:incoming.skippedQuestions||{},flaggedQuestions:incoming.flaggedQuestions||{},theoryAnswers:incoming.theoryAnswers||{},
        padStrokes:incoming.padStrokes||{},annotations:incoming.annotations||{},
        pageInk:incoming.pageInk||{},pageInkUI:{...defaults.pageInkUI,...(incoming.pageInkUI||{})}};
      if (!['p2','p4','p6'].includes(state.paper)) state.paper='p2';
      if (!['all',...new Set(questions.map(q=>q.set))].includes(state.bank))state.bank='all';
      if(state.p4bank!=='all'&&!theory.some(t=>t.set===state.p4bank))state.p4bank='mj26p41';
      if(state.p6bank!=='all'&&!paper6.some(t=>t.set===state.p6bank))state.p6bank='all';
      save();updateChapters();render();toast('Progress backup restored');
    } catch(err) {toast('Could not restore backup: '+err.message);}
  });
  $('reset-progress').addEventListener('click',()=>resetProgress(false));
  $('reset-all-progress').addEventListener('click',()=>resetProgress(true));
  $('formula-open').addEventListener('click', openFormulas);
  $('formula-close').addEventListener('click', closeFormulas);
  document.querySelector('[data-dismiss="equations"]').addEventListener('click', closeFormulas);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!$('equation-modal').hidden) closeFormulas(); closeSidebarOverlay(); }
    if (e.target.closest('input,textarea,select,button,[contenteditable]')) return;
    if (e.key === 'ArrowRight') changePosition(1);
    if (e.key === 'ArrowLeft') changePosition(-1);
  });
  setupFloatingLibrary();
  $('sidebar-toggle').addEventListener('click', () => closeSidebarOverlay(true));
  $('timer-toggle').addEventListener('click', () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
      $('timer-toggle').textContent = '◷ Timer';
      toast('Timer stopped');
      render();
      return;
    }
    seconds = timerTotalSeconds();
    $('timer-display').textContent = state.paper==='p4'?'75:00':state.paper==='p6'?'60:00':'45:00';
    timerInterval = setInterval(() => {
      seconds--;
      const m = String(Math.floor(seconds / 60)).padStart(2, '0');
      const s = String(seconds % 60).padStart(2, '0');
      $('timer-display').textContent = `${m}:${s}`;
      if (seconds <= 0) {
        clearInterval(timerInterval);
        timerInterval = null;
        $('timer-toggle').textContent = '◷ Timer';
        toast('Time is up. Review your answers.');
        render();
      }
    }, 1000);
    $('timer-toggle').textContent = '◼ Stop timer';
    toast(`${state.paper==='p4'?'75':state.paper==='p6'?'60':'45'}-minute timer started`);
    render();
  });

  $('pad-toggle').addEventListener('click', () => {
    state.padOpen = !state.padOpen;
    $('pad-body').hidden = !state.padOpen;
    $('pad-toggle').textContent = state.padOpen ? 'Close scratchpad' : 'Open scratchpad';
    $('pad-toggle').setAttribute('aria-expanded', String(state.padOpen));
    save();
    if (state.paper !== 'p4' && state.paper !== 'p6') $('theory-exam-banner').hidden = true;
  if (state.padOpen) setupPad();
  });
  $('pad-pen').addEventListener('click', () => setPadTool('pen'));
  $('pad-eraser').addEventListener('click', () => setPadTool('eraser'));
  $('pad-clear').addEventListener('click', () => { state.padStrokes[padKey()] = []; save(); drawPad(); toast('Scratchpad cleared'); });
  const canvas = $('pad-canvas');
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    activeStroke = { mode: state.padMode, pts: [canvasPoint(e)] };
    const key = padKey();
    state.padStrokes[key] ||= [];
    state.padStrokes[key].push(activeStroke);
    drawPad();
  });
  canvas.addEventListener('pointermove', e => { if (!activeStroke) return; e.preventDefault(); activeStroke.pts.push(canvasPoint(e)); drawPad(); });
  const finishPad = () => { if (activeStroke) { activeStroke = null; save(); } };
  canvas.addEventListener('pointerup', finishPad);
  canvas.addEventListener('pointercancel', finishPad);
  window.addEventListener('resize', () => { if (state.padOpen) setupPad(); render(); });
}

function exportProgress(){
  const blob=new Blob([JSON.stringify({schema:1,exportedAt:new Date().toISOString(),state},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='IGCSE_Physics_progress_backup.json';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
  toast('Progress backup downloaded');
}
function resetProgress(all=false){
  const selection=state.paper==='p2'?(state.bank==='all'?'all Paper 2 papers':$('bank-select').selectedOptions[0]?.textContent):state.paper==='p4'?(state.p4bank==='all'?'all Paper 4 papers':$('p4-bank-select').selectedOptions[0]?.textContent):state.paper==='p6'?(state.p6bank==='all'?'all Paper 6 papers':$('p6-bank-select').selectedOptions[0]?.textContent):'current selection';
  const msg=all?'Delete ALL saved Physics answers, scores, flags, scratchpad drawings and image annotations on this device? This cannot be undone.':'Reset saved answers, scores, flags and annotations for '+selection+'? This cannot be undone.';
  if(!confirm(msg))return;
  if(all){
    state.responses={};state.skippedQuestions={};state.flaggedQuestions={};state.theoryAnswers={};state.padStrokes={};state.annotations={};state.pageInk={};pageInkRuntime.redo.clear();
  }else{
    const selected=state.paper==='p2'?bankQuestions():state.paper==='p4'||state.paper==='p6'?theoryQuestions():[];
    for (const item of selected){
      if(state.paper==='p2'){
        delete state.responses[item.id];
        delete state.skippedQuestions[item.id];
        delete state.flaggedQuestions[item.id];
        delete state.annotations[`p2:${item.id}`];
        delete state.pageInk[`p2:${item.id}`];
      }else{
        delete state.flaggedQuestions[item.id];
        for (const part of item.parts){delete state.theoryAnswers[`${item.id}:${part.label}`];delete state.pageInk[`${state.paper}:${item.id}:${part.label}`];}
        for (const key of Object.keys(state.annotations))if(key.startsWith(`${state.paper}:${item.id}:`))delete state.annotations[key];
      }
      delete state.padStrokes[item.id];
    }
  }
  save();render();refreshPageInkCanvas();toast(all?'All saved progress reset':'Selected progress reset');
}
function padKey() { return state.paper === 'p2' ? state.qid : structuredId(); }
function setPadTool(tool) { state.padMode = tool; $('pad-pen').classList.toggle('active', tool === 'pen'); $('pad-eraser').classList.toggle('active', tool === 'eraser'); save(); }
function setupPad() { const canvas = $('pad-canvas'); const width = canvas.getBoundingClientRect().width; if (!width) return; const dpr = Math.max(1, window.devicePixelRatio || 1); canvas.width = Math.round(width * dpr); canvas.height = Math.round(200 * dpr); drawPad(); }
function canvasPoint(e) { const r = $('pad-canvas').getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
function drawPad() {
  const canvas = $('pad-canvas'), ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const strokes = state.padStrokes[padKey()] || [];
  for (const st of strokes) {
    const pts = st.pts;
    if (!pts?.length) continue;
    ctx.strokeStyle = st.mode === 'eraser' ? '#ffffff' : '#105980';
    ctx.lineWidth = st.mode === 'eraser' ? 22 : 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0][0] * canvas.width, pts[0][1] * canvas.height);
    for (const p of pts.slice(1)) ctx.lineTo(p[0] * canvas.width, p[1] * canvas.height);
    if (pts.length === 1) ctx.lineTo(pts[0][0] * canvas.width + 0.1, pts[0][1] * canvas.height + 0.1);
    ctx.stroke();
  }
}


// Keep all paper selectors synchronized with the imported bank (including 2020).
// Do not change paper IDs or saved response keys.
function syncPaperSelects(){
  const groups=[
    {id:'bank-select',items:questions,type:'mcq'},
    {id:'p4-bank-select',items:theory,type:'theory'},
    {id:'p6-bank-select',items:paper6,type:'practical'}
  ];
  for(const group of groups){
    const select=$(group.id);if(!select)continue;
    const counted=new Map();
    for(const q of group.items){
      const record=counted.get(q.set)||{paper:q.sourcePaper||q.set,number:0};
      record.number++;
      counted.set(q.set,record);
    }
    const existing=new Set([...select.options].map(o=>o.value));
    for(const [key,record] of counted){
      if(existing.has(key))continue;
      const opt=document.createElement('option');
      opt.value=key;
      opt.textContent=group.type==='mcq'
        ? `${record.paper} (${record.number})`
        : `${record.paper} · ${record.number} questions`;
      select.appendChild(opt);
    }
    const all=select.querySelector('option[value="all"]');
    if(all)all.textContent=group.type==='mcq'
      ? `All papers (${group.items.length})`
      : `All ${counted.size} papers (${group.items.length} questions)`;
  }
}

fillFormulas();
syncPaperSelects();
updateChapters();
initEvents();
setupPageAnnotations();
if (state.padOpen) {
  $('pad-body').hidden = false;
  $('pad-toggle').textContent = 'Close scratchpad';
  $('pad-toggle').setAttribute('aria-expanded', 'true');
}
render();
})();
