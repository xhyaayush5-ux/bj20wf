/* =========================================================================
   Aayush Chaudhary — CET138 ePortfolio
   script.js
   -------------------------------------------------------------------------
   A single, self-contained script split into small modules (IIFEs) so each
   feature can be reasoned about — and switched off — in isolation.

   Modules
   -------
     • initHighlight        Syntax-highlight every code block
     • initThemeToggle      Dark / light mode with localStorage
     • initScrollChrome     Progress bar, sticky nav, scroll-spy, back-to-top
     • initSmoothScroll     Anchor scrolling + mobile-menu auto-close
     • initTypewriter       Hero typewriter animation
     • initReveals          Reveal-on-scroll (IntersectionObserver)
     • initCopyButtons      "Copy code" button on every <pre>

     • initApiSimulator     [Demo 1]  HTTP request simulator
     • initSemanticInspect  [Demo 2]  Semantic HTML5 inspector
     • initCssPlayground    [Demo 3]  Live CSS property playground
     • initBootstrapDemos   [Demo 4]  Toast + grid visualiser + progress
     • initJsMiniApps       [Demo 5]  Quiz / Calculator / Stopwatch

   Author : Aayush Chaudhary  (bj20wf)
   ========================================================================= */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

    /* ====================================================================
       SHARED UTILITIES
       ==================================================================== */

    /**
     * Debounce — coalesce rapid invocations into a single trailing call.
     * @param {Function} fn   Function to debounce.
     * @param {number}  wait  Delay in ms.
     */
    const debounce = (fn, wait = 12) => {
        let timer;
        return function (...args) {
            clearTimeout(timer);
            timer = setTimeout(() => fn.apply(this, args), wait);
        };
    };

    /** Shorthand for `document.getElementById`. */
    const $ = (id) => document.getElementById(id);

    /** Shorthand for `document.querySelector`. */
    const qs = (sel, ctx = document) => ctx.querySelector(sel);

    /** Shorthand for `document.querySelectorAll` returning a real Array. */
    const qsa = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));


    /* ====================================================================
       1. SYNTAX HIGHLIGHTING
       ==================================================================== */
    const initHighlight = () => {
        if (!window.hljs) return;
        qsa('pre code').forEach((el) => hljs.highlightElement(el));
    };


    /* ====================================================================
       2. THEME TOGGLE (DARK / LIGHT)
       ==================================================================== */
    const initThemeToggle = () => {
        const btn  = $('themeToggle');
        if (!btn) return;
        const icon = btn.querySelector('i');
        const KEY  = 'bj20wf_theme';

        const apply = (mode) => {
            const dark = mode === 'dark';
            document.body.classList.toggle('dark', dark);
            icon.className = dark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
            btn.setAttribute('title', dark ? 'Switch to light mode' : 'Switch to dark mode');
        };

        apply(localStorage.getItem(KEY) || 'light');

        btn.addEventListener('click', () => {
            const next = document.body.classList.contains('dark') ? 'light' : 'dark';
            localStorage.setItem(KEY, next);
            apply(next);
        });
    };


    /* ====================================================================
       3. SCROLL CHROME (progress bar, nav, scroll-spy, back-to-top)
       ==================================================================== */
    const initScrollChrome = () => {
        const progress  = $('scrollProgress');
        const nav       = $('mainNav');
        const backToTop = $('backToTop');
        const links     = qsa('.nav-link');
        const sections  = qsa('section[id], header[id]');

        const onScroll = () => {
            const top     = window.scrollY;
            const range   = document.documentElement.scrollHeight - window.innerHeight;
            const percent = range > 0 ? (top / range) * 100 : 0;

            if (progress) progress.style.width = percent + '%';
            if (nav)      nav.classList.toggle('scrolled', top > 40);
            if (backToTop) backToTop.classList.toggle('show', top > 480);

            // Scroll-spy: find the section currently in view
            let currentId = '';
            for (const sec of sections) {
                if (top >= sec.offsetTop - 130) currentId = sec.id;
            }
            links.forEach((a) => {
                a.classList.toggle('active', a.getAttribute('href') === `#${currentId}`);
            });
        };

        window.addEventListener('scroll', debounce(onScroll, 8), { passive: true });
        onScroll();

        backToTop?.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    };


    /* ====================================================================
       4. SMOOTH SCROLL + MOBILE MENU AUTO-CLOSE
       ==================================================================== */
    const initSmoothScroll = () => {
        const navCollapse = $('navMenu');

        qsa('a[href^="#"]').forEach((a) => {
            a.addEventListener('click', (e) => {
                const id = a.getAttribute('href');
                if (id.length <= 1) return;
                const target = qs(id);
                if (!target) return;

                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });

                // Close the mobile dropdown after navigation
                if (navCollapse?.classList.contains('show') && window.bootstrap) {
                    bootstrap.Collapse.getInstance(navCollapse)?.hide();
                }
            });
        });
    };


    /* ====================================================================
       5. HERO TYPEWRITER
       ==================================================================== */
    const initTypewriter = () => {
        const el = $('typewriter');
        if (!el) return;

        const phrases = ['Full Stack Development', 'HTML', 'CSS', 'Bootstrap', 'JavaScript'];
        let phraseIdx = 0;
        let charIdx   = 0;
        let deleting  = false;

        const tick = () => {
            const current = phrases[phraseIdx];

            if (!deleting) {
                el.textContent = current.slice(0, ++charIdx);
                if (charIdx === current.length) {
                    deleting = true;
                    return setTimeout(tick, 1600);
                }
            } else {
                el.textContent = current.slice(0, --charIdx);
                if (charIdx === 0) {
                    deleting  = false;
                    phraseIdx = (phraseIdx + 1) % phrases.length;
                    return setTimeout(tick, 350);
                }
            }
            setTimeout(tick, deleting ? 45 : 90);
        };

        setTimeout(tick, 600);
    };


    /* ====================================================================
       6. REVEAL-ON-SCROLL
       ==================================================================== */
    const initReveals = () => {
        const reveals = qsa('.reveal');
        if (!reveals.length || !('IntersectionObserver' in window)) {
            reveals.forEach((el) => el.classList.add('visible'));
            return;
        }

        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        reveals.forEach((el) => observer.observe(el));
    };


    /* ====================================================================
       7. COPY CODE BUTTONS
       ==================================================================== */
    const initCopyButtons = () => {
        qsa('.code-wrapper').forEach((wrapper) => {
            const btn = document.createElement('button');
            btn.type      = 'button';
            btn.className = 'copy-btn';
            btn.innerHTML = '<i class="fa-regular fa-copy" aria-hidden="true"></i> Copy';
            btn.setAttribute('aria-label', 'Copy code to clipboard');
            wrapper.appendChild(btn);

            btn.addEventListener('click', async () => {
                const code = qs('code', wrapper)?.innerText || '';
                try {
                    await navigator.clipboard.writeText(code);
                    btn.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> Copied';
                    btn.classList.add('copied');
                } catch {
                    btn.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i> Failed';
                }
                setTimeout(() => {
                    btn.innerHTML = '<i class="fa-regular fa-copy" aria-hidden="true"></i> Copy';
                    btn.classList.remove('copied');
                }, 1800);
            });
        });
    };


    /* =====================================================================
       DEMO 1 — HTTP REQUEST SIMULATOR
       Models a realistic request/response trip across the four stack layers.
       ===================================================================== */
    const initApiSimulator = () => {
        const sim = $('apiSim');
        if (!sim) return;

        const methodSel  = $('apiMethod');
        const endpointEl = $('apiEndpoint');
        const sendBtn    = $('apiSendBtn');
        const resetBtn   = $('apiResetBtn');
        const logEl      = $('apiLog');
        const responseEl = $('apiResponse');
        const statusEl   = $('apiStatus');
        const nodes      = qsa('#apiPipeline [data-step]');

        /** Fake response bodies for each endpoint × method combination. */
        const RESPONSES = {
            '/api/users/1': {
                GET:    { code: 200, body: { id: 1, name: 'Aayush Chaudhary', role: 'Student', email: 'aayush@example.com' } },
                POST:   { code: 405, body: { error: 'Method Not Allowed', allowed: ['GET','PUT','DELETE'] } },
                PUT:    { code: 200, body: { id: 1, updated: true, name: 'Aayush Chaudhary' } },
                DELETE: { code: 204, body: { deleted: true } }
            },
            '/api/products': {
                GET: { code: 200, body: [
                    { id: 11, title: 'Headphones', price: 129 },
                    { id: 12, title: 'Smartphone', price: 699 },
                    { id: 13, title: 'Ultrabook',  price: 1099 }
                ]},
                POST:   { code: 201, body: { id: 14, title: 'New product', created: true } },
                PUT:    { code: 405, body: { error: 'Use /api/products/:id' } },
                DELETE: { code: 405, body: { error: 'Use /api/products/:id' } }
            },
            '/api/orders': {
                GET:  { code: 200, body: [{ id: 'A-1001', total: 829, status: 'paid' }, { id: 'A-1002', total: 129, status: 'shipped' }] },
                POST: { code: 201, body: { id: 'A-1003', status: 'pending' } },
                PUT:  { code: 200, body: { id: 'A-1001', status: 'refunded' } },
                DELETE: { code: 403, body: { error: 'Orders cannot be deleted, only refunded.' } }
            },
            '/api/auth/login': {
                GET:  { code: 405, body: { error: 'Use POST to log in' } },
                POST: { code: 200, body: { token: 'eyJhbGciOi...', user: { id: 1, name: 'Aayush' } } },
                PUT:  { code: 405, body: { error: 'Method Not Allowed' } },
                DELETE: { code: 200, body: { loggedOut: true } }
            }
        };

        const colourForStatus = (code) => {
            if (code >= 200 && code < 300) return 'ok';
            if (code >= 300 && code < 400) return 'warn';
            return 'err';
        };

        const appendLog = (line, cls = '') => {
            const span = document.createElement('span');
            span.className = `log-line ${cls}`.trim();
            span.textContent = line;
            logEl.appendChild(span);
            logEl.scrollTop = logEl.scrollHeight;
        };

        const reset = () => {
            nodes.forEach((n) => n.classList.remove('active'));
            logEl.innerHTML = '';
            appendLog('$ awaiting request…', 'muted');
            responseEl.textContent = '// click "Send" to fetch data';
            statusEl.textContent = '— —';
            statusEl.className   = 'api-status';
        };

        const send = () => {
            reset();
            sendBtn.disabled = true;

            const method   = methodSel.value;
            const endpoint = endpointEl.value;
            const result   = RESPONSES[endpoint]?.[method] ?? { code: 404, body: { error: 'Not found' } };

            const steps = [
                { line: `→ User triggers ${method} ${endpoint}`,                    cls: 'in'  },
                { line: `→ Frontend builds HTTP request (method=${method})`,        cls: 'in'  },
                { line: `→ Frontend sends ${method} ${endpoint} over HTTPS`,        cls: 'in'  },
                { line: `→ Server receives request and routes to controller`,      cls: 'in'  },
                { line: `→ Controller queries database…`,                          cls: 'in'  },
                { line: `← Database returns ${Array.isArray(result.body) ? result.body.length + ' rows' : 'a row'}`, cls: 'out' },
                { line: `← Server responds: ${result.code} ${result.code >= 200 && result.code < 300 ? 'OK' : 'Error'}`,
                  cls: colourForStatus(result.code) === 'ok' ? 'out' : 'err' }
            ];

            steps.forEach((step, i) => {
                setTimeout(() => {
                    nodes[i]?.classList.add('active');
                    appendLog(step.line, step.cls);
                }, i * 550);
            });

            setTimeout(() => {
                statusEl.textContent = `${result.code}  ${method}  ${endpoint}`;
                statusEl.className = `api-status status-${colourForStatus(result.code)}`;
                responseEl.textContent = JSON.stringify(result.body, null, 2);
                sendBtn.disabled = false;
            }, steps.length * 550 + 150);
        };

        sendBtn.addEventListener('click', send);
        resetBtn.addEventListener('click', reset);
        reset();
    };


    /* =====================================================================
       DEMO 2 — SEMANTIC HTML5 INSPECTOR (form-driven)

       The user fills a small form: pick a tag, type a heading, type some
       body text → click Inspect Tag. The inspector panel updates with:
         • a short description of the chosen tag
         • a generated HTML snippet using the user's text
         • a sandboxed live preview of the rendered markup
       ===================================================================== */
    const initSemanticInspect = () => {
        const form = $('semForm');
        if (!form) return;

        const selectEl   = $('semSelect');
        const headingEl  = $('semHeading');
        const bodyEl     = $('semBody');
        const nameEl     = $('semTagName');
        const descEl     = $('semTagDesc');
        const codeEl     = $('semTagCode');
        const previewEl  = $('semPreviewBody');
        const resetBtn   = $('semReset');

        /** Description for every semantic tag we support. */
        const INFO = {
            header:  'Introduces the page or a section. Typically contains the site logo, a top-level heading and primary navigation.',
            nav:     'A block of navigation links. Screen readers can jump straight here using the built-in “navigation” landmark.',
            main:    'The unique central content of the page. There must be exactly one <main> per document.',
            article: 'A self-contained block of content that would still make sense on its own — a blog post, a news story, a comment.',
            section: 'A thematic grouping of content, typically with its own heading. Use it when no more specific tag fits.',
            aside:   'Tangentially related content: sidebars, callouts, advertisements, author bios.',
            footer:  'Closes a page or section. Holds copyright, contact info and tertiary links.'
        };

        /** Escape HTML so user input can be safely shown both in <pre> and innerHTML. */
        const esc = (str) => String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');

        /** Heading level that pairs naturally with each tag. */
        const headingLevel = (tag) => {
            if (tag === 'main' || tag === 'article') return 'h2';
            if (tag === 'section' || tag === 'aside') return 'h3';
            if (tag === 'header')                    return 'h1';
            return 'p'; // nav / footer don't usually carry a heading
        };

        /** Build the HTML snippet string shown in the <pre>. */
        const buildCode = (tag, heading, body) => {
            const h = headingLevel(tag);
            const safeH = esc(heading || '');
            const safeB = esc(body    || '');

            if (tag === 'nav') {
                return `<nav aria-label="Primary">\n  <a href="/">Home</a>\n  <a href="/about">About</a>\n  <a href="/contact">Contact</a>\n</nav>`;
            }
            if (tag === 'footer') {
                return `<footer>\n  <p>${safeB || '&copy; 2026 — All rights reserved'}</p>\n</footer>`;
            }
            const headBlock = safeH ? `  <${h}>${safeH}</${h}>\n` : '';
            const bodyBlock = safeB ? `  <p>${safeB}</p>\n`       : '';
            return `<${tag}>\n${headBlock}${bodyBlock}</${tag}>`;
        };

        /** Build the small live-preview block. */
        const buildPreview = (tag, heading, body) => {
            const h = headingLevel(tag);
            const safeH = esc(heading || '');
            const safeB = esc(body    || '');

            if (tag === 'nav') {
                return `<ul class="sem-preview-nav"><li>Home</li><li>About</li><li>Contact</li></ul>`;
            }
            if (tag === 'footer') {
                return `<small>${safeB || '© 2026 — All rights reserved'}</small>`;
            }
            const head = safeH ? `<${h} class="sem-preview-h">${safeH}</${h}>` : '';
            const para = safeB ? `<p>${safeB}</p>` : '';
            const combined = head + para;
            return combined || '<em class="sem-preview-empty">No content provided.</em>';
        };

        /** Render everything from current form values. */
        const render = () => {
            const tag     = selectEl.value;
            const heading = headingEl.value.trim();
            const body    = bodyEl.value.trim();

            nameEl.textContent = `<${tag}>`;
            descEl.textContent = INFO[tag] || '';
            codeEl.textContent = buildCode(tag, heading, body);
            previewEl.innerHTML = buildPreview(tag, heading, body);

            // Colour-tag the inspector to match the chosen semantic tag
            const insp = form.parentElement.querySelector('.sem-info');
            if (insp) insp.dataset.tag = tag;
        };

        // Submit → render
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            render();
        });

        // Reset → wait one tick for the form to actually reset, then re-render defaults
        resetBtn.addEventListener('click', () => {
            setTimeout(() => {
                selectEl.value  = 'article';
                headingEl.value = '';
                bodyEl.value    = '';
                nameEl.textContent = '<article>';
                descEl.textContent = 'Fill in the form on the left and press “Inspect Tag” to see the description, the generated HTML and a live preview.';
                codeEl.textContent = '// generated markup appears here';
                previewEl.innerHTML = '<em class="sem-preview-empty">Press “Inspect Tag” to render…</em>';
            }, 0);
        });

        // Initial render so the panel isn't empty on load
        render();
    };


    /* =====================================================================
       DEMO 3 — LIVE CSS PROPERTY PLAYGROUND
       ===================================================================== */
    const initCssPlayground = () => {
        const root = $('cssPlay');
        if (!root) return;

        const box     = $('cssBox');
        const radius  = $('cssRadius');
        const shadow  = $('cssShadow');
        const rotate  = $('cssRotate');
        const angle   = $('cssAngle');
        const color1  = $('cssColor1');
        const color2  = $('cssColor2');
        const reset   = $('cssReset');
        const copyBtn = $('cssCopy');
        const snippet = $('cssSnippet');

        const outRadius = $('outRadius');
        const outShadow = $('outShadow');
        const outRotate = $('outRotate');
        const outAngle  = $('outAngle');

        const DEFAULTS = { radius: 20, shadow: 30, rotate: 0, angle: 135, c1: '#2563eb', c2: '#a78bfa' };

        const update = () => {
            const r = +radius.value, s = +shadow.value, t = +rotate.value, a = +angle.value;
            const c1 = color1.value, c2 = color2.value;

            box.style.borderRadius = `${r}px`;
            box.style.boxShadow    = `0 12px ${s}px rgba(0,0,0,.25)`;
            box.style.transform    = `rotate(${t}deg)`;
            box.style.background   = `linear-gradient(${a}deg, ${c1}, ${c2})`;

            outRadius.textContent = r;
            outShadow.textContent = s;
            outRotate.textContent = t;
            outAngle.textContent  = a;

            snippet.textContent =
`.box {
  width: 220px;
  height: 220px;
  background: linear-gradient(${a}deg, ${c1}, ${c2});
  border-radius: ${r}px;
  box-shadow: 0 12px ${s}px rgba(0,0,0,.25);
  transform: rotate(${t}deg);
  transition: all .3s ease;
}`;
        };

        [radius, shadow, rotate, angle, color1, color2].forEach((el) => {
            el.addEventListener('input', update);
        });

        reset.addEventListener('click', () => {
            radius.value = DEFAULTS.radius;
            shadow.value = DEFAULTS.shadow;
            rotate.value = DEFAULTS.rotate;
            angle.value  = DEFAULTS.angle;
            color1.value = DEFAULTS.c1;
            color2.value = DEFAULTS.c2;
            update();
        });

        copyBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(snippet.textContent);
                copyBtn.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> Copied';
                copyBtn.classList.add('copied');
            } catch {
                copyBtn.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i> Failed';
            }
            setTimeout(() => {
                copyBtn.innerHTML = '<i class="fa-regular fa-copy" aria-hidden="true"></i> Copy';
                copyBtn.classList.remove('copied');
            }, 1500);
        });

        update();
    };


    /* =====================================================================
       DEMO 4 — BOOTSTRAP COMPONENT SHOWCASE
       Wires up the toast button, progress slider and grid visualiser.
       (Modal / accordion / carousel are fully declarative — no JS needed.)
       ===================================================================== */
    const initBootstrapDemos = () => {

        /* --- Toast --- */
        const toastBtn = $('toastBtn');
        const toastEl  = $('demoToast');
        if (toastBtn && toastEl && window.bootstrap) {
            const toast = new bootstrap.Toast(toastEl, { delay: 2800 });
            toastBtn.addEventListener('click', () => toast.show());
        }

        /* --- Progress slider --- */
        const progRange = $('progRange');
        const progBar   = $('progBar');
        const progValue = $('progValue');
        if (progRange && progBar) {
            progRange.addEventListener('input', () => {
                const v = progRange.value;
                progBar.style.width = v + '%';
                progBar.setAttribute('aria-valuenow', v);
                progBar.textContent = v + '%';
                progValue.textContent = v;
            });
        }

        /* --- 12-column grid visualiser --- */
        const gridRange = $('gridCols');
        const gridRow   = $('gridVisRow');
        const gridVal   = $('gridColsVal');
        const gridCode  = $('gridVisCode');

        if (gridRange && gridRow) {
            const render = () => {
                const span  = +gridRange.value;
                const count = Math.floor(12 / span);
                const rem   = 12 - count * span;

                gridVal.textContent = span;
                gridRow.innerHTML   = '';

                for (let i = 0; i < count; i++) {
                    const col = document.createElement('div');
                    col.className   = 'g-col';
                    col.style.flex  = `0 0 ${(span / 12) * 100}%`;
                    col.textContent = `col-${span}`;
                    gridRow.appendChild(col);
                }
                if (rem > 0) {
                    const col = document.createElement('div');
                    col.className   = 'g-col g-col-leftover';
                    col.style.flex  = `0 0 ${(rem / 12) * 100}%`;
                    col.textContent = `col-${rem}`;
                    gridRow.appendChild(col);
                }
                gridCode.textContent = `<div class="col-12 col-md-${span}">…</div>`;
            };
            gridRange.addEventListener('input', render);
            render();
        }
    };


    /* =====================================================================
       DEMO 5 — JS MINI-APPS HUB  (Tab switcher + 3 mini apps)
       ===================================================================== */
    const initJsMiniApps = () => {
        const hub = qs('.js-hub');
        if (!hub) return;

        /* --- Tab switching --- */
        const tabs = qsa('.js-tab', hub);
        const apps = qsa('.js-app', hub);

        tabs.forEach((tab) => {
            tab.addEventListener('click', () => {
                tabs.forEach((t) => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
                apps.forEach((a) => a.classList.remove('active'));
                tab.classList.add('active');
                tab.setAttribute('aria-selected', 'true');
                $(tab.dataset.target)?.classList.add('active');
            });
        });

        /* =====================================
           5a. QUIZ
           ===================================== */
        const QUESTIONS = [
            { q: 'Which HTML tag is semantic?',
              options: ['<div>', '<article>', '<span>', '<b>'], answer: 1,
              explain: '<article> describes self-contained content; <div> and <span> are layout-only.' },
            { q: 'Which CSS property adds space *inside* an element?',
              options: ['margin', 'padding', 'border', 'gap'], answer: 1,
              explain: 'padding is inside the border; margin is outside.' },
            { q: 'Which Bootstrap class makes a column full-width on phones and one-third on large screens?',
              options: ['col-3 col-lg-12', 'col-12 col-lg-4', 'col-md-3', 'col-fluid'], answer: 1,
              explain: 'Mobile-first: col-12 is the base, col-lg-4 layers in at large breakpoints.' },
            { q: 'Which JavaScript keyword declares a value that cannot be reassigned?',
              options: ['var', 'let', 'const', 'static'], answer: 2,
              explain: 'const blocks reassignment (though objects can still be mutated).' },
            { q: 'What does the fetch() function return?',
              options: ['A string', 'A Promise', 'JSON', 'An XMLHttpRequest'], answer: 1,
              explain: 'fetch() returns a Promise that resolves to a Response object.' }
        ];

        const state = { idx: 0, score: 0, locked: false };

        const qNum   = $('quizQNum');
        const qTotal = $('quizQTotal');
        const qScore = $('quizScore');
        const qBar   = $('quizBar');
        const qText  = $('quizQuestion');
        const qOpts  = $('quizOptions');
        const qFb    = $('quizFeedback');
        const qNext  = $('quizNextBtn');
        const qReset = $('quizRestartBtn');

        qTotal.textContent = QUESTIONS.length;

        const renderQuiz = () => {
            state.locked = false;
            qFb.hidden  = true;
            qNext.hidden = true;

            const current = QUESTIONS[state.idx];
            qNum.textContent   = state.idx + 1;
            qScore.textContent = state.score;
            qBar.style.width   = `${((state.idx) / QUESTIONS.length) * 100}%`;
            qText.textContent  = current.q;

            qOpts.innerHTML = '';
            current.options.forEach((opt, i) => {
                const btn = document.createElement('button');
                btn.type      = 'button';
                btn.className = 'quiz-opt';
                btn.textContent = opt;
                btn.addEventListener('click', () => chooseQuiz(i, btn));
                qOpts.appendChild(btn);
            });
        };

        const chooseQuiz = (i, btnEl) => {
            if (state.locked) return;
            state.locked = true;

            const current = QUESTIONS[state.idx];
            const correct = i === current.answer;
            if (correct) state.score++;

            // Mark every button
            qsa('.quiz-opt', qOpts).forEach((b, idx) => {
                b.disabled = true;
                if (idx === current.answer) b.classList.add('correct');
                else if (b === btnEl)       b.classList.add('wrong');
            });

            qFb.hidden    = false;
            qFb.className = `quiz-feedback ${correct ? 'good' : 'bad'}`;
            qFb.innerHTML = correct
                ? `<i class="fa-solid fa-circle-check me-2" aria-hidden="true"></i><strong>Correct!</strong> ${current.explain}`
                : `<i class="fa-solid fa-circle-xmark me-2" aria-hidden="true"></i><strong>Not quite.</strong> ${current.explain}`;

            qScore.textContent = state.score;
            qBar.style.width = `${((state.idx + 1) / QUESTIONS.length) * 100}%`;

            if (state.idx < QUESTIONS.length - 1) {
                qNext.hidden = false;
                qNext.textContent = '';
                qNext.innerHTML = 'Next <i class="fa-solid fa-arrow-right ms-2" aria-hidden="true"></i>';
            } else {
                qNext.hidden = false;
                qNext.innerHTML = `Finish <i class="fa-solid fa-trophy ms-2" aria-hidden="true"></i>`;
            }
        };

        const finishQuiz = () => {
            const pct = Math.round((state.score / QUESTIONS.length) * 100);
            let emoji = '🏆', label = 'Outstanding!';
            if (pct < 60) { emoji = '💪'; label = 'Keep practising — you\'re close!'; }
            else if (pct < 80) { emoji = '👏'; label = 'Solid effort!'; }

            qText.textContent = `${emoji} Quiz complete — ${state.score} / ${QUESTIONS.length} (${pct}%)`;
            qOpts.innerHTML = '';
            qFb.hidden = false;
            qFb.className = 'quiz-feedback good';
            qFb.innerHTML = `<i class="fa-solid fa-medal me-2" aria-hidden="true"></i>${label}`;
            qNext.hidden = true;
        };

        qNext.addEventListener('click', () => {
            state.idx++;
            if (state.idx >= QUESTIONS.length) {
                finishQuiz();
            } else {
                renderQuiz();
            }
        });

        qReset.addEventListener('click', () => {
            state.idx = 0; state.score = 0; state.locked = false;
            renderQuiz();
        });

        renderQuiz();

        /* =====================================
           5b. CALCULATOR
           ===================================== */
        const calcExpr   = $('calcExpr');
        const calcResult = $('calcResult');
        const calcKeys   = $('calcKeys');

        let expr = '';

        /** Evaluate an arithmetic expression made of digits, dot and + − × ÷.
         *  Implemented by hand (no `eval`) to keep the demo safe. */
        const safeEval = (input) => {
            if (!input) return '0';
            // Whitelist characters
            if (!/^[\d+\-*/.\s]+$/.test(input)) return 'Error';

            const tokens = input.match(/(\d+\.?\d*|\.\d+|[+\-*/])/g);
            if (!tokens) return 'Error';

            // First pass: × and ÷
            const stack = [];
            for (let i = 0; i < tokens.length; i++) {
                const t = tokens[i];
                if (t === '*' || t === '/') {
                    const a = parseFloat(stack.pop());
                    const b = parseFloat(tokens[++i]);
                    if (Number.isNaN(a) || Number.isNaN(b)) return 'Error';
                    if (t === '/' && b === 0) return '∞';
                    stack.push(t === '*' ? a * b : a / b);
                } else {
                    stack.push(t);
                }
            }
            // Second pass: + and −
            let result = parseFloat(stack[0]);
            for (let i = 1; i < stack.length; i += 2) {
                const op = stack[i];
                const n  = parseFloat(stack[i + 1]);
                if (Number.isNaN(n)) return 'Error';
                result = op === '+' ? result + n : result - n;
            }
            // Trim long decimals
            return (Math.round(result * 1e10) / 1e10).toString();
        };

        const renderCalc = () => {
            calcExpr.textContent   = expr || '\u00A0';
            calcResult.textContent = safeEval(expr);
        };

        const pressKey = (val, act) => {
            if (act === 'clear') { expr = ''; }
            else if (act === 'back') { expr = expr.slice(0, -1); }
            else if (act === 'equals') {
                const r = safeEval(expr);
                expr = r === 'Error' || r === '∞' ? '' : r;
            } else if (val !== undefined) {
                // Prevent two operators in a row
                if ('+-*/'.includes(val) && '+-*/'.includes(expr.slice(-1))) {
                    expr = expr.slice(0, -1) + val;
                } else {
                    expr += val;
                }
            }
            renderCalc();
        };

        calcKeys.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;
            pressKey(btn.dataset.val, btn.dataset.act);
        });

        // Physical keyboard support — only when the Calculator tab is active.
        document.addEventListener('keydown', (e) => {
            const calcPane = $('appCalc');
            if (!calcPane?.classList.contains('active')) return;
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA') return;

            if (/^[0-9.]$/.test(e.key))      { pressKey(e.key); e.preventDefault(); }
            else if ('+-*/'.includes(e.key)) { pressKey(e.key); e.preventDefault(); }
            else if (e.key === 'Enter' || e.key === '=') { pressKey(undefined, 'equals'); e.preventDefault(); }
            else if (e.key === 'Backspace')  { pressKey(undefined, 'back'); e.preventDefault(); }
            else if (e.key === 'Escape')     { pressKey(undefined, 'clear'); e.preventDefault(); }
        });

        renderCalc();

        /* =====================================
           5c. STOPWATCH
           ===================================== */
        const watchDisplay = $('watchDisplay');
        const watchMs      = $('watchMs');
        const startBtn     = $('watchStart');
        const lapBtn       = $('watchLap');
        const resetBtn     = $('watchReset');
        const lapsList     = $('watchLaps');
        const lapsEmpty    = $('watchEmpty');

        let watchStart    = 0;
        let watchElapsed  = 0;
        let watchRaf      = null;
        let watchRunning  = false;
        const laps        = [];

        const pad = (n, w = 2) => String(n).padStart(w, '0');

        const formatTime = (ms) => {
            const totalSec = Math.floor(ms / 1000);
            const mm = pad(Math.floor(totalSec / 60));
            const ss = pad(totalSec % 60);
            const hh = pad(Math.floor((ms % 1000) / 10));
            return { display: `${mm}:${ss}.`, ms: hh };
        };

        const renderWatch = () => {
            const now = watchRunning ? performance.now() - watchStart + watchElapsed : watchElapsed;
            const t   = formatTime(now);
            // Replace text nodes without rebuilding the <span class="watch-ms">
            watchDisplay.firstChild.nodeValue = t.display;
            watchMs.textContent = t.ms;
            if (watchRunning) watchRaf = requestAnimationFrame(renderWatch);
        };

        const updateLapsUI = () => {
            lapsList.innerHTML = '';
            laps.forEach((lap, i) => {
                const li = document.createElement('li');
                const t  = formatTime(lap);
                li.innerHTML = `<span>Lap ${i + 1}</span><strong>${t.display}${t.ms}</strong>`;
                lapsList.appendChild(li);
            });
            lapsEmpty.hidden = laps.length > 0;
        };

        startBtn.addEventListener('click', () => {
            if (watchRunning) {
                // Pause
                watchElapsed += performance.now() - watchStart;
                watchRunning = false;
                cancelAnimationFrame(watchRaf);
                startBtn.innerHTML = '<i class="fa-solid fa-play me-2" aria-hidden="true"></i>Resume';
                lapBtn.disabled = true;
            } else {
                // Start / resume
                watchStart   = performance.now();
                watchRunning = true;
                renderWatch();
                startBtn.innerHTML = '<i class="fa-solid fa-pause me-2" aria-hidden="true"></i>Pause';
                lapBtn.disabled = false;
            }
        });

        lapBtn.addEventListener('click', () => {
            if (!watchRunning) return;
            const now = performance.now() - watchStart + watchElapsed;
            laps.push(now);
            updateLapsUI();
        });

        resetBtn.addEventListener('click', () => {
            watchRunning = false;
            cancelAnimationFrame(watchRaf);
            watchStart = 0;
            watchElapsed = 0;
            laps.length = 0;
            startBtn.innerHTML = '<i class="fa-solid fa-play me-2" aria-hidden="true"></i>Start';
            lapBtn.disabled = true;
            // Reset display
            watchDisplay.firstChild.nodeValue = '00:00.';
            watchMs.textContent = '00';
            updateLapsUI();
        });
    };


    /* ====================================================================
       BOOTSTRAP EVERY MODULE
       ==================================================================== */
    initHighlight();
    initThemeToggle();
    initScrollChrome();
    initSmoothScroll();
    initTypewriter();
    initReveals();
    initCopyButtons();

    initApiSimulator();
    initSemanticInspect();
    initCssPlayground();
    initBootstrapDemos();
    initJsMiniApps();

    // Console signature
    console.log(
        '%c👋 Welcome to Aayush Chaudhary\'s ePortfolio',
        'color:#2563eb;font-size:14px;font-weight:bold;'
    );
    console.log('CET138 Full Stack Development — Assignment 1 · bj20wf');
});
