'use strict';

function shuffled(values, rng = Math.random) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function gradeResponses(questions, answers) {
  const items = questions.map(q => ({id:q.id, area:q.area, selected:answers[q.id], correct:answers[q.id] === q.correct}));
  const correct = items.filter(item => item.correct).length;
  const total = questions.length;
  const required = Math.ceil(total * 0.8);
  return {items, correct, total, required, percent:total ? correct / total * 100 : 0, passed:total > 0 && correct >= required};
}
if (typeof module !== 'undefined' && module.exports) module.exports = {shuffled, gradeResponses};

if (typeof document !== 'undefined') {
  const questions = window.COPD_QUESTIONS;
  const main = document.querySelector('#main');
  const areaInfo = {
    anatomie:{name:'Anatomie & Physiologie', short:'Anatomie', page:10, pages:'10–20', tip:'Wiederholen Sie Luftweg, Gasaustausch und die Aufgabe des Zwerchfells. Erklären Sie die Zusammenhänge anschliessend ohne Unterlagen.'},
    copd:{name:'COPD verstehen', short:'COPD', page:33, pages:'33–35', tip:'Verknüpfen Sie die Veränderungen an Bronchien und Alveolen mit Schleim, erschwerter Ausatmung und Überblähung.'},
    pflege:{name:'Beobachten & handeln', short:'Pflege', page:20, pages:'20–25', tip:'Schauen Sie sich Ihre Fehler unten an. Wiederholen Sie dazu Atembeobachtung, atemerleichternde Massnahmen und die sichere Sauerstoffgabe.'}
  };
  let current = 0, answers = {}, optionOrders = {}, attempt = 0, finished = false;
  const esc = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const percentText = value => new Intl.NumberFormat('de-CH',{maximumFractionDigits:1}).format(value);
  const lungArt = `<svg viewBox="0 0 420 420" role="img" aria-label="Schematische Lunge mit verzweigten Atemwegen"><path d="M189 105C160 75 137 94 109 121C70 157 48 220 52 283C55 329 104 348 158 321C185 308 191 279 191 242Z" fill="#8bc8cc" stroke="#0b3b4a" stroke-width="5"/><path d="M231 105C260 75 283 94 311 121C350 157 372 220 368 283C365 329 316 348 262 321C235 308 229 279 229 242Z" fill="#8bc8cc" stroke="#0b3b4a" stroke-width="5"/><path d="M210 44V168M210 153L143 208M210 153L277 208M143 208L104 254M143 208L160 270M277 208L316 254M277 208L260 270M109 248L80 265M109 248L117 291M161 261L143 296M308 248L339 265M308 248L301 291M259 261L277 296" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="M210 44V168M210 153L143 208M210 153L277 208M143 208L104 254M143 208L160 270M277 208L316 254M277 208L260 270" fill="none" stroke="#146f80" stroke-width="6" stroke-linecap="round"/><path d="M68 362Q210 295 352 362" fill="none" stroke="#d94b34" stroke-width="9" stroke-linecap="round"/><circle cx="325" cy="82" r="22" fill="#fff"/><text x="325" y="89" text-anchor="middle" font-family="Arial" font-size="20" fill="#146f80">O₂</text><circle cx="83" cy="76" r="16" fill="#d94b34" opacity=".8"/></svg>`;
  const diagrams = {
    airways:`<svg viewBox="0 0 600 230" role="img" aria-label="Schema: Trachea verzweigt sich in Bronchien und Bronchiolen. Am Ende liegen Alveolen; das Kapillarnetz ist nicht dargestellt."><g fill="none" stroke="#146f80" stroke-linecap="round"><path d="M130 20V80L72 125M130 80L190 125" stroke-width="19"/><path d="M72 125L44 172M72 125L95 174M190 125L166 172M190 125L219 171" stroke-width="10"/></g><g fill="#9fd1d4" stroke="#146f80" stroke-width="2"><circle cx="41" cy="184" r="14"/><circle cx="59" cy="196" r="14"/><circle cx="27" cy="201" r="14"/><circle cx="96" cy="188" r="14"/><circle cx="114" cy="199" r="14"/><circle cx="79" cy="203" r="14"/><circle cx="163" cy="187" r="14"/><circle cx="182" cy="200" r="14"/><circle cx="148" cy="202" r="14"/><circle cx="221" cy="185" r="14"/><circle cx="237" cy="201" r="14"/><circle cx="205" cy="202" r="14"/></g><g stroke="#9ab7be" stroke-width="1.5"><path d="M145 37H315M200 116L315 83M221 157L315 131M247 199L315 180"/></g><g font-family="Arial" font-size="17" fill="#193d47"><text x="327" y="42">Trachea</text><text x="327" y="88">Bronchien</text><text x="327" y="136">Bronchiolen</text><text x="327" y="185">Alveolen</text></g></svg>`,
    alveoli:`<svg viewBox="0 0 600 240" role="img" aria-label="Vergleich: links mehrere kleine Alveolen mit erhaltenen Trennwänden; rechts vergrösserte Lufträume mit weniger Trennwänden bei einem Emphysem."><g fill="#d9edef" stroke="#146f80" stroke-width="4"><path d="M70 65Q52 24 100 27Q127 13 150 38Q180 21 201 53Q232 65 218 101Q242 133 214 159Q202 196 163 179Q132 205 104 179Q61 192 52 155Q20 130 47 101Q31 71 70 65Z"/><path d="M96 29Q111 69 70 65M151 40Q142 77 181 92M201 54Q171 60 181 92M48 102Q84 92 96 123M70 65Q99 84 96 123M96 123Q134 132 142 91Q142 77 111 69M142 91Q151 117 186 131M217 101Q190 104 186 131M214 158Q191 156 186 131M186 131Q166 146 163 178M104 179Q127 151 96 123M52 155Q74 153 96 123" fill="none"/><path d="M395 59Q380 25 422 27Q458 16 481 44Q522 44 534 84Q553 113 534 148Q523 188 485 181Q454 205 426 181Q385 185 374 147Q353 119 377 93Q365 61 395 59Z"/><path d="M422 28L430 52M481 44L470 64M534 148L509 141M426 181L435 161" fill="none"/></g><g font-family="Arial" font-size="16" fill="#193d47"><text x="132" y="229" text-anchor="middle">Erhaltene Alveolarwände</text><text x="455" y="229" text-anchor="middle">Veränderte Alveolarstruktur</text></g></svg>`
  };
  function moveFocus() { main.focus({preventScroll:true}); window.scrollTo({top:0, behavior:'instant'}); }
  function home() {
    main.innerHTML = `<section class="hero"><div class="hero-copy"><p class="eyebrow">B4 · Ihr Weg zum Fachgespräch</p><h1>COPD verstehen.<br><span>Wissen vernetzen.</span></h1><p class="intro">Was verändert sich in der Lunge – und was bedeutet das für die Pflege? Begleiten Sie Herrn Kader durch 15 Fragen.</p><div class="metrics"><div class="metric"><strong>15</strong><span>Fragen</span></div><div class="metric"><strong>80 %</strong><span>Ihr Ziel</span></div><div class="metric"><strong>15–20 Min.</strong><span>Orientierung, kein Zeitlimit</span></div></div><button class="primary" id="start">Wissenscheck starten</button><p class="start-note">Eine passende Antwort pro Frage. 12 richtige Antworten führen zum Fachgespräch.</p></div><div class="hero-art">${lungArt}<span class="art-tag one">Anatomie trifft Alltag</span><span class="art-tag two">Verstehen statt auswendig lernen</span></div></section><section class="how" aria-label="So funktioniert der Wissenscheck"><div class="how-card"><span class="step">1</span><h3>Selbstständig beantworten</h3><p>Bearbeiten Sie zunächst alle Fragen ohne Unterlagen. Ihre Antworten können Sie vor der Auswertung ändern.</p></div><div class="how-card"><span class="step">2</span><h3>Rückmeldung nutzen</h3><p>Am Schluss sehen Sie Ihren Prozentwert, Erklärungen und die Bereiche, die Sie nochmals üben sollten.</p></div><div class="how-card"><span class="step">3</span><h3>Zum Fachgespräch</h3><p>Ab 80 % dürfen Sie zur Lehrperson. Darunter: gezielt wiederholen und einen neuen Versuch starten.</p></div></section><div class="case-intro"><strong>Ihr Fall: Herr Kader, 63 Jahre.</strong> Er lebt mit COPD und erhält Unterstützung durch die Spitex. Er berichtet über Husten, zähes Sekret und Atemnot bei Belastung. Weitere Angaben finden Sie bei den einzelnen Fragen.</div>`;
    document.querySelector('#start').addEventListener('click', startAttempt);
  }
  function startAttempt() {
    current = 0; answers = {}; optionOrders = {}; attempt++; finished = false;
    for (const q of questions) optionOrders[q.id] = shuffled(q.options.map((_,i) => i));
    renderQuestion();
  }
  function renderQuestion() {
    const q = questions[current], answered = Object.keys(answers).length;
    const figure = q.diagram && diagrams[q.diagram] ? `<figure class="diagram">${diagrams[q.diagram]}<figcaption>${q.diagram === 'airways' ? 'Trachea → Bronchien → Bronchiolen → Alveolen. Kapillaren sind nicht dargestellt.' : 'Links: erhaltene Alveolarwände. Rechts: veränderte Alveolarstruktur.'}<span>Schematische Darstellung · nicht massstabsgetreu</span></figcaption></figure>` : '';
    main.innerHTML = `<div class="worktop"><p class="eyebrow">COPD · Wissen verbinden</p><span class="counter">Frage ${current+1} von ${questions.length} · Versuch ${attempt}</span></div><progress max="${questions.length}" value="${answered}" aria-label="Beantwortete Fragen">${answered} von ${questions.length}</progress><div class="quiz-layout"><section class="question-card"><span class="area-tag">${esc(areaInfo[q.area].name)}</span><h1 id="question-title">${esc(q.title)}</h1><p class="stem" id="question-stem">${esc(q.stem)}</p>${figure}<p class="instruction" id="choice-instruction">Wählen Sie genau eine Antwort.</p><fieldset class="answers" aria-labelledby="question-title question-stem" aria-describedby="choice-instruction"><legend class="sr-only">Antwortmöglichkeiten</legend>${optionOrders[q.id].map((value,i)=>`<label class="option"><input type="radio" name="answer" value="${value}" ${answers[q.id] === value ? 'checked' : ''}><span class="option-letter" aria-hidden="true">${String.fromCharCode(65+i)}</span><span>${esc(q.options[value])}</span></label>`).join('')}</fieldset><p class="error" id="error" role="alert"></p><div class="actions"><button class="secondary" id="previous" ${current===0 ? 'disabled' : ''}>Zurück</button><button class="primary" id="next">${current===questions.length-1 ? 'Ergebnis anzeigen' : 'Weiter'}</button></div></section><aside class="sidebar"><h2>Herr Kader</h2><p>63 Jahre · COPD<br>Unterstützung durch die Spitex</p><hr><span class="goal">80 %</span><p>Mindestens 12 von 15 Fragen richtig: Dann geht es zum Fachgespräch.</p><hr><p class="small">Nehmen Sie sich Zeit. Die Erklärungen erhalten Sie am Ende. Bis dahin können Sie zurückgehen und Ihre Auswahl ändern.</p></aside></div>`;
    main.querySelectorAll('input[name="answer"]').forEach(input=>input.addEventListener('change',()=>{answers[q.id] = Number(input.value); document.querySelector('#error').textContent=''; main.querySelector('progress').value=Object.keys(answers).length;}));
    document.querySelector('#previous').addEventListener('click',()=>{if(current>0){current--;renderQuestion();}});
    document.querySelector('#next').addEventListener('click',()=>{
      if (!Number.isInteger(answers[q.id])) {document.querySelector('#error').textContent='Bitte wählen Sie zuerst eine Antwort.';return;}
      if (current<questions.length-1){current++;renderQuestion();}
      else if (questions.every(item=>Number.isInteger(answers[item.id]))) {finished=true;renderResult();}
    });
    moveFocus();
  }
  function renderResult() {
    if(!finished) return;
    const result = gradeResponses(questions,answers);
    const headline = result.passed ? 'Geschafft!' : 'Noch nicht am Ziel.';
    const message = result.passed ? 'Gehen Sie nun zum Fachgespräch zu Ihrer Lehrperson.' : 'Leider noch zu wenig. Versuchen Sie es noch einmal. Sie benötigen mindestens 80 % richtig beantwortete Fragen, um zum Fachgespräch gehen zu können.';
    const areas = Object.entries(areaInfo).map(([key, info]) => {
      const items=result.items.filter(q=>q.area===key), correct=items.filter(q=>q.correct).length, rate=correct/items.length*100;
      return `<article class="area-card"><h3>${esc(info.name)}</h3><span class="area-score">${correct}/${items.length}</span><p>${rate>=80 ? 'Gut gelungen. Prüfen Sie, ob Sie die Zusammenhänge auch in eigenen Worten erklären können.' : esc(info.tip)}</p><a href="https://app.edubase.ch/#doc/60580/${info.page}" target="_blank" rel="noopener">Lehrmittel · S. ${info.pages}</a></article>`;
    }).join('');
    main.innerHTML=`<section class="result-head" aria-labelledby="result-title"><div class="score-ring" style="--score:${result.percent}" role="img" aria-label="${percentText(result.percent)} Prozent richtig"><div class="score-text"><strong>${percentText(result.percent)} %</strong><span>${result.correct} von ${result.total} richtig</span></div></div><div><span class="status ${result.passed?'':'retry'}">${result.passed?'Ziel erreicht · Fachgespräch':'Erneut üben'}</span><h1 id="result-title">${headline}</h1><p id="result-message">${message}</p><p class="result-subtitle">${result.passed ? 'Zeigen Sie Ihrer Lehrperson dieses Ergebnis.' : 'Nutzen Sie zuerst die Erklärungen unten und wiederholen Sie die passenden Lehrmittelstellen.'} Versuch ${attempt} · Ziel: ${result.required}/${result.total} richtig.</p></div></section><section class="areas" aria-label="Ihre Ergebnisse nach Themen">${areas}</section><section class="reflection"><h2>${result.passed?'Vorbereitung auf Ihr Fachgespräch':'Ihr nächster Lernschritt'}</h2><p>${result.passed?'Erklären Sie in eigenen Worten: Welche Veränderungen bei COPD erschweren die Atmung? Wie begründen Sie damit eine passende Pflegemassnahme?':'Öffnen Sie die Fragen, bei denen Sie noch unsicher waren. Erklären Sie danach ohne Unterlagen, weshalb die richtige Antwort passt. Starten Sie anschliessend den vollständigen Wissenscheck erneut.'}</p></section><div class="review-toolbar"><h2>Ihre Antworten im Rückblick</h2><label><input type="checkbox" id="only-errors" ${result.correct<result.total?'checked':''}> Nur Fehler anzeigen</label></div><section class="review-list" id="review-list" aria-label="Antworten und Erklärungen"></section><div class="result-actions"><button class="primary" id="retry">Erneut versuchen</button><button class="secondary" id="print">Ergebnis drucken / als PDF sichern</button></div><p class="small">Jeder Versuch beginnt mit allen 15 Fragen und neu angeordneten Antwortmöglichkeiten. Jede Frage zählt gleich viel.</p>`;
    const updateReview=()=>{
      const onlyErrors=document.querySelector('#only-errors').checked;
      document.querySelector('#review-list').innerHTML = questions.map((q,i)=>{
        const correct=answers[q.id]===q.correct;
        if(onlyErrors&&correct)return '';
        return `<details class="review ${correct?'':'wrong'}"><summary><span class="flag">${correct?'Richtig':'Noch üben'}</span><span>${i+1}. ${esc(q.title)}</span></summary><div class="review-body"><p>${esc(q.stem)}</p><p><span class="answer-label">Ihre Antwort</span>${esc(q.options[answers[q.id]])}</p>${correct?'':`<p class="correct-answer"><span class="answer-label">Richtige Antwort</span>${esc(q.options[q.correct])}</p>`}<p class="explanation">${esc(q.explanation)}</p><a href="https://app.edubase.ch/#doc/60580/${q.page}" target="_blank" rel="noopener">Im Lehrmittel nachlesen · Band 3, B Teil 2, S. ${q.page}</a></div></details>`;
      }).join('') || '<p>In diesem Versuch haben Sie alle Fragen richtig beantwortet.</p>';
    };
    document.querySelector('#only-errors').addEventListener('change',updateReview);updateReview();
    document.querySelector('#retry').addEventListener('click',startAttempt);
    document.querySelector('#print').addEventListener('click',()=>window.print());
    moveFocus();
  }
  const dialog = document.querySelector('#sources-dialog');
  document.querySelector('#sources-button').addEventListener('click',()=>dialog.showModal());
  document.querySelector('#close-sources').addEventListener('click',()=>dialog.close());
  if(!Array.isArray(questions)||questions.length!==15){main.innerHTML='<h1>Die Fragen konnten nicht geladen werden.</h1><p>Bitte laden Sie die Seite erneut.</p>';}
  else home();
}
