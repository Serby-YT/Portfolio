/* Datele de contact, intr-un singur loc (2026-12-10). Ordinea de pe site:
   Instagram, apoi WhatsApp / telefon, emailul ULTIMUL. Instagram si emailul
   sunt scrise direct in HTML; WhatsApp si telefonul apar singure, pe toate
   paginile, de indata ce se completeaza aici (format international, fara +
   si spatii la whatsapp: '407xxxxxxxx'; telefon: '+40 7xx xxx xxx').
   availability.js citeste tot de aici. */
/* (2026-12-11) Fotografiile din hero pe telefon: „300px" ii spune browserului
   sa aleaga varianta de 1000px (~65 KB) in loc de originalul de 2000px
   (~250 KB) chiar si pe ecranele foarte clare — slideshow-ul schimba poza la
   fiecare 6 secunde. Pe calculator ramane 100vw (originalul). La fel in
   index.html, pe primul cadru. */
const HERO_SIZES = '(max-width: 600px) 300px, 100vw';

window.SITE_CONTACT = {
    instagram: 'serby.photo',
    whatsapp: '40763630193',
    phone: '+40 763 630 193',
    email: 'contact@serban-photo.com'
};

document.addEventListener('DOMContentLoaded', () => {
    /* 1. Cursorul personalizat a fost scos — folosim cursorul normal al
       sistemului, deci nu mai desenam punctul si cercul care il urmarea. */

    /* 2. Efectul magnetic: elementele se apropie usor de cursor la hover.
       Pe ecrane tactile nu are sens, deci il pornim doar unde exista un
       dispozitiv de indicare fin (mouse / trackpad). */
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (finePointer && !reduceMotion) {
        /* Doar butoanele si elementele marcate explicit .magnetic — nu fiecare
           link. Un gest intentionat citeste ca premium; totul care se misca sub
           cursor citeste ca zgomot. Forta e mai mica, iar revenirea are o mica
           amortizare, ca sa para "greu" / lichid, nu smucit. */
        /* Geometria memorata se invalideaza dintr-un SINGUR ascultator, nu
           din cate unul pentru fiecare element magnetic: pe prima pagina sunt
           21 de astfel de elemente, adica 21 de handlere chemate la fiecare
           eveniment de derulare, toate ca sa faca acelasi lucru. */
        const invalidators = [];
        const invalidateAll = () => { for (const fn of invalidators) fn(); };
        window.addEventListener('scroll', invalidateAll, { passive: true });
        window.addEventListener('resize', invalidateAll);

        document.querySelectorAll('.magnetic').forEach(el => {
            const strength = 0.2;
            const prev = el.style.transition;
            el.style.transition = (prev ? prev + ', ' : '') + 'transform 0.45s var(--ease-out-expo)';

            /* Masuram geometria O SINGURA DATA, la intrarea cursorului.
               getBoundingClientRect() in mousemove forteaza layout sincron la
               fiecare eveniment (de zeci de ori pe secunda) — degeaba, pentru
               ca dreptunghiul nu se schimba cat timp cursorul e inauntru. */
            let rect = null;
            let frame = 0;
            let pendingX = 0;
            let pendingY = 0;

            const apply = () => {
                frame = 0;
                el.style.transform = `translate(${pendingX}px, ${pendingY}px)`;
            };

            el.addEventListener('mouseenter', () => {
                rect = el.getBoundingClientRect();
            });

            el.addEventListener('mousemove', (e) => {
                if (!rect) rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                pendingX = x * strength;
                pendingY = y * strength;
                /* Un singur write pe cadru: evenimentele intermediare nu se
                   vad oricum. */
                if (!frame) frame = requestAnimationFrame(apply);
            });

            el.addEventListener('mouseleave', () => {
                if (frame) {
                    cancelAnimationFrame(frame);
                    frame = 0;
                }
                rect = null;
                el.style.transform = 'translate(0px, 0px)';
            });

            /* Daca pagina se deruleaza sau se redimensioneaza, geometria
               memorata nu mai e valabila — o recalculam la urmatorul mousemove. */
            invalidators.push(() => { rect = null; });
        });
    }

    /* 3. Scroll & Parallax */
    const nav = document.getElementById('main-navigation');
    const hasPresetDelay = (el) =>
        el.classList.contains('delay-1') || el.classList.contains('delay-2') || el.classList.contains('delay-3');
    const observer = new IntersectionObserver((entries, obs) => {
        // Elementele care intra in acelasi cadru primesc o mica intarziere in
        // cascada, ca sa curga unul dupa altul (max ~0.48s), nu toate deodata.
        const shown = entries.filter(e => e.isIntersecting);
        shown.forEach((entry, i) => {
            const el = entry.target;
            if (!reduceMotion && !hasPresetDelay(el) && !el.style.transitionDelay) {
                el.style.transitionDelay = (Math.min(i, 6) * 0.08) + 's';
            }
            el.classList.add('visible');
            /* Dupa ce intrarea s-a terminat, eliberam stratul de compozitie.
               transitionend se declanseaza o data pentru FIECARE proprietate:
               opacity termina la 0.8s, transform abia la 1.15s. Daca eliberam
               la primul eveniment, scoatem elementul de pe stratul de
               compozitie in timp ce inca se misca. */
            if (reduceMotion) {
                // Fara transform de asteptat: eliberam imediat.
                el.classList.add('is-settled');
            } else {
                const settle = (e) => {
                    /* transitionend urca din copii: o placa .fade-in contine o
                       imagine cu propria tranzitie de transform (1.3s la hover).
                       Fara verificarea asta, un hover devreme ar "aseza"
                       elementul inainte sa-si termine intrarea. */
                    if (e.target !== el) return;
                    if (e.propertyName !== 'transform') return;
                    el.classList.add('is-settled');
                    el.removeEventListener('transitionend', settle);
                };
                el.addEventListener('transitionend', settle);
                /* Plasa de siguranta: daca transitionend nu ajunge niciodata
                   (element ascuns, tranzitie anulata), eliberam oricum dupa
                   durata maxima (1.15s) + intarzierea din cascada (~0.48s). */
                window.setTimeout(() => {
                    el.classList.add('is-settled');
                    el.removeEventListener('transitionend', settle);
                }, 1600);
            }
            obs.unobserve(el); // o data aparut, nu-l mai urmarim
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    window.observer = observer;
    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

    /* Plasa de siguranta: continutul deja vizibil la incarcare apare imediat,
       chiar daca observer-ul intarzie prima notificare. Asa nu ramane niciodata
       o sectiune goala sus in pagina. (Placile de galerie se adauga mai tarziu
       si sunt gestionate tot de observer, deci nu le atingem aici.) */
    requestAnimationFrame(() => {
        document.querySelectorAll('.fade-in:not(.visible)').forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.top < window.innerHeight * 0.9 && r.bottom > 0) {
                el.classList.add('visible');
                observer.unobserve(el);
            }
        });
    });

    /* Scriem in DOM doar cand starea chiar se schimba, nu la fiecare eveniment. */
    let navScrolled = false;
    window.addEventListener('scroll', () => {
        const shouldScroll = window.scrollY > 50;
        if (shouldScroll === navScrolled) return;
        navScrolled = shouldScroll;
        nav.classList.toggle('scrolled', shouldScroll);
    }, { passive: true });

    /* 3b. Count-up pentru cifrele din secțiunea Statistici */
    const counters = document.querySelectorAll('.stat-number[data-count]');
    if (counters.length) {
        const runCounter = (el) => {
            const target = parseInt(el.dataset.count, 10);
            const suffix = el.dataset.suffix || '';
            const duration = 1600;
            const start = performance.now();
            const tick = (now) => {
                const progress = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3); // frânare lina la final
                el.textContent = Math.round(target * eased).toLocaleString('ro-RO') + suffix;
                if (progress < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
        };

        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !entry.target.dataset.counted) {
                    entry.target.dataset.counted = 'true';
                    runCounter(entry.target);
                }
            });
        }, { threshold: 0.4 });

        counters.forEach(el => counterObserver.observe(el));
    }

    /* 3c. Comutator de tema (clar/inchis).
       Tema initiala e deja aplicata de scriptul inline din <head>, ca sa nu
       apara un flash de culoare gresita inainte de randare. */
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', next);
            try { localStorage.setItem('siteTheme', next); } catch (e) { /* mod privat */ }
        });
    }
    // Daca utilizatorul nu a ales manual, urmam setarea sistemului si cand se schimba
    if (window.matchMedia) {
        window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
            let saved = null;
            try { saved = localStorage.getItem('siteTheme'); } catch (err) { /* ignoram */ }
            if (!saved) document.documentElement.setAttribute('data-theme', e.matches ? 'light' : 'dark');
        });
    }

    /* 3c2. Notificare cookie-uri — pur informativa, nu blocheaza nimic.
       Site-ul nu seteaza cookie-uri de analiza/marketing, deci nu exista o
       alegere reala de facut; aratam doar ce se intampla si un link catre
       detalii. Odata inchisa, ramane inchisa (localStorage), pe orice pagina. */
    const cookieNotice = document.getElementById('cookieNotice');
    if (cookieNotice) {
        let dismissed = false;
        try { dismissed = localStorage.getItem('cookieNoticeDismissed') === 'true'; } catch (e) { /* mod privat */ }

        if (!dismissed) {
            cookieNotice.hidden = false;
            const showNotice = () => cookieNotice.classList.add('visible');
            const hero = document.querySelector('.landing-hero');
            if (hero && 'IntersectionObserver' in window) {
                // Pe pagina cu hero, textul si butoanele stau jos, exact unde ar
                // aparea si notificarea — asteptam sa deruleze dincolo de hero
                // (sau, oricum, dupa cateva secunde, ca sa nu ramana ascunsa
                // la nesfarsit daca nu deruleaza deloc).
                const heroObserver = new IntersectionObserver((entries) => {
                    if (entries[0].intersectionRatio < 0.6) {
                        showNotice();
                        heroObserver.disconnect();
                    }
                }, { threshold: [0, 0.6] });
                heroObserver.observe(hero);
                setTimeout(showNotice, 6000);
            } else {
                // Mica intarziere, ca sa nu concureze cu intrarea continutului.
                setTimeout(showNotice, 1400);
            }
        }

        const cookieAccept = document.getElementById('cookieAccept');
        if (cookieAccept) {
            cookieAccept.addEventListener('click', () => {
                cookieNotice.classList.remove('visible');
                try { localStorage.setItem('cookieNoticeDismissed', 'true'); } catch (e) { /* mod privat */ }
                setTimeout(() => { cookieNotice.hidden = true; }, 500);
            });
        }
    }

    /* 3c3. Pagini de text simplu (Politica de Confidentialitate): continutul
       lung, cu paragrafe si liste, e mai usor de intretinut ca doua blocuri
       intregi RO/EN (nu zeci de chei data-i18n), comutate dupa limba curenta. */
    const legalBlocks = document.querySelectorAll('.legal-lang');
    if (legalBlocks.length && window.SiteI18n) {
        const applyLegalLang = () => {
            const lang = window.SiteI18n.lang;
            legalBlocks.forEach(el => {
                el.classList.toggle('active', el.getAttribute('data-lang') === lang);
            });
        };
        applyLegalLang();
        document.addEventListener('sitelanguagechange', applyLegalLang);
    }

    /* Coloane explicite pentru orice galerie de fotografii (portofoliu SI
       colectii) — nu doar cele mici. Multicol cu o latime-hint (320px) lasa
       browserul sa aleaga cate coloane foloseste, iar balance-ul CSS poate
       alege mai putine decat ar incape, lasand gol vizibil pe ecrane late.
       Calculam explicit cate coloane incap in latimea reala a containerului —
       dar plafonate la MAX_COLS, ca pe monitoare foarte late sa nu ajunga la
       10+ coloane inguste (fotografiile deveneau minuscule). Peste plafon,
       poze in plus inseamna mai multe RANDURI, nu coloane mai inguste. */
    const MAX_GALLERY_COLS = 4;

    /* Ordinea de citire e pe RANDURI, nu pe coloane. CSS `columns` umplea
       intai toata coloana 1 de sus in jos, apoi coloana 2 — 8 poze adaugate
       impreuna ajungeau toate una sub alta in prima coloana. Acum fiecare
       fotografie, in ordinea din manifest, merge in coloana cea mai SCURTA
       (inaltimea se stie din w/h, fara sa asteptam incarcarea), deci pozele
       vecine in lista stau una langa alta pe acelasi rand, ca o poveste,
       si coloanele raman tot echilibrate (masonry).

       Apelantul adauga .gallery-item direct in container, apoi cheama
       functia; la redimensionare o cheama din nou si refolosim lista
       pastrata, fiindca atunci copiii directi sunt coloanele, nu pozele. */
    window.applyGalleryCols = (container, count) => {
        const direct = [...container.children].filter(el => el.classList.contains('gallery-item'));
        if (direct.length) container._galleryItems = direct;
        const items = container._galleryItems || [];
        if (!count || !items.length) return;

        const width = container.getBoundingClientRect().width || window.innerWidth;
        const targetCols = Math.max(1, Math.min(MAX_GALLERY_COLS, Math.round(width / 320)));
        const cols = Math.min(targetCols, count);
        // Pe telefon bara de adrese declanseaza `resize` la fiecare derulare —
        // daca numarul de coloane e acelasi, asezarea e deja corecta.
        if (!direct.length && container._galleryCols === cols) return;
        container._galleryCols = cols;

        const columns = [];
        const heights = [];
        for (let c = 0; c < cols; c++) {
            const col = document.createElement('div');
            col.className = 'gallery-col';
            columns.push(col);
            heights.push(0);
        }
        items.forEach(item => {
            const ratio = parseFloat(item.dataset.ratio) || 1.25;
            let c = 0;
            // Toleranta mica: la inaltimi aproape egale ramane coloana din stanga.
            for (let k = 1; k < cols; k++) if (heights[k] < heights[c] - 0.02) c = k;
            columns[c].appendChild(item);
            heights[c] += ratio + 0.02;
        });
        container.replaceChildren(...columns);
    };

    /* Antetul mare de deasupra unei galerii — coperta pe aproape tot ecranul,
       cu numarul de fotografii si numele scrise jos. Il folosesc si
       portofoliul, si colectiile, deci sta aici, intr-un singur loc: logica
       de carusel (si oprirea intervalului) e partea usor de gresit daca ar
       exista in doua copii.

       Intoarce { el, stop }. Apelantul TREBUIE sa cheme stop() inainte sa
       arunce elementul, altfel ramane un interval care lucreaza pe noduri
       scoase din pagina. */
    window.buildGalleryLead = ({ files, label, countText, rotate }) => {
        const lead = document.createElement('div');
        lead.className = 'category-lead fade-in';

        let timer = null;
        let advance = null;
        const pause = () => { if (timer !== null) { clearInterval(timer); timer = null; } };
        const resume = () => { if (timer === null && advance) timer = setInterval(advance, 5000); };
        /* Un tab ascuns care tot schimba fotografii pe tot ecranul consuma
           decodare degeaba si te intampina la revenire in mijlocul unui fade. */
        const onVisibility = () => { if (document.hidden) pause(); else resume(); };
        document.addEventListener('visibilitychange', onVisibility);
        const stop = () => {
            pause();
            advance = null;
            document.removeEventListener('visibilitychange', onVisibility);
        };

        const reduced = window.matchMedia
            && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const srcsetFor = (file) =>
            `/assets/${file.replace(/\.webp$/, '_sm.webp')} 1000w, /assets/${file} 2000w`;

        if (rotate && files.length > 1 && !reduced) {
            const carousel = document.createElement('div');
            carousel.className = 'category-lead-carousel';

            const slides = [];
            const mkSlide = (file, eager) => {
                const slide = document.createElement('div');
                slide.className = 'hero-slide';
                const img = document.createElement('img');
                img.src = `/assets/${file}`;
                img.srcset = srcsetFor(file);
                img.sizes = '100vw';
                img.alt = '';
                img.loading = eager ? 'eager' : 'lazy';
                img.decoding = 'async';
                slide.appendChild(img);
                return slide;
            };

            /* DOUA straturi, nu cate unul pentru fiecare fotografie. Cadrele
               sunt pe tot ecranul, deci fiecare se decodeaza la ~23 MB de
               bitmap; cu 7 fotografii tinute simultan in pagina inseamna ~160
               MB de textura care stau acolo degeaba, plus un strat de
               compozitie in plus pentru fiecare (au filtru). Rotim doua
               straturi si le schimbam sursa — 2 fotografii vii in loc de 7. */
            const front = mkSlide(files[0], true);
            front.classList.add('active');
            const back = mkSlide(files[1], false);
            carousel.appendChild(front);
            carousel.appendChild(back);
            slides.push(front, back);
            lead.appendChild(carousel);

            const setSlideFile = (slide, file) => {
                const img = slide.querySelector('img');
                if (img.dataset.file === file) return;
                img.dataset.file = file;
                img.src = `/assets/${file}`;
                img.srcset = srcsetFor(file);
            };
            front.querySelector('img').dataset.file = files[0];
            back.querySelector('img').dataset.file = files[1];

            /* Rotatia porneste abia dupa ce pagina s-a asezat: al doilea cadru
               nu trebuie sa se bata pe banda cu primul, care e vizibil. */
            const build = () => {
                // Intre timp s-a putut schimba tab-ul: nu porni pe un antet scos din pagina.
                if (!carousel.isConnected) return;
                let shown = 0;      // indicele fotografiei vizibile in `files`
                let cur = 0;        // care dintre cele doua straturi e in fata
                advance = () => {
                    const nextIdx = (shown + 1) % files.length;
                    const incoming = slides[1 - cur];
                    // Stratul din spate e invizibil de 5s: putem sa-i schimbam
                    // sursa fara sa se vada nimic.
                    setSlideFile(incoming, files[nextIdx]);
                    incoming.classList.add('active');
                    slides[cur].classList.remove('active');
                    cur = 1 - cur;
                    shown = nextIdx;
                };
                pause();
                if (!document.hidden) resume();
            };
            if (window.requestIdleCallback) requestIdleCallback(build, { timeout: 2000 });
            else setTimeout(build, 300);
        } else {
            const img = document.createElement('img');
            img.className = 'category-lead-img';
            // Antetul e deasupra pliului: se incarca imediat, nu lazy.
            img.loading = 'eager';
            img.decoding = 'async';
            img.src = `/assets/${files[0]}`;
            img.srcset = srcsetFor(files[0]);
            img.sizes = '100vw';
            img.alt = label;
            lead.appendChild(img);
        }

        const scrim = document.createElement('div');
        scrim.className = 'category-lead-scrim';
        lead.appendChild(scrim);

        const copy = document.createElement('div');
        copy.className = 'category-lead-copy';
        const count = document.createElement('div');
        count.className = 'category-lead-count';
        count.textContent = countText;
        const name = document.createElement('h2');
        name.className = 'category-lead-name';
        name.textContent = label;
        copy.appendChild(count);
        copy.appendChild(name);
        lead.appendChild(copy);

        return { el: lead, stop };
    };

    /* 3d0. Un singur fetch de manifest pe pagina, refolosit de carusel si placi */
    const fetchManifest = (() => {
        let promise = null;
        return () => {
            if (!promise) {
                // Bustam cache-ul o data la 5 minute, nu la fiecare incarcare de pagina —
                // altfel browserul nu poate refolosi niciodata manifestul din cache.
                const cacheBucket = Math.floor(Date.now() / 300000);
                promise = fetch(`/assets/manifest.json?v=${cacheBucket}`)
                    .then(r => r.ok ? r.json() : {})
                    .catch(() => ({}));
            }
            return promise;
        };
    })();

    /* 3d1. Caruselul de pe landing: fotografiile din colectia "Hero" (gestionata
       din admin) se rotesc pe tot ecranul, cate una la ~5 secunde. Colectia
       "Hero" nu apare public in pagina de Colectii — e doar sursa caruselului.
       Daca e goala, ramane fotografia clasica hero.webp.
       Prima poza e deja randata static in index.html (pentru LCP — Lighthouse
       vrea elementul insusi descoperibil din HTML, nu doar un preload), plus
       un onerror inline care sare pe hero.webp instant daca fisierul lipseste.
       Aici NU o recream — dar o SINCRONIZAM mereu cu manifestul real: daca
       poza randata static a fost stearsa/schimbata din admin intre timp (nu
       mai coincide cu prima poza din colectia Hero, sau pur si simplu nu s-a
       incarcat), ii inlocuim src/srcset cu poza corecta, curenta. Asa nu mai
       trebuie sa tinem manual un nume de fisier sincronizat intre cod si admin. */
    const loadHeroCarousel = async () => {
        const wrap = document.getElementById('heroCarousel');
        if (!wrap) return;

        const manifest = await fetchManifest();
        const heroGallery = (manifest.galleries || []).find(g => g.name === 'Hero');
        // Fotografiile din colectia "Hero" trec prin pipeline-ul de optimizare si
        // au mereu o varianta "_sm" (verificat); fallback-ul static hero.webp nu are,
        // deci ii dam srcset doar celor din manifest.
        const files = (heroGallery && heroGallery.photos && heroGallery.photos.length)
            ? heroGallery.photos.map(f => ({ src: `/assets/${f}`, hasSmall: true }))
            : [{ src: '/assets/hero.webp', hasSmall: false }];

        const existingSlide = wrap.querySelector('.hero-slide');
        const slides = existingSlide ? [existingSlide] : [];
        let startIndex = 0;

        if (existingSlide && files[0]) {
            const img = existingSlide.querySelector('img');
            const wantsFirst = files[0];
            const isStale = img && img.getAttribute('src') !== wantsFirst.src;
            const failedToLoad = img && img.complete && img.naturalWidth === 0;
            if (img && (isStale || failedToLoad)) {
                img.src = wantsFirst.src;
                if (wantsFirst.hasSmall) {
                    img.srcset = `${wantsFirst.src.replace(/\.webp$/, '_sm.webp')} 1000w, ${wantsFirst.src} 2000w`;
                    img.sizes = HERO_SIZES;
                } else {
                    img.removeAttribute('srcset');
                    img.removeAttribute('sizes');
                }
            }
            startIndex = 1; // primul fisier e mereu acoperit de slide-ul static, corectat sau nu
        }

        /* Restul fotografiilor din hero se construiesc DUPA load.
           loading="lazy" nu ajuta aici: caruselul acopera tot ecranul, deci
           toate cadrele sunt "in viewport" si browserul le descarca imediat —
           ~270 KB care se bateau pe banda cu chiar imaginea LCP. Primul cadru
           e deja in HTML, asa ca nu se vede nicio diferenta la incarcare. */
        /* Un SINGUR strat in plus, nu cate unul pentru fiecare fotografie.
           Caruselul e pe tot ecranul, deci fiecare cadru se decodeaza la ~23 MB
           de bitmap; tinute toate odata inseamna sute de MB de textura si cate
           un strat de compozitie pentru fiecare. Alternam doua straturi si le
           schimbam sursa. */
        const applyFile = (slide, file) => {
            const img = slide.querySelector('img');
            if (img.dataset.file === file.src) return;
            img.dataset.file = file.src;
            img.src = file.src;
            if (file.hasSmall) {
                // Varianta redusa pe mobil — la fel ca la placile de categorie,
                // ca fotografia din hero (LCP) sa nu descarce inutil originalul.
                img.srcset = `${file.src.replace(/\.webp$/, '_sm.webp')} 1000w, ${file.src} 2000w`;
                img.sizes = HERO_SIZES;
            } else {
                img.removeAttribute('srcset');
                img.removeAttribute('sizes');
            }
        };

        const buildRestOfSlides = () => {
            if (slides.length > 1) return;
            const slide = document.createElement('div');
            slide.className = 'hero-slide';
            const img = document.createElement('img');
            img.alt = '';
            img.loading = 'lazy';
            img.decoding = 'async';
            slide.appendChild(img);
            applyFile(slide, files[startIndex % files.length]);
            wrap.appendChild(slide);
            slides.push(slide);
            if (existingSlide) {
                const firstImg = existingSlide.querySelector('img');
                if (firstImg) firstImg.dataset.file = files[0].src;
            }
        };

        /* (2026-12-11) Lumina din hero: culoarea fotografiei vizibile, masurata
           pe o miniatura de 12x12 (pixelii foarte inchisi/deschisi conteaza
           putin), adusa la o luminozitate egala ca stralucirea sa fie la fel de
           discreta pe orice cadru. styles.css o foloseste sub hero (#categorii). */
        const tintCache = new Map();
        const tintOf = (img) => {
            const key = img.currentSrc || img.src;
            if (tintCache.has(key)) return tintCache.get(key);
            let out = null;
            try {
                const N = 12;
                const c = document.createElement('canvas');
                c.width = c.height = N;
                const ctx = c.getContext('2d', { willReadFrequently: true });
                ctx.drawImage(img, 0, 0, N, N);
                const d = ctx.getImageData(0, 0, N, N).data;
                let r = 0, g = 0, b = 0, w = 0;
                for (let i = 0; i < d.length; i += 4) {
                    const R = d[i], G = d[i + 1], B = d[i + 2];
                    const mx = Math.max(R, G, B), mn = Math.min(R, G, B);
                    const l = (mx + mn) / 2;
                    const wt = 0.1 + ((mx - mn) / 255) * (l > 25 && l < 235 ? 1 : 0.15);
                    r += R * wt; g += G * wt; b += B * wt; w += wt;
                }
                r /= w * 255; g /= w * 255; b /= w * 255;
                const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
                let h = 0;
                const dlt = mx - mn;
                if (dlt) {
                    if (mx === r) h = ((g - b) / dlt) % 6;
                    else if (mx === g) h = (b - r) / dlt + 2;
                    else h = (r - g) / dlt + 4;
                    h = Math.round(h * 60 + 360) % 360;
                }
                const l0 = (mx + mn) / 2;
                const s0 = dlt ? dlt / (1 - Math.abs(2 * l0 - 1)) : 0;
                const sat = Math.round(Math.min(0.7, Math.max(0.18, s0 * 1.25)) * 100);
                out = `hsl(${h} ${sat}% 52%)`;
            } catch (e) { out = null; }
            tintCache.set(key, out);
            return out;
        };
        const setTint = (img) => {
            const apply = () => {
                const t = img.naturalWidth ? tintOf(img) : null;
                if (t) document.documentElement.style.setProperty('--hero-tint', t);
            };
            if (img.complete && img.naturalWidth) apply();
            else img.addEventListener('load', apply, { once: true });
        };
        if (existingSlide && existingSlide.querySelector('img')) setTint(existingSlide.querySelector('img'));

        // Cu reduced-motion activat sau o singura fotografie, nu rotim
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (files.length < 2 || reduced) return;

        const whenIdle = (fn) => {
            const go = () => (window.requestIdleCallback
                ? requestIdleCallback(fn, { timeout: 2000 })
                : setTimeout(fn, 200));
            if (document.readyState === 'complete') go();
            else window.addEventListener('load', go, { once: true });
        };

        let shown = 0;   // indicele fotografiei vizibile in `files`
        let cur = 0;     // care dintre cele doua straturi e in fata

        /* Trecerea fara "flash" (2026-12-10). Doua cauze vechi:
           1) fotografia noua primea sursa chiar in clipa in care incepea sa
              apara, deci se estompa un cadru inca neincarcat (negru);
           2) cele doua straturi se estompau simultan, deci la mijloc se vedea
              fundalul intunecat.
           Acum: asteptam decode() pe fotografia noua, ea apare PESTE cea veche,
           iar cea veche ramane opaca dedesubt (.is-under) pana la final. Apoi
           stratul ascuns primeste deja urmatoarea fotografie, cu ~6s inainte. */
        const FADE_MS = 1800;
        let busy = false;
        const advance = async () => {
            if (busy) return;
            busy = true;
            const nextIdx = (shown + 1) % files.length;
            const incoming = slides[1 - cur];
            const outgoing = slides[cur];
            applyFile(incoming, files[nextIdx]);
            const img = incoming.querySelector('img');
            try {
                if (img.decode) await img.decode();
            } catch (e) {
                busy = false; // inca nu s-a incarcat: incercam la urmatorul tic
                return;
            }
            outgoing.classList.add('is-under');
            outgoing.classList.remove('active');
            incoming.classList.add('active');
            setTint(img);
            cur = 1 - cur;
            shown = nextIdx;
            // Stratul vechi se elibereaza abia cand cel nou a ajuns COMPLET
            // vizibil (transitionend), nu dupa un timp fix — pe un telefon lent
            // trecerea poate intarzia. Timer-ul e doar plasa de siguranta.
            let done = false;
            const finish = () => {
                if (done) return;
                done = true;
                incoming.removeEventListener('transitionend', onEnd);
                outgoing.classList.remove('is-under');
                // ascuns acum: il pregatim pentru urmatoarea trecere
                applyFile(outgoing, files[(shown + 1) % files.length]);
                busy = false;
            };
            const onEnd = (e) => { if (e.propertyName === 'opacity') finish(); };
            incoming.addEventListener('transitionend', onEnd);
            setTimeout(finish, FADE_MS + 1500);
        };

        let timer = null;
        const startRotation = () => {
            if (timer === null) timer = setInterval(advance, 6000);
        };

        whenIdle(() => {
            buildRestOfSlides();
            if (slides.length < 2) return;
            startRotation();
        });

        /* Un tab ascuns care tot schimba fotografii pe tot ecranul consuma
           decodare degeaba si te intampina la revenire in mijlocul unui fade. */
        document.addEventListener('visibilitychange', () => {
            clearInterval(timer);
            timer = null;
            if (!document.hidden && slides.length > 1) startRotation();
        });
    };
    loadHeroCarousel();

    /* 3d2. Fasia de coperti din banda "Colectii" — pana la 4 coperti de colectii
       reale, ca fundal. Colectia interna "Hero" si cele goale sunt excluse. */
    const loadBandPhotos = async () => {
        const strip = document.getElementById('bandPhotos');
        if (!strip) return;

        const manifest = await fetchManifest();
        const covers = (manifest.galleries || [])
            .filter(g => g.name !== 'Hero' && g.cover && g.photos && g.photos.length)
            .slice(0, 4)
            .map(g => g.cover);

        if (!covers.length) return; // fara coperti lasam fundalul simplu

        // Numarul de coloane il decide CSS-ul (grid-auto-flow: column), ca sa
        // poata fi schimbat din media query pe telefon — un stil inline aici
        // ar bate regula de mobil.
        strip.innerHTML = '';
        covers.forEach(file => {
            const img = document.createElement('img');
            img.loading = 'lazy';
            img.decoding = 'async';
            img.alt = '';
            img.src = `/assets/${file.replace(/\.webp$/, '_sm.webp')}`;
            strip.appendChild(img);
        });
    };
    loadBandPhotos();

    /* 3d3. Fundalul benzii "Video" — bucla din showreel, muta. Daca reel-ul
       nu e definit in manifest, cadem pe coperta primului proiect video; daca
       nici aceea nu exista, banda ramane pe fundalul simplu. */
    const loadVideoBand = async () => {
        const strip = document.getElementById('bandVideo');
        if (!strip) return;

        const manifest = await fetchManifest();
        const reel = manifest.videoReel;
        const firstProject = (manifest.videoProjects || []).find(p => p.cover);

        const reduced = window.matchMedia
            && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (reel && reel.file && !reduced) {
            const v = document.createElement('video');
            v.muted = true;
            v.loop = true;
            v.playsInline = true;
            v.preload = 'none';
            if (reel.poster) v.poster = `/assets/${reel.poster}`;

            // Sursa se pune abia cand banda ajunge pe ecran — altfel bucla se
            // descarca odata cu pagina, inaintea fotografiilor care conteaza.
            const io = new IntersectionObserver((entries, obs) => {
                entries.forEach(e => {
                    if (!e.isIntersecting) return;
                    v.src = `/assets/${reel.file}`;
                    v.play().catch(() => { });
                    obs.disconnect();
                });
            }, { rootMargin: '200px' });
            io.observe(strip);

            strip.appendChild(v);
            return;
        }

        const poster = (reel && reel.poster) || (firstProject && firstProject.cover);
        if (!poster) return;
        const img = document.createElement('img');
        img.loading = 'lazy';
        img.decoding = 'async';
        img.alt = '';
        img.src = `/assets/${poster}`;
        strip.appendChild(img);
    };
    loadVideoBand();

    /* 3d4. Punctele de intrare spre Video (link in nav, buton in hero, banda)
       stau ascunse pana cand manifestul chiar are un proiect video. Asa putem
       urca codul pe site inainte sa existe filmari, fara ca vizitatorul sa dea
       peste o pagina goala. Cand apare primul proiect, "Acasa" se retrage din
       nav ca sa ramana doua linkuri pe fiecare parte. */
    const gateVideoEntryPoints = async () => {
        const entries = document.querySelectorAll('[data-video-entry]');
        if (!entries.length) return;

        let hasVideo = false;
        try {
            const manifest = await fetchManifest();
            hasVideo = (manifest.videoProjects || []).some(p => p && p.slug && p.cover);
        } catch (e) {
            // Fara manifest lasam totul ascuns — starea sigura e site-ul de azi.
            return;
        }
        if (!hasVideo) return;

        entries.forEach(el => el.removeAttribute('hidden'));
        document.querySelectorAll('[data-video-hides]').forEach(el => el.setAttribute('hidden', ''));
    };
    gateVideoEntryPoints();

    /* 3d. Placile de categorie de pe landing — fiecare duce in portofoliu,
       direct pe categoria ei (portfolio.html?cat=...). */
    const loadCategoryTiles = async () => {
        const grid = document.getElementById('categoryGrid');
        if (!grid) return;

        const manifest = await fetchManifest();
        if (!manifest.sections) return;

        const sections = manifest.sections || [];
        const photos = manifest.photos || [];

        /* Filmele intra in aceeasi grila (2026-12-10): cate o placa pentru
           fiecare tip din video.html (Nunți, Evenimente, Proiecte), cu bucla
           primului proiect care are una. Placile se alterneaza foto / film. */
        const projects = (manifest.videoProjects || []).filter(p => p && p.slug && p.cover);
        // Filmele de eveniment (ce vinde) inaintea proiectelor personale
        const FIRST = ['Nunți', 'Evenimente'];
        const kinds = [...new Set(projects.map(p => p.kind).filter(Boolean))]
            .sort((a, b) => (FIRST.indexOf(a) + 1 || 99) - (FIRST.indexOf(b) + 1 || 99));

        const T = (key, fallback) => (window.SiteI18n ? window.SiteI18n.t(key) : fallback);
        const reduced = window.matchMedia
            && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        /* O singura observare pentru toate buclele: pornesc doar cat sunt pe
           ecran si se opresc cand ies — trei videoclipuri care merg degeaba in
           fundal ar manca bateria telefonului. Sursa se pune abia la prima
           aparitie, ca sa nu se descarce odata cu pagina. */
        const loopObserver = ('IntersectionObserver' in window) ? new IntersectionObserver(entries => {
            entries.forEach(e => {
                const v = e.target;
                if (e.isIntersecting) {
                    if (!v.src && v.dataset.src) v.src = v.dataset.src;
                    v.play().then(() => v.classList.add('is-playing')).catch(() => { });
                } else if (!v.paused) {
                    v.pause();
                }
            });
        }, { threshold: 0.25 }) : null;

        const makeTile = ({ href, cover, srcset, label, countText, loop, isFilm, eager, delay }) => {
            const tile = document.createElement('a');
            tile.className = 'category-tile fade-in' + (isFilm ? ' is-film' : '') + (delay ? ` ${delay}` : '');
            tile.href = href;

            const img = document.createElement('img');
            img.loading = eager ? 'eager' : 'lazy';
            img.decoding = 'async';
            img.src = cover;
            if (srcset) {
                img.srcset = srcset;
                img.sizes = '(max-width: 900px) 50vw, 33vw';
            }
            img.alt = label;
            tile.appendChild(img);

            if (loop && !reduced && loopObserver) {
                const v = document.createElement('video');
                v.className = 'category-tile-loop';
                v.muted = true;
                v.loop = true;
                v.playsInline = true;
                v.setAttribute('playsinline', '');
                v.preload = 'none';
                v.setAttribute('aria-hidden', 'true');
                v.dataset.src = loop;
                tile.appendChild(v);
                loopObserver.observe(v);
            }

            const scrim = document.createElement('div');
            scrim.className = 'category-tile-scrim';
            tile.appendChild(scrim);

            if (isFilm) {
                const badge = document.createElement('div');
                badge.className = 'category-tile-play';
                badge.setAttribute('aria-hidden', 'true');
                tile.appendChild(badge);
            }

            const labelBox = document.createElement('div');
            labelBox.className = 'category-tile-label';
            const count = document.createElement('div');
            count.className = 'category-tile-count';
            count.textContent = countText;
            const name = document.createElement('h3');
            name.className = 'category-tile-name';
            name.textContent = label;
            labelBox.appendChild(count);
            labelBox.appendChild(name);
            tile.appendChild(labelBox);
            return tile;
        };

        const render = () => {
            if (loopObserver) loopObserver.disconnect(); // la schimbarea limbii placile se refac
            grid.innerHTML = '';
            const photoTiles = [];
            sections.forEach(section => {
                const inSection = photos.filter(p => p.section === section);
                if (!inSection.length) return; // fara fotografii nu desenam placa
                // Thumbnail-ul ales din admin (steluta); daca nu e setat sau nu mai
                // e valabil, cadem pe prima poza din sectiune, ca pana acum.
                const chosen = (manifest.section_covers || {})[section];
                const cover = inSection.find(p => p.file === chosen) || inSection[0];
                const word = T(inSection.length === 1 ? 'collections.count.one' : 'collections.count.many',
                    inSection.length === 1 ? 'fotografie' : 'fotografii');
                photoTiles.push({
                    href: `portfolio.html?cat=${encodeURIComponent(section)}`,
                    cover: `/assets/${cover.file}`,
                    srcset: `/assets/${cover.file.replace(/\.webp$/, '_sm.webp')} 1000w, /assets/${cover.file} 2000w`,
                    label: window.SiteI18n ? window.SiteI18n.dataName(section) : section,
                    countText: `${inSection.length} ${word}`,
                });
            });

            const filmTiles = kinds.map(kind => {
                const inKind = projects.filter(p => p.kind === kind);
                const lead = inKind.find(p => p.loop) || inKind[0];
                const word = T(inKind.length === 1 ? 'work.film.one' : 'work.film.many',
                    inKind.length === 1 ? 'film' : 'filme');
                return {
                    href: `video.html?k=${encodeURIComponent(kind)}`,
                    cover: `/assets/${lead.cover}`,
                    // (2026-12-11) varianta mica a copertii exista pentru fiecare film —
                    // pe telefon coperta mare (pana la 300 KB) era degeaba
                    srcset: /\.webp$/.test(lead.cover)
                        ? `/assets/${lead.cover.replace(/\.webp$/, '_sm.webp')} 1000w, /assets/${lead.cover} 2000w`
                        : null,
                    loop: lead.loop ? `/assets/${lead.loop}` : null,
                    label: window.SiteI18n ? window.SiteI18n.dataName(kind) : kind,
                    countText: `${inKind.length} ${word}`,
                    isFilm: true,
                };
            });

            // foto, film, foto, film... — ce ramane se adauga la sfarsit
            const ordered = [];
            for (let i = 0; i < Math.max(photoTiles.length, filmTiles.length); i++) {
                if (photoTiles[i]) ordered.push(photoTiles[i]);
                if (filmTiles[i]) ordered.push(filmTiles[i]);
            }

            ordered.forEach((t, i) => {
                // (2026-12-11) niciuna eager: heroul umple tot primul ecran, deci
                // placile se incarca abia cand te apropii de ele
                const tile = makeTile({ ...t, eager: false, delay: ['', 'delay-1', 'delay-2'][i % 3] });
                grid.appendChild(tile);
                if (window.observer) window.observer.observe(tile);
            });
        };

        render();
        document.addEventListener('sitelanguagechange', render);

        /* (2026-12-11) Fotografia care creste in pagina urmatoare: la clic pe o
           placa foto tinem minte coperta (portfolio.html o pune imediat ca antet),
           iar cand browserul incepe trecerea (pageswap) ii dam numele comun
           "lead-photo", ca sa o mute si sa o mareasca pana in antet. */
        grid.addEventListener('click', (e) => {
            const tile = e.target.closest('a.category-tile');
            if (!tile || tile.classList.contains('is-film')) return;
            const cat = new URL(tile.href).searchParams.get('cat');
            const img = tile.querySelector('img');
            if (!cat || !img) return;
            try {
                sessionStorage.setItem('vtLead', JSON.stringify({ cat, src: img.currentSrc || img.src, t: Date.now() }));
            } catch (err) { }
        });
        window.addEventListener('pageswap', (e) => {
            if (!e.viewTransition || !e.activation || !e.activation.entry) return;
            const to = e.activation.entry.url;
            const tile = [...grid.querySelectorAll('a.category-tile:not(.is-film)')].find(a => a.href === to);
            const img = tile && tile.querySelector('img');
            if (!img) return;
            img.style.viewTransitionName = 'lead-photo';
            // daca pagina revine din memoria browserului, numele nu trebuie sa ramana
            const clear = () => { img.style.viewTransitionName = ''; };
            e.viewTransition.finished.then(clear, clear);
        });
    };
    loadCategoryTiles();

    /* 3e. Galeria de proba din "De ce eu" — pe telefon SI pe calculator
       (2026-12-11). Aceleasi fotografii de la Evenimente in ambele ecrane;
       continutul defileaza ODATA CU PAGINA (cat ai derulat prin sectiune),
       nu dupa un ceas. Pozele se pun abia cand sectiunea se apropie de ecran,
       ca sa nu incarce prima pagina. E doar o ilustratie (aria-hidden) — pana
       cand Serban alege o galerie reala de client, cu acordul acestuia. */
    const loadDeviceDemo = async () => {
        const demo = document.getElementById('deviceDemo');
        if (!demo) return;

        const build = async () => {
            const manifest = await fetchManifest();
            const pool = (manifest.photos || []).filter(p => p.section === 'Evenimente');
            if (pool.length < 3) return;
            const coverFile = (manifest.section_covers || {}).Evenimente;
            const cover = pool.find(p => p.file === coverFile) || pool[0];
            const small = f => `/assets/${f.replace(/\.webp$/, '_sm.webp')}`;
            const pics = pool.filter(p => p !== cover).slice(0, 12);

            demo.querySelectorAll('.demo-cover').forEach(img => { img.src = small(cover.file); });

            // Coloane, fiecare poza in cea mai scurta — la fel ca galeriile reale
            demo.querySelectorAll('.demo-grid').forEach(grid => {
                const n = Number(grid.dataset.cols) || 2;
                const cols = [];
                const heights = [];
                for (let i = 0; i < n; i++) {
                    const c = document.createElement('div');
                    c.className = 'pg-col';
                    grid.appendChild(c);
                    cols.push(c);
                    heights.push(0);
                }
                pics.forEach(p => {
                    const k = heights.indexOf(Math.min(...heights));
                    const img = document.createElement('img');
                    img.decoding = 'async';
                    img.alt = '';
                    img.src = small(p.file);
                    img.style.aspectRatio = `${p.w || 2} / ${p.h || 3}`;
                    cols[k].appendChild(img);
                    heights[k] += (p.w && p.h) ? p.h / p.w : 1.5;
                });
            });

            const reduced = window.matchMedia
                && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (reduced) return;

            /* Galeriile fixate (2026-12-11): blocul #devicePin devine inalt cat
               ecranul + drumul galeriilor; in el, mockupurile stau fixe (sticky)
               si derularea paginii misca doar galeriile. 1 px derulat = ~1 px de
               galerie, plus o mica pauza la inceput (coperta) si la sfarsit. */
            const pin = document.getElementById('devicePin');
            const scrollers = [...demo.querySelectorAll('.demo-scroll')];
            if (!pin || !scrollers.length) return;
            pin.classList.add('is-pinned');

            let dists = [];
            let pinTop = 0;
            let range = 1;
            const HOLD = 0.1; // 10% pauza la inceput si 10% la sfarsit
            const measure = () => {
                pin.style.height = '';
                dists = scrollers.map(sc => Math.max(0, sc.scrollHeight - sc.parentElement.clientHeight));
                const travel = Math.max(...dists, window.innerHeight * 0.6);
                const vh = pin.querySelector('.device-sticky').offsetHeight || window.innerHeight;
                pin.style.height = `${Math.round(vh + travel / (1 - 2 * HOLD))}px`;
                pinTop = pin.getBoundingClientRect().top + window.scrollY;
                range = Math.max(1, pin.offsetHeight - vh);
            };
            let frame = 0;
            const update = () => {
                frame = 0;
                const p = Math.min(1, Math.max(0, (window.scrollY - pinTop) / range));
                const t = Math.min(1, Math.max(0, (p - HOLD) / (1 - 2 * HOLD)));
                scrollers.forEach((sc, i) => {
                    sc.style.transform = `translate3d(0, ${-(t * (dists[i] || 0)).toFixed(1)}px, 0)`;
                });
            };
            const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
            // (pozele au aspect-ratio pus dinainte, deci inaltimile se stiu fara
            // sa astepte incarcarea — nu remasuram la fiecare poza)
            measure();
            update();
            let listening = false;
            new IntersectionObserver(entries => {
                const on = entries.some(e => e.isIntersecting);
                if (on && !listening) window.addEventListener('scroll', onScroll, { passive: true });
                else if (!on && listening) window.removeEventListener('scroll', onScroll);
                if (on) update();
                listening = on;
            }).observe(pin);
            // bara browserului de pe telefon schimba inaltimea la derulare —
            // remasuram doar cand se schimba LATIMEA (rotire, fereastra noua)
            let lastW = window.innerWidth;
            window.addEventListener('resize', () => {
                if (window.innerWidth === lastW) return;
                lastW = window.innerWidth;
                measure();
                update();
            }, { passive: true });
        };

        if (!('IntersectionObserver' in window)) { build(); return; }
        const near = new IntersectionObserver(entries => {
            if (entries.some(e => e.isIntersecting)) {
                near.disconnect();
                build();
            }
        }, { rootMargin: '900px 0px' });
        near.observe(demo);
    };
    loadDeviceDemo();

    /* 3f. WhatsApp / telefon in sectiunea de contact — doar daca sunt completate */
    // Iconite (2026-12-10): WhatsApp in verdele lui (ca Instagram, colorat),
    // telefon si email cu linie subtire, in culoarea textului.
    const CONTACT_ICONS = {
        whatsapp: '<svg class="contact-ico contact-ico--wa" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>',
        phone: '<svg class="contact-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>'
    };
    // Pune iconita + textul intr-un <span data-i18n>, ca i18n.js sa schimbe
    // doar textul la schimbarea limbii, fara sa stearga iconita.
    const iconLabel = (el, icon, key, text) => {
        el.removeAttribute('data-i18n');
        el.innerHTML = icon;
        const span = document.createElement('span');
        if (key) span.setAttribute('data-i18n', key);
        span.textContent = text;
        el.appendChild(span);
    };

    const renderContactSecondary = () => {
        const box = document.getElementById('contactSecondary');
        const c = window.SITE_CONTACT || {};
        // WhatsApp nu mai are buton separat: formularul de mai jos trimite pe WhatsApp
        if (!box || !c.phone) return;
        const T = (k, f) => (window.SiteI18n ? window.SiteI18n.t(k) : f);
        box.innerHTML = '';
        if (c.phone) {
            const a = document.createElement('a');
            a.className = 'glass-btn magnetic';
            a.href = `tel:${c.phone.replace(/[^\d+]/g, '')}`;
            iconLabel(a, CONTACT_ICONS.phone, 'contact.call', T('contact.call', 'Sună-mă'));
            box.appendChild(a);
        }
        box.hidden = false;
    };
    renderContactSecondary();
    document.addEventListener('sitelanguagechange', renderContactSecondary);

    /* 3g. Formularul de contact trimite pe WhatsApp (2026-12-10, cererea lui
       Serban): fara camp de email si fara „Spune-mi povestea ta" — doar numele
       si mesajul, iar butonul deschide WhatsApp cu textul deja scris (inclusiv
       data aleasa in calendar). Se activeaza DOAR cand SITE_CONTACT.whatsapp e
       completat; altfel formularul ramane cel vechi, pe email (si fara JS la fel). */
    const setupWhatsAppForm = () => {
        const form = document.getElementById('contact-form');
        const num = String((window.SITE_CONTACT || {}).whatsapp || '').replace(/\D/g, '');
        if (!form || !num) return;
        const T = (k, f) => (window.SiteI18n ? window.SiteI18n.t(k) : f);

        // Schimbam cheile de traducere, ca la schimbarea limbii i18n.js sa puna
        // textele noi, nu pe cele vechi.
        const rekey = (el, key, fallback, attr = 'data-i18n') => {
            if (!el) return;
            el.setAttribute(attr, key);
            if (attr === 'data-i18n') el.textContent = T(key, fallback);
            else el.setAttribute('placeholder', T(key, fallback));
        };

        form.classList.add('is-whatsapp');
        const email = form.querySelector('#email');
        if (email) email.closest('.input-group').remove();
        const msg = form.querySelector('#message');
        rekey(form.querySelector('label[for="message"]'), 'contact.wa.label', 'Scrie-mi pe WhatsApp');
        rekey(msg, 'contact.wa.placeholder', 'Mesajul tău', 'data-i18n-placeholder');
        const sendBtn = form.querySelector('button[type="submit"]');
        if (sendBtn) iconLabel(sendBtn, CONTACT_ICONS.whatsapp, 'contact.wa.send', T('contact.wa.send', 'Trimite pe WhatsApp'));
        rekey(document.querySelector('.contact-or'), 'contact.or.wa', 'sau pe WhatsApp');

        form.addEventListener('submit', (e) => {
            e.preventDefault(); // campurile "required" sunt verificate de browser inainte
            const name = (form.querySelector('#name') || {}).value || '';
            const hello = T('contact.wa.hello', 'Bună! Sunt {name}.').replace('{name}', name.trim());
            // Mesajul pus de calendar incepe si el cu „Bună!" — nu salutam de doua ori
            const body = (msg && msg.value || '').trim()
                .replace(/^(bun[ăa]|salut|hi|hello)\s*[!,.]?\s*/i, '');
            const text = `${hello}\n\n${body}`;
            const a = document.createElement('a');
            a.href = `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
            a.target = '_blank';
            a.rel = 'noopener';
            document.body.appendChild(a);
            a.click();
            a.remove();
        });
    };
    setupWhatsAppForm();

    /* 4. Manifest-driven Gallery (sections/tabs) & Lightbox */
    let galleryImages = []; // Store the paths currently shown, for the lightbox
    const loadGallery = async () => {
        const container = document.getElementById('auto-gallery');
        const tabsContainer = document.getElementById('portfolio-tabs');
        if (!container) return;

        let manifest = { sections: [], photos: [] };
        try {
            manifest = await fetchManifest();
        } catch (e) {
            console.warn('Could not load gallery manifest:', e);
        }

        const sections = manifest.sections || [];
        const photos = manifest.photos || [];
        // Photos filed only into a Collection (no section) live there exclusively —
        // they don't spill into the main flowing portfolio unless also given a section.
        const filesInGalleries = new Set((manifest.galleries || []).flatMap(g => g.photos));
        // Deep link din landing: portfolio.html?cat=Portrete preselecteaza categoria
        const wantedCat = new URLSearchParams(window.location.search).get('cat');
        let activeFilter = (wantedCat && sections.includes(wantedCat)) ? wantedCat : 'All';

        /* Antetul de categorie: o banda cu coperta sectiunii, intre tab-uri si
           grila. 'Toate' nu primeste antet — nicio imagine singura nu poate
           reprezenta tot portofoliul. */
        const sectionCovers = manifest.section_covers || {};
        const leadSlot = document.getElementById('categoryLead');
        // Cu antet, sectiunea isi pierde spatiul de sus si titlul 'Portofoliu':
        // coperta deschide pagina. Clasa o pune/scoate renderLead.
        const pageSection = leadSlot && leadSlot.closest('.portfolio-section');
        const setHasLead = (on) => {
            if (pageSection) pageSection.classList.toggle('has-lead', on);
            /* Bara de navigatie sta transparenta peste coperta, iar culorile ei
               vin din tema: pe tema deschisa inseamna text inchis peste o
               fotografie inchisa, adica invizibil. .over-hero o trece pe alb cu
               umbra, in ambele teme — la fel ca pe prima pagina si ca la
               proiectele video. */
            document.body.classList.toggle('over-hero', on);
        };

        let currentLead = null;
        const dropLead = () => {
            if (currentLead) { currentLead.stop(); currentLead = null; }
            if (leadSlot) leadSlot.innerHTML = '';
        };

        // antetul provizoriu pus de portfolio.html inainte de prima desenare
        let ghost = leadSlot ? leadSlot.querySelector('.vt-ghost') : null;
        const renderLead = () => {
            if (!leadSlot) return;
            // scos acum, in acelasi pas cu punerea antetului adevarat: nu se vede nimic intre ele
            const ghostImg = ghost && ghost.querySelector('img');
            ghost = null;
            dropLead();

            const isAll = activeFilter === 'All';
            const inSection = isAll
                ? photos.filter(p => !(!p.section && filesInGalleries.has(p.file)))
                : photos.filter(p => p.section === activeFilter);
            if (!inSection.length) { setHasLead(false); return; }

            // 'Toate' foloseste colectia "Hero" din admin — aceleasi fotografii
            // ca pe prima pagina, deci se schimba tot de acolo, fara cod.
            const heroGallery = isAll
                ? (manifest.galleries || []).find(g => g.name === 'Hero')
                : null;
            const heroFiles = ((heroGallery && heroGallery.photos) || []).filter(Boolean);
            if (isAll && !heroFiles.length) { setHasLead(false); return; }

            // Coperta aleasa din admin (steluta); daca nu e setata sau nu mai e
            // valabila, cadem pe prima poza din sectiune — ca la placile de pe landing.
            const chosen = sectionCovers[activeFilter];
            const cover = inSection.find(p => p.file === chosen) || inSection[0];

            const label = isAll
                ? (window.SiteI18n ? window.SiteI18n.t('portfolio.title') : 'Portofoliu')
                : (window.SiteI18n ? window.SiteI18n.dataName(activeFilter) : activeFilter);
            const word = window.SiteI18n
                ? window.SiteI18n.t(inSection.length === 1 ? 'collections.count.one' : 'collections.count.many')
                : (inSection.length === 1 ? 'fotografie' : 'fotografii');

            currentLead = window.buildGalleryLead({
                files: isAll ? heroFiles : [cover.file],
                label: label,
                countText: `${inSection.length} ${word}`,
                rotate: isAll
            });

            if (ghostImg && !isAll) {
                /* Venim din placa de pe prima pagina: antetul e deja pe ecran (cel
                   provizoriu). Fara fade de intrare, iar coperta provizorie ramane
                   dedesubt pana se incarca cea mare — altfel ar clipi negru. */
                currentLead.el.classList.add('visible');
                ghostImg.style.viewTransitionName = '';
                currentLead.el.insertBefore(ghostImg, currentLead.el.firstChild);
                leadSlot.appendChild(currentLead.el);
                setHasLead(true);
                return;
            }
            leadSlot.appendChild(currentLead.el);
            setHasLead(true);
            if (window.observer) window.observer.observe(currentLead.el);
        };

        /* Inapoi spre prima pagina: antetul se strange in placa lui (index.html
           ii da numele placii, daca pagina revine din memoria browserului). */
        window.addEventListener('pageswap', (e) => {
            if (!e.viewTransition || !e.activation || !e.activation.entry || activeFilter === 'All') return;
            const to = new URL(e.activation.entry.url);
            if (to.origin !== location.origin || !/^\/(en\/)?(index\.html)?$/.test(to.pathname)) return;
            const img = leadSlot && leadSlot.querySelector('.category-lead-img:not(.vt-ghost-img)');
            if (!img) return;
            img.style.viewTransitionName = 'lead-photo';
            try { sessionStorage.setItem('vtBack', activeFilter); } catch (err) { }
            const clear = () => { img.style.viewTransitionName = ''; };
            e.viewTransition.finished.then(clear, clear);
        });

        let lastCount = 0;
        let resizeTimer = null;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            // Doar recalculam numarul de coloane (nu reconstruim imaginile) —
            // usor, ca sa ramana corect si daca utilizatorul roteste telefonul
            // sau redimensioneaza fereastra.
            resizeTimer = setTimeout(() => applyGalleryCols(container, lastCount), 200);
        });

        const renderGrid = () => {
            // Antetul si grila arata mereu aceeasi categorie — un singur loc de apel.
            renderLead();
            container.innerHTML = '';
            galleryImages = [];
            const filtered = activeFilter === 'All'
                ? photos.filter(p => !(!p.section && filesInGalleries.has(p.file)))
                : photos.filter(p => p.section === activeFilter);

            lastCount = filtered.length;

            filtered.forEach((p, i) => {
                const largeSrc = `/assets/${p.file}`;
                const smallSrc = `/assets/${p.file.replace(/\.webp$/, '_sm.webp')}`;
                galleryImages.push(largeSrc);

                const item = document.createElement('div');
                item.className = 'gallery-item fade-in hover-zoom';
                item.dataset.index = i;
                if (p.w && p.h) item.dataset.ratio = p.h / p.w;

                const speed = (i % 2 === 0) ? "0.06" : "-0.04";
                const wrapper = document.createElement('div');
                wrapper.className = 'image-wrapper parallax-img';
                wrapper.dataset.speed = speed;
                if (p.w && p.h) wrapper.style.aspectRatio = `${p.w} / ${p.h}`;

                const img = document.createElement('img');
                img.loading = 'lazy';
                img.decoding = 'async';
                // Dimensiunile intrinseci exista deja in manifest — fara ele
                // browserul nu stie cat loc sa rezerve si layout-ul sare (CLS).
                if (p.w && p.h) { img.width = p.w; img.height = p.h; }
                img.src = largeSrc;
                img.srcset = `${smallSrc} 1000w, ${largeSrc} 2000w`;
                img.sizes = '(max-width: 600px) 100vw, (max-width: 1000px) 50vw, (max-width: 1600px) 33vw, 25vw';
                img.alt = p.alt || (window.SiteI18n ? window.SiteI18n.t('portfolio.photo.alt') : 'Fotografie de Anița Șerban');
                wrapper.appendChild(img);
                item.appendChild(wrapper);

                item.addEventListener('click', () => openLightbox(item.dataset.index));

                container.appendChild(item);
                window.observer.observe(item);
            });
            // Dupa ce exista toate pozele: le asezam pe randuri (vezi applyGalleryCols).
            applyGalleryCols(container, lastCount);
        };

        // Eticheta afisata pentru un tab: 'All' se traduce, restul sunt nume din
        // manifest (date romanesti) traduse doar la afisare.
        const tabLabel = (t) => {
            if (!window.SiteI18n) return t === 'All' ? 'Toate' : t;
            return t === 'All' ? window.SiteI18n.t('portfolio.tab.all') : window.SiteI18n.dataName(t);
        };

        if (sections.length && tabsContainer) {
            const tabs = ['All', ...sections];
            tabsContainer.innerHTML = '';
            tabs.forEach(t => {
                const btn = document.createElement('button');
                btn.className = 'portfolio-tab' + (t === activeFilter ? ' active' : '');
                btn.dataset.filter = t;
                // 'All' ramane cheia interna de filtrare; eticheta afisata depinde de limba
                btn.textContent = tabLabel(t);
                btn.addEventListener('click', () => {
                    tabsContainer.querySelectorAll('.portfolio-tab').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    activeFilter = t;
                    renderGrid();
                });
                tabsContainer.appendChild(btn);
            });
        }

        renderGrid();

        // La schimbarea limbii: re-etichetam tab-urile si re-randam grila
        // (alt-textul imaginilor depinde si el de limba).
        document.addEventListener('sitelanguagechange', () => {
            if (tabsContainer) {
                tabsContainer.querySelectorAll('.portfolio-tab').forEach(b => {
                    b.textContent = tabLabel(b.dataset.filter);
                });
            }
            renderGrid();
        });
    };
    loadGallery();

    /* Lightbox Engine */
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const bgClose = document.getElementById('lightbox-close');
    const lbPrev = document.getElementById('lightbox-prev');
    const lbNext = document.getElementById('lightbox-next');
    let currentLightboxIndex = 0;

    const openLightbox = (index) => {
        currentLightboxIndex = parseInt(index);
        updateLightboxImage();
        /* Ascunderea barei de derulare muta pagina din spate cu latimea ei.
           Compensam cu padding, ca sa nu sara nimic la deschidere. */
        const scrollbar = window.innerWidth - document.documentElement.clientWidth;
        if (scrollbar > 0) document.body.style.paddingRight = scrollbar + 'px';
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        document.body.style.paddingRight = '';
    };

    /* Preincarcam vecinii, ca sagetile sa nu astepte reteaua. */
    const preloadNeighbours = () => {
        if (!galleryImages.length) return;
        [1, -1].forEach(offset => {
            const i = (currentLightboxIndex + offset + galleryImages.length) % galleryImages.length;
            const img = new Image();
            img.src = galleryImages[i];
        });
    };

    let swapToken = 0;

    const updateLightboxImage = () => {
        if (currentLightboxIndex < 0) currentLightboxIndex = galleryImages.length - 1;
        if (currentLightboxIndex >= galleryImages.length) currentLightboxIndex = 0;

        const src = galleryImages[currentLightboxIndex];
        const token = ++swapToken;

        /* Prima deschidere: fara stingere, punem direct imaginea. */
        if (!lightboxImg.src) {
            lightboxImg.src = src;
            preloadNeighbours();
            return;
        }

        lightboxImg.classList.add('is-swapping');

        const finish = () => {
            lightboxImg.src = src;
            lightboxImg.classList.remove('is-swapping');
        };

        const next = new Image();
        next.onload = () => {
            /* Daca intre timp s-a mai apasat o sageata, aceasta incarcare e
               depasita — o ignoram, altfel am reveni la fotografia veche. */
            if (token !== swapToken) return;
            finish();
            preloadNeighbours();
        };
        next.onerror = () => {
            if (token !== swapToken) return;
            finish();
        };
        next.src = src;

        /* Plasa de siguranta: daca imaginea nu se incarca in 400ms, nu lasam
           lightbox-ul gol — o aratam oricum si lasam browserul sa o completeze. */
        window.setTimeout(() => {
            if (token !== swapToken) return;
            if (lightboxImg.classList.contains('is-swapping')) finish();
        }, 400);
    };

    // Small public hook so other pages (e.g. collections.html) can reuse this same
    // lightbox for a different set of images without duplicating the whole engine.
    window.SerbanLightbox = {
        open: (images, index) => {
            galleryImages = images;
            openLightbox(index);
        }
    };

    if (bgClose) bgClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', () => { currentLightboxIndex--; updateLightboxImage(); });
    if (lbNext) lbNext.addEventListener('click', () => { currentLightboxIndex++; updateLightboxImage(); });

    document.addEventListener('keydown', (e) => {
        if (!lightbox || !lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        else if (e.key === 'ArrowLeft') { currentLightboxIndex--; updateLightboxImage(); }
        else if (e.key === 'ArrowRight') { currentLightboxIndex++; updateLightboxImage(); }
    });

    /* Gest de swipe cu urmarirea degetului. Pragul nu e doar distanta: un
       flick scurt si rapid trebuie sa comute, iar o tragere lenta si lunga nu.
       De aceea decidem si dupa viteza (px/ms). */
    const SWIPE_DISTANCE = 80;      // px — pragul pozitional
    const SWIPE_VELOCITY = 0.11;    // px/ms — pragul de viteza (flick)
    const SWIPE_SLOP = 12;          // px — sub atat nu e inca un gest
    const MAX_DRAG = 140;           // px — cat de departe poate fi tras vizual

    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartTime = 0;
    let dragging = false;
    let dragAxis = null;            // 'x' | 'y' | null

    const resetDrag = () => {
        dragging = false;
        dragAxis = null;
        lightboxImg.classList.remove('is-dragging');
        lightboxImg.style.transform = '';
        lightboxImg.style.opacity = '';
    };

    if (lightbox && lightboxImg) {
        /* Pagina se poate mari acum cu doua degete. Un pinch, sau plimbarea prin
           fotografia marita, nu trebuie sa schimbe fotografia. */
        const isZooming = (e) => e.touches.length > 1
            || (window.visualViewport && window.visualViewport.scale > 1.05);

        lightbox.addEventListener('touchstart', (e) => {
            if (isZooming(e)) { resetDrag(); return; }
            dragStartX = e.changedTouches[0].clientX;
            dragStartY = e.changedTouches[0].clientY;
            dragStartTime = e.timeStamp;
            dragging = true;
            dragAxis = null;
            lightboxImg.classList.add('is-dragging');
        }, { passive: true });

        lightbox.addEventListener('touchmove', (e) => {
            if (!dragging) return;
            if (isZooming(e)) { resetDrag(); return; }
            const dx = e.changedTouches[0].clientX - dragStartX;
            const dy = e.changedTouches[0].clientY - dragStartY;

            /* Decidem axa o singura data, la primul gest clar. Un swipe
               vertical nu trebuie sa schimbe fotografia. */
            if (!dragAxis) {
                if (Math.abs(dx) < SWIPE_SLOP && Math.abs(dy) < SWIPE_SLOP) return;
                dragAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
                if (dragAxis === 'y') { resetDrag(); return; }
            }

            /* Frecare crescatoare dincolo de MAX_DRAG: imaginea nu se opreste
               brusc la limita, se ingreuneaza. */
            const eased = Math.sign(dx) * MAX_DRAG * Math.tanh(Math.abs(dx) / MAX_DRAG);
            lightboxImg.style.transform = `translateX(${eased}px)`;
            lightboxImg.style.opacity = String(1 - Math.min(Math.abs(eased) / (MAX_DRAG * 2), 0.35));
        }, { passive: true });

        lightbox.addEventListener('touchend', (e) => {
            if (!dragging) return;
            const dx = e.changedTouches[0].clientX - dragStartX;
            const elapsed = Math.max(e.timeStamp - dragStartTime, 1);
            const velocity = Math.abs(dx) / elapsed;
            const wasHorizontal = dragAxis === 'x';

            lightboxImg.classList.remove('is-dragging');

            if (wasHorizontal && (Math.abs(dx) > SWIPE_DISTANCE || velocity > SWIPE_VELOCITY)) {
                if (dx < 0) currentLightboxIndex++;
                else currentLightboxIndex--;
                updateLightboxImage();
            }
            resetDrag();
        }, { passive: true });

        lightbox.addEventListener('touchcancel', resetDrag, { passive: true });
    }

    /* 5. Helpers */
    const txt = document.getElementById('message');
    if (txt) txt.addEventListener('input', function () {
        this.style.height = 'auto'; this.style.height = this.scrollHeight + 'px';
    });
});