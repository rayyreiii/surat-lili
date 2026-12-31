/*
 * The last page: a short letter, the question, her answer, and a private reply.
 * All wording and the form address are in content.js, under "forgive".
 *
 * Nothing leaves the page until she presses send. "Sent" appears only after the
 * form service confirms it. What she writes is never saved in the browser.
 */
window.forgiveRoom = (() => {
  'use strict';
  const TIMEOUT = 20000;
  let step = 'letter', letterRead = false, draft = '';
  let mail = null; // {answer, id, state: 'sending' | 'sent' | 'failed', error}
  let view = null; // what is on screen now

  const heart = '<svg class="fg-heart" viewBox="-3 -3 56 52" aria-hidden="true"><path d="M25 44C19 40 1 27 1 14 1 0 18 -4 25 8 32 -4 49 0 49 14 49 27 31 40 25 44Z"/><path class="fg-shine" d="M5.5 14C5.5 10 7.5 7 11 6"/></svg>';
  // The same kitten as everywhere else, in pink.
  const pink = svg => svg.replaceAll('#fff4e4', '#ffdce6').replaceAll('#f0ab78', '#f79ab8');
  const newId = () => window.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);

  function render({f, txt, button, nav, cat, air, answer}) {
    const kitten = pose => `<div class="fg-kitten">${pink(cat(pose))}</div>`;
    if (answer) {
      const r = f.reply;
      const burst = answer === 'yes' ? `<div class="fg-burst" aria-hidden="true">${Array.from({length: 16}, (_, i) =>
        `<i class="${i % 3 ? 'h' : 'p'}" style="--a:${i * 22.5}deg;--r:${[118, 160, 138, 182][i % 4]}px;--w:${(i % 5) * .05}s"></i>`).join('')}</div>` : '';
      return `${air()}<h1 class="sr-only">${txt(f[answer].button)}</h1>
        <div class="fg-answer ${answer}">${burst}${kitten(answer)}<p class="fg-message">${txt(f[answer].message)}</p></div>
        <form class="fg-reply" novalidate>
          <h2>${txt(r.title)}</h2>
          <p id="fg-about">${txt(r.description)}</p>
          <textarea rows="6" maxlength="10000" aria-label="${txt(r.title)}" aria-describedby="fg-about fg-note" placeholder="${txt(r.placeholder)}"></textarea>
          <p id="fg-note">${txt(r.note)}</p>
          <p class="fg-error" role="alert" hidden></p>
          <button type="submit" class="fg-send"></button>
        </form>
        <div class="actions ending-actions">${button('back', '', 'back', 'back', txt(f.back))}${button('revisit', txt(f.revisit))}${button('reset', txt(f.restart), '', 'reset')}</div>`;
    }
    if (step === 'question') return `${air()}<div class="fg-ask"><h1>${txt(f.question)}</h1><p>${txt(f.subtitle)}</p></div>
      ${kitten('choice')}
      <div class="fg-options">${['yes', 'time'].map(id =>
        `<button type="button" class="fg-option ${id}" data-action="${id}">${heart}<span>${txt(f[id].button)}</span></button>`).join('')}</div>
      <div class="actions">${button('back', '', 'back', 'back', txt(f.back))}</div>`;
    return `${air()}<h1 class="sr-only">${txt(f.next)}</h1>
      <article class="fg-letter${letterRead ? '' : ' writing'}">${f.letter.map((p, i) => `<p style="--i:${i}">${txt(p)}</p>`).join('')}</article>
      ${nav(txt(f.next), 'ask')}`;
  }

  function mount(el, {f, txt, answer, reduced, redraw, onAnswer, announce}) {
    let timer = 0;
    const me = view = {el, f, txt, answer, announce};
    if (!answer && step === 'letter') letterRead = true;
    const form = el.querySelector('.fg-reply');
    if (form) {
      const area = form.querySelector('textarea');
      area.value = draft;
      area.oninput = () => { draft = area.value; };
      form.onsubmit = e => { e.preventDefault(); send(f, answer); };
      paint();
    }
    // Let the old screen fade before the next one arrives.
    function leave(then) {
      if (timer) return;
      if (reduced) return then();
      el.classList.add('leaving');
      timer = setTimeout(then, 520);
    }
    return {
      ask: () => leave(() => { step = 'question'; redraw(); }),
      choose(id) {
        if (timer) return;
        el.querySelector('.fg-option.' + id)?.classList.add('chosen');
        leave(() => onAnswer(id));
      },
      // True when the step back stays inside this page.
      back() {
        if (step !== 'question') return false;
        step = 'letter';
        redraw();
        return true;
      },
      destroy() { clearTimeout(timer); if (view === me) view = null; }
    };
  }

  function paint() {
    const form = view?.el.querySelector('.fg-reply');
    if (!form) return;
    const {f, txt, answer} = view, r = f.reply;
    const mine = mail?.answer === answer ? mail : null, busy = mail?.state === 'sending';
    if (mine?.state === 'sent') {
      form.outerHTML = `<div class="fg-reply fg-sent" role="status" tabindex="-1">${heart}<p>${txt(r.success)}</p></div>`;
      view.el.querySelector('.fg-sent').focus({preventScroll: true});
      view.announce(r.success);
      return;
    }
    const button = form.querySelector('.fg-send'), error = form.querySelector('.fg-error');
    form.classList.toggle('sending', busy);
    form.setAttribute('aria-busy', busy);
    form.querySelector('textarea').readOnly = busy;
    button.disabled = busy;
    button.innerHTML = heart + `<span>${txt(busy ? r.sending : mine?.state === 'failed' ? r.retry : r.send)}</span>`;
    error.hidden = mine?.state !== 'failed';
    error.textContent = error.hidden ? '' : mine.error;
    if (busy) view.announce(r.sending);
  }

  async function send(f, answer) {
    if (mail?.state === 'sending' || (mail?.state === 'sent' && mail.answer === answer)) return;
    const r = f.reply, now = new Date();
    // A retry keeps its number, so a reply that arrived twice is easy to recognise.
    const id = mail?.state === 'failed' && mail.answer === answer ? mail.id : newId();
    const mine = mail = {answer, id, state: 'sending', error: ''};
    const fail = (error, why) => { mine.state = 'failed'; mine.error = error; console.warn('Reply not sent:', why); paint(); };
    if (!/^https:\/\/\S+$/.test(f.formUrl)) return fail(r.errors.setup, 'forgive.formUrl in content.js is empty');
    paint();
    const data = new FormData();
    data.append('_subject', f.emailSubject);
    data.append('answer', f[answer].button);
    data.append('message', draft.trim() || f.emptyMessage);
    data.append('sent_at', now.toLocaleString('en-GB', {dateStyle: 'full', timeStyle: 'long'}));
    data.append('sent_at_utc', now.toISOString());
    data.append('reply_id', id);
    const stop = new AbortController(), clock = setTimeout(() => stop.abort(), TIMEOUT);
    try {
      const response = await fetch(f.formUrl, {method: 'POST', body: data, headers: {Accept: 'application/json'}, credentials: 'omit', keepalive: true, signal: stop.signal});
      // Anything but a clear yes in JSON (a captcha page, for example) is not a yes.
      const result = await response.json().catch(() => null);
      if (!response.ok || !result || result.ok === false || result.error || result.errors?.length)
        return fail(response.status === 429 ? r.errors.busy : r.errors.failed, response.status + ' ' + JSON.stringify(result));
      mine.state = 'sent';
      draft = '';
      paint();
    } catch (error) {
      fail(stop.signal.aborted ? r.errors.slow : r.errors.offline, error.message);
    } finally {
      clearTimeout(clock);
    }
  }

  return {render, mount, begin() { step = 'letter'; }};
})();
