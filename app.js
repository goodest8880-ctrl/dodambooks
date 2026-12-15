/* =========================================================
 * 도담북스 app.js
 * data.js(SITE_DATA) → DOM 렌더링, 탭·해시 라우팅, 필터, 검색,
 * 스티키 목차 스크롤스파이, 라이트박스
 * 해시 규칙: #뷰ID  또는  #뷰ID/앵커  (예: #programs/picturebook, #gallery/analects)
 * ========================================================= */
(function () {
  "use strict";

  /* data.js의 const SITE_DATA는 전역 스코프에 있지만 window 속성이 아니므로 typeof로 참조 */
  const D = (typeof SITE_DATA !== "undefined") ? SITE_DATA : null;
  if (!D) { console.error("SITE_DATA를 찾을 수 없습니다. data.js 경로를 확인하세요."); return; }

  /* ---------- 유틸 ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /** el("div", {class:"a", onclick:fn}, [자식...]) */
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k === "html") node.innerHTML = v;
        else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? "" : v);
      }
    }
    appendChildren(node, children);
    return node;
  }
  function appendChildren(node, children) {
    if (children === null || children === undefined) return;
    (Array.isArray(children) ? children : [children]).forEach((c) => {
      if (c === null || c === undefined || c === false) return;
      node.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
    });
  }
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const anchorId = (view, key) => `${view}-${key}`;

  const bulletList = (items) => el("ul", { class: "bullet-list" }, items.map((t) => el("li", null, t)));

  function secTitle(no, title, tag = "h3") {
    return el(tag, { class: "sec-title" }, [no ? el("span", { class: "sec-no" }, no) : null, el("span", null, title)]);
  }
  function subTitle(no, title, tag = "h4") {
    return el(tag, { class: "sub-title" }, [no ? el("span", { class: "no" }, no.endsWith(")") ? no : no + ".") : null, el("span", null, title)]);
  }
  function pageHead(chapter, title, lead) {
    return el("div", { class: "page-head" }, [
      el("p", { class: "chapter-no" }, chapter),
      el("h2", { class: "page-title" }, title),
      lead ? el("p", { class: "page-lead" }, lead) : null
    ]);
  }

  /** 이미지 로딩 실패 시 대체 처리 */
  function safeImg(src, alt, extra = {}) {
    const img = el("img", Object.assign({ src, alt: alt || "", loading: "lazy", decoding: "async" }, extra));
    img.addEventListener("error", () => {
      const p = img.parentElement;
      if (p) p.classList.add("is-broken");
      img.style.visibility = "hidden";
    }, { once: true });
    return img;
  }

  const stageLabel = (id) => (D.programStages.find((s) => s.id === id) || {}).label || "";
  const groupLabel = (id) => (D.galleryGroups.find((g) => g.id === id) || {}).label || "";
  const photosOf = (group) => D.gallery.filter((p) => p.group === group);
  const programById = (id) => D.programs.find((p) => p.id === id);

  /* =========================================================
   * 렌더링: 내비게이션
   * ========================================================= */
  function renderNav() {
    // 상단 띠 오른쪽 문구, 카테고리 바, 헤더 추천 배너
    $("#gnbUtil").textContent = `${D.meta.year} 결과보고서 · ${D.meta.subtitle}`;
    const lnb = $("#lnbList");
    (D.lnb || []).forEach((l) => lnb.appendChild(el("li", null, el("a", { href: l.href, class: l.pill ? "is-pill" : l.accent ? "is-accent" : null }, [
      l.pill ? el("span", { class: "pill-dot", "aria-hidden": "true" }) : null, l.label
    ]))));
    $("#lnbSide").textContent = `회원 ${D.members.length}명 · 프로그램 ${D.programs.length}개`;
    const fp = programById(D.home.featuredLesson);
    const promo = $("#headerPromo");
    appendChildren(promo, [
      el("span", { class: "promo-cover" }, safeImg((D.home.cardNews || {}).coverPhoto || fp.cover, "")),
      el("span", { class: "promo-text" }, [
        el("small", null, "대표 수업"),
        el("b", null, fp.title),
        el("span", null, `${fp.detail.lessons.length}차시 수업 보기`)
      ])
    ]);

    const ul = $("#mainNav");
    D.nav.forEach((n) => {
      ul.appendChild(el("li", { role: "presentation" }, el("a", {
        class: `tab${n.badge ? " tab--badge" : ""}`, href: `#${n.id}`, role: "tab", "data-view": n.id,
        "aria-controls": `view-${n.id}`, "aria-selected": "false"
      }, [n.label, n.badge ? el("span", { class: "tab-badge", "aria-hidden": "true" }, n.badge) : null])));
    });
  }

  /* =========================================================
   * 도서 카드 (1:1.414)
   * ========================================================= */
  function bookCard(p, { linkToDetail = true } = {}) {
    const href = p.detail ? `#programs/${p.id}` : "#programs/list";
    let cover;
    if (p.cover) {
      cover = el("div", { class: "book-cover" }, [
        el("span", { class: "book-order", "aria-hidden": "true" }, String(p.order).padStart(2, "0")),
        safeImg(p.cover, `${p.title} 활동 사진`, p.coverPosition ? { style: `object-position:${p.coverPosition}` } : {})
      ]);
      // 사진이 없을 때 표지형으로 전환
      const img = $("img", cover);
      img.addEventListener("error", () => cover.replaceWith(typoCover(p)), { once: true });
    } else {
      cover = typoCover(p);
    }
    return el(linkToDetail ? "a" : "div", { class: "book-card", href: linkToDetail ? href : null, "data-stage": p.stage }, [
      cover,
      el("div", { class: "book-meta" }, [
        el("span", { class: "book-stage" }, stageLabel(p.stage)),
        el("h3", { class: "book-title" }, p.title),
        el("p", { class: "book-desc" }, p.summary),
        el("div", { class: "tag-row" }, p.tools.map((t) => el("span", { class: "tag" }, t))),
        p.output && p.output !== "-" ? el("p", { class: "book-output" }, `산출물 · ${p.output}`) : null
      ])
    ]);
  }
  function typoCover(p) {
    return el("div", { class: "book-cover book-cover--typo" }, [
      el("span", { class: "book-order", "aria-hidden": "true" }, String(p.order).padStart(2, "0")),
      el("span", { class: "typo-kicker" }, `DODAM BOOKS · ${stageLabel(p.stage)}`),
      el("span", { class: "typo-title" }, p.title),
      el("span", { class: "typo-foot" }, p.output)
    ]);
  }

  /* =========================================================
   * 사진 버튼 (라이트박스 연결)
   * ========================================================= */
  function photoButton(photo, list, index) {
    return el("button", {
      class: "photo-item", type: "button", "data-group": photo.group,
      "aria-label": `${photo.caption} 사진 크게 보기`,
      onclick: (e) => Lightbox.open(list(), index(), e.currentTarget)
    }, [
      safeImg(photo.src, photo.caption),
      el("span", { class: "photo-cap", "aria-hidden": "true" }, photo.caption)
    ]);
  }
  /** src 배열 → 라이트박스 썸네일 줄 */
  function thumbRow(srcs, cls) {
    const list = srcs.map((src) => D.gallery.find((g) => g.src === src) || { src, caption: "" });
    return el("div", { class: "thumb-row " + (cls || "") }, list.map((ph, i) => photoButton(ph, () => list, () => i)));
  }
  function photoStrip(groups) {
    const photos = groups.flatMap(photosOf);
    if (!photos.length) return null;
    const wrap = el("div");
    groups.forEach((g) => {
      const ps = photosOf(g);
      if (!ps.length) return;
      wrap.appendChild(el("div", { class: "photo-strip" }, ps.map((p, i) => photoButton(p, () => ps, () => i))));
      wrap.appendChild(el("p", { class: "strip-caption" }, groupLabel(g)));
    });
    return wrap;
  }

  /* =========================================================
   * 차시 카드
   * ========================================================= */
  function lessonCard(l, compact) {
    return el("li", { class: "lesson-card" }, [
      el("div", { class: "lesson-no" }, [el("b", null, String(l.session)), el("span", null, "차시")]),
      el("div", { class: "lesson-body" }, [
        el("div", { class: "lesson-head" }, [
          el("span", { class: "lesson-tag" }, l.tag),
          el("span", { class: "lesson-activity" }, l.activity)
        ]),
        compact ? null : bulletList(l.contents),
        compact ? null : el("dl", { class: "lesson-method" }, [
          el("div", null, [el("dt", null, "교수·학습 방법"), el("dd", null, l.method)]),
          el("div", null, [el("dt", null, "활용 자료"), el("dd", null, `(${l.materials})`)])
        ])
      ])
    ]);
  }

  /* =========================================================
   * 홈
   * ========================================================= */
  function renderHome() {
    const H = D.home;
    $("#heroEyebrow").textContent = D.meta.reportTitle;
    $("#heroDesc").textContent = `‘${D.meta.siteName}’ — ${D.about.sections[0].items[0]}`;

    // 히어로 제목: 줄 단위 마스크 리빌 (스크린리더는 원문 전체를 읽음)
    const h1 = $("#homeTitle");
    h1.setAttribute("aria-label", D.meta.topic);
    (H.heroLines || [D.meta.topic]).forEach((line, i) => {
      const inner = el("span", { style: `--i:${i}`, "aria-hidden": "true" });
      const hl = H.heroHighlight;
      if (hl && line.includes(hl)) {
        const [a, b] = line.split(hl);
        appendChildren(inner, [a, el("span", { class: "hl" }, hl), b]);
      } else inner.textContent = line;
      h1.appendChild(el("span", { class: "line" }, inner));
    });

    // 히어로 아트: 떠 있는 책 3권 + 로고 카드
    const art = $("#heroArt");
    (H.heroBooks || []).forEach((src, i) => art.appendChild(el("div", { class: `float-book float-book--${i + 1}` }, el("div", null, safeImg(src, "", { loading: "eager" })))));
    art.appendChild(el("div", { class: "hero-logo-card" }, el("img", { src: D.meta.logo.full, alt: "" })));

    // 단계형 흐름: 스크린리더용 목록 + 마키(2회 반복으로 무한 루프)
    const flow = $("#heroFlow");
    D.theme.features.flow.forEach((f) => flow.appendChild(el("li", null, f)));
    const track = $("#marqueeTrack");
    const items = D.theme.features.flow.map((f, i) => el("span", { class: "marquee-item" }, [el("span", { class: "n" }, `STEP ${i + 1}`), f, el("span", { class: "star" }, "✦")]));
    [0, 1].forEach(() => items.forEach((it) => track.appendChild(it.cloneNode(true))));

    // 숫자로 보는 도담북스 (data.js에서 계산)
    const lessonDetail = programById(H.featuredLesson).detail;
    const stats = [
      { n: D.members.length, unit: "명", label: "연구회 회원" },
      { n: D.programs.length, unit: "개", label: "독서교육 프로그램" },
      { n: lessonDetail.blocks[0].facts.studentCount, unit: "명", label: "대표 수업 참여 학생" },
      { n: D.gallery.length, unit: "장", label: "활동 사진 기록" }
    ];
    const sl = $("#homeStats");
    stats.forEach((s, i) => sl.appendChild(el("li", { class: "stat reveal", style: `--d:${i}` }, [
      el("p", { class: "stat-num" }, [el("span", { "data-count": String(s.n) }, String(s.n)), el("small", null, s.unit)]),
      el("p", { class: "stat-label" }, s.label)
    ])));

    // 강조 1: 대표 수업 카드뉴스
    renderCardNews();

    // 강조 2: 학생 활동 갤러리 (학생 활동 카테고리 우선)
    const studentGroups = D.galleryGroups.filter((g) => g.type === "student").map((g) => g.id);
    const preview = D.gallery.filter((ph) => studentGroups.includes(ph.group)).slice(0, D.home.galleryPreviewCount);
    const pv = $("#homeGallery");
    preview.forEach((ph, i) => pv.appendChild(photoButton(ph, () => preview, () => i)));

    // 6개 프로그램 도서 카드
    const grid = $("#homePrograms");
    D.programs.forEach((pr) => grid.appendChild(bookCard(pr)));

    // 우리의 한 해: 현장 탐방 카드 + 활동 일지 요약
    const yr = $("#homeYear");
    if (yr && D.fieldTrips && D.timeline.log) {
      yr.appendChild(el("div", { class: "year-trips" }, D.fieldTrips.items.map((t) => el("a", { class: "year-trip reveal", href: "#theme/trips" }, [
        el("div", { class: "year-trip-media" }, safeImg(t.photo, `${t.title} 사진`)),
        el("div", { class: "year-trip-body" }, [
          el("p", { class: "trip-meta" }, [el("span", { class: "trip-region" }, t.region), el("span", null, t.date)]),
          el("h3", { class: "year-trip-title" }, t.title)
        ])
      ]))));
      yr.appendChild(el("ol", { class: "year-log reveal" }, D.timeline.log.rows.map((r) => el("li", { class: "year-log-item", "data-tag": r.tag }, [
        el("span", { class: "year-log-date" }, r.date),
        el("span", { class: "year-log-title" }, r.title),
        el("span", { class: "year-log-tag" }, r.tag)
      ]))));
    }
  }

  /* =========================================================
   * 홈 강조 1: 대표 수업 카드뉴스 (자동 슬라이드)
   * 표지 → 1~5차시 → 활동 결과물
   * ========================================================= */
  function renderCardNews() {
    const p = programById(D.home.featuredLesson);
    const d = p.detail;
    const f = d.blocks[0].facts;
    const cfg = D.home.cardNews || {};
    $("#homeLessonTitle").textContent = "카드뉴스로 보는 대표 수업";

    const books = (txt) => (txt.match(/『[^』]+』/g) || []).map((b) => b.slice(1, -1));
    const slides = [];

    // 표지
    slides.push(el("div", { class: "cn-card cn-card--cover" }, [
      cfg.coverPhoto ? safeImg(cfg.coverPhoto, "학생들이 만든 그림책", { class: "cn-bg", loading: "eager" }) : null,
      el("div", { class: "cn-cover-body" }, [
        el("p", { class: "cn-kicker" }, `대표 수업 · ${f.subjects.join(" × ")}`),
        el("h3", { class: "cn-cover-title" }, d.title),
        el("ul", { class: "cn-facts" }, [
          el("li", null, [el("b", null, String(f.studentCount)), el("span", null, "명")]),
          el("li", null, [el("b", null, String(d.lessons.length)), el("span", null, "차시")]),
          el("li", null, [el("b", null, String(d.books.filter((b) => !b.role.includes("교사")).length)), el("span", null, "권의 수업 그림책")])
        ]),
        el("p", { class: "cn-cover-meta" }, `${f.period} · ${f.target}`)
      ])
    ]));

    // 차시 카드
    d.lessons.forEach((l, i) => {
      const bs = books(l.materials);
      slides.push(el("div", { class: `cn-card cn-card--lesson cn-tone-${i % 5}` }, [
        el("div", { class: "cn-visual" }, [
          el("p", { class: "cn-step" }, `STEP ${String(l.session).padStart(2, "0")}`),
          el("p", { class: "cn-num", "aria-hidden": "true" }, String(l.session).padStart(2, "0")),
          bs.length
            ? el("div", { class: "cn-book" }, [el("span", { class: "cn-book-title" }, bs[0]), el("span", { class: "cn-book-sub" }, "그림책")])
            : el("p", { class: "cn-tag-big" }, l.tag)
        ]),
        el("div", { class: "cn-body" }, [
          el("p", { class: "cn-kicker" }, `${l.session}차시 · [${l.tag}]`),
          el("h3", { class: "cn-title" }, l.activity),
          bulletList(l.contents),
          el("dl", { class: "cn-foot" }, [
            el("div", null, [el("dt", null, "방법"), el("dd", null, l.method)]),
            el("div", null, [el("dt", null, "자료"), el("dd", null, l.materials)])
          ])
        ])
      ]));
    });

    // 결과물
    const o = d.outcomes;
    slides.push(el("div", { class: "cn-card cn-card--outcome" }, [
      el("div", { class: "cn-photo" }, cfg.outcomePhoto ? safeImg(cfg.outcomePhoto, "학생 활동지와 그림책 작업", { loading: "eager" }) : null),
      el("div", { class: "cn-body" }, [
        el("p", { class: "cn-kicker" }, "FINISH · 활동 결과물"),
        el("h3", { class: "cn-title" }, "세상에 하나뿐인 나만의 그림책"),
        el("ul", { class: "cn-shelf" }, o.studentBooks.map((b) => el("li", { class: b.status === "작업 중" ? "is-wip" : null }, [
          el("span", null, `『${b.title}』`), b.status === "작업 중" ? el("small", null, "작업 중") : null
        ]))),
        el("p", { class: "cn-note" }, o.items[0]),
        el("a", { class: "cn-btn", href: `#programs/${p.id}` }, "수업 전체 보기")
      ])
    ]));

    $("#homeLesson").appendChild(Carousel(slides, { interval: cfg.interval || 5000, label: "대표 수업 카드뉴스" }));
  }

  /** 자동 슬라이드 캐러셀: 자동 넘김, 이전/다음, 점 내비, 일시정지, 스와이프, 키보드 */
  function Carousel(cards, { interval, label }) {
    const n = cards.length;
    let cur = 0, timer = null, userPaused = window.matchMedia("(prefers-reduced-motion: reduce)").matches, hover = false;

    const track = el("ol", { class: "cn-track" }, cards.map((c, i) => el("li", {
      class: "cn-slide", role: "group", "aria-roledescription": "slide", "aria-label": `${i + 1} / ${n}`
    }, c)));
    const dots = el("div", { class: "cn-dots", role: "tablist", "aria-label": "슬라이드 선택" }, cards.map((_, i) =>
      el("button", { class: "cn-dot", type: "button", role: "tab", "aria-label": `${i + 1}번 카드`, onclick: () => { go(i); restart(); } })));
    const counter = el("span", { class: "cn-counter", "aria-live": "polite" });
    const toggle = el("button", { class: "cn-ctl cn-toggle", type: "button", onclick: () => { userPaused = !userPaused; restart(); } });
    const bar = el("span", { class: "cn-progress-bar" });

    const root = el("div", { class: "cardnews", role: "region", "aria-roledescription": "carousel", "aria-label": label, style: `--cn-interval:${interval}ms` }, [
      el("div", { class: "cn-viewport" }, track),
      el("div", { class: "cn-controls" }, [
        el("button", { class: "cn-ctl", type: "button", "aria-label": "이전 카드", onclick: () => { go(cur - 1); restart(); } }, "‹"),
        dots,
        el("button", { class: "cn-ctl", type: "button", "aria-label": "다음 카드", onclick: () => { go(cur + 1); restart(); } }, "›"),
        toggle,
        counter
      ]),
      el("span", { class: "cn-progress", "aria-hidden": "true" }, bar)
    ]);

    function go(i) {
      cur = (i + n) % n;
      track.style.transform = `translateX(-${cur * 100}%)`;
      $$(".cn-slide", track).forEach((s, k) => { s.setAttribute("aria-hidden", String(k !== cur)); s.inert = k !== cur; s.classList.toggle("is-current", k === cur); });
      $$(".cn-dot", dots).forEach((b, k) => b.setAttribute("aria-selected", String(k === cur)));
      counter.textContent = `${cur + 1} / ${n}`;
    }
    function running() { return !userPaused && !hover && !document.hidden; }
    function restart() {
      clearInterval(timer);
      toggle.textContent = userPaused ? "▶" : "❚❚";
      toggle.setAttribute("aria-label", userPaused ? "자동 넘김 시작" : "자동 넘김 멈춤");
      bar.style.animation = "none"; void bar.offsetWidth;   // 진행 막대 리셋
      if (running()) {
        bar.style.animation = "";
        root.classList.remove("is-paused");
        timer = setInterval(() => { go(cur + 1); bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = ""; }, interval);
      } else root.classList.add("is-paused");
    }

    root.addEventListener("mouseenter", () => { hover = true; restart(); });
    root.addEventListener("mouseleave", () => { hover = false; restart(); });
    root.addEventListener("focusin", () => { hover = true; restart(); });
    root.addEventListener("focusout", (e) => { if (!root.contains(e.relatedTarget)) { hover = false; restart(); } });
    document.addEventListener("visibilitychange", restart);
    root.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { go(cur - 1); restart(); }
      else if (e.key === "ArrowRight") { go(cur + 1); restart(); }
    });
    let sx = null;
    track.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    track.addEventListener("touchend", (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); restart(); }
      sx = null;
    });

    go(0); restart();
    return root;
  }

  /* =========================================================
   * Ⅰ. 연구회 소개
   * ========================================================= */
  function renderAbout() {
    const root = $("#aboutBody");
    root.appendChild(pageHead(D.about.chapter, D.about.title));
    D.about.sections.forEach((s) => {
      root.appendChild(el("section", { class: "sec", id: anchorId("about", s.no) }, [
        secTitle(s.no, s.title),
        s.value ? el("p", { class: "sec-value" }, s.value) : null,
        s.items ? bulletList(s.items) : null,
        ...(s.paragraphs || []).map((t) => el("p", { class: "prose" }, t))
      ]));
    });
    const ls = D.about.logoStory;
    if (ls) root.appendChild(el("section", { class: "sec logo-story", id: anchorId("about", "logo") }, [
      secTitle(null, ls.title),
      el("div", { class: "logo-story-grid" }, [
        el("div", { class: "logo-story-marks" }, [
          ls.draft ? el("figure", { class: "logo-story-draft" }, [safeImg(ls.draft, "도담북스 로고 첫 AI 시안"), el("figcaption", null, ls.draftCaption)]) : null,
          ls.draft ? el("span", { class: "logo-story-arrow", "aria-hidden": "true" }, "→") : null,
          el("figure", { class: "logo-story-mark" }, [safeImg(ls.image, "도담북스 로고"), el("figcaption", null, [ls.finalCaption ? el("small", null, ls.finalCaption) : null, ls.motto])])
        ]),
        el("div", null, [
          ...ls.paragraphs.map((t) => el("p", { class: "prose" }, t)),
          el("div", { class: "tag-row logo-story-tags" }, ls.keywords.map((k) => el("span", { class: "tag" }, k)))
        ])
      ])
    ]));
  }

  /* =========================================================
   * Ⅱ-1. 활동 주제 + Ⅱ-2-가. 추진 경과
   * ========================================================= */
  function renderTheme() {
    const root = $("#themeBody");
    const t = D.theme;
    root.appendChild(pageHead(t.chapter, t.title));

    root.appendChild(el("section", { class: "sec", id: anchorId("theme", "features") }, [
      secTitle(t.sectionNo, t.sectionTitle),
      subTitle(t.background.no, t.background.title),
      bulletList(t.background.items),
      subTitle(t.features.no, t.features.title),
      bulletList(t.features.items),
      el("ol", { class: "flow", "aria-label": "단계형 활동 흐름" }, t.features.flow.map((f) => el("li", { class: "flow-step" }, f)))
    ]));

    const tl = D.timeline;
    root.appendChild(el("section", { class: "sec", id: anchorId("theme", "timeline") }, [
      secTitle(tl.sectionNo, tl.sectionTitle),
      subTitle(tl.no, tl.title),
      el("ol", { class: "timeline" }, tl.rows.map((r) => el("li", { class: "timeline-item" }, [
        el("span", { class: "timeline-period" }, r.period),
        el("span", null, r.content)
      ]))),
      tl.log ? subTitle(null, tl.log.title) : null,
      tl.log ? el("p", { class: "sec-lead" }, tl.log.lead) : null,
      tl.log ? el("ol", { class: "diary" }, tl.log.rows.map((r) => el("li", { class: "diary-item", "data-tag": r.tag }, [
        el("span", { class: "diary-date" }, r.date),
        el("div", { class: "diary-body" }, [
          el("span", { class: "diary-tag" }, r.tag),
          el("strong", { class: "diary-title" }, r.title),
          el("p", { class: "diary-text" }, r.content),
          r.photos ? thumbRow(r.photos) : null
        ])
      ]))) : null,
      el("a", { class: "continue-link", href: "#programs" }, [el("span", null, "나~바. 수업 사례 나눔, 연수, 학교별 프로그램은"), el("strong", null, "‘프로그램’ 화면에서 이어집니다 →")])
    ]));

    const ft = D.fieldTrips;
    if (ft) root.appendChild(el("section", { class: "sec", id: anchorId("theme", "trips") }, [
      secTitle(null, ft.title),
      el("p", { class: "sec-lead" }, ft.lead),
      el("div", { class: "trip-grid" }, ft.items.map((t) => el("article", { class: "trip-card" + (t.photo ? "" : " trip-card--typo") }, [
        el("div", { class: "trip-media" }, t.photo
          ? safeImg(t.photo, `${t.title} 사진`)
          : el("span", { class: "trip-region-big", "aria-hidden": "true" }, t.region)),
        el("div", { class: "trip-body" }, [
          el("p", { class: "trip-meta" }, [el("span", { class: "trip-region" }, t.region), el("span", null, t.date)]),
          el("h4", { class: "trip-title" }, t.title),
          el("p", { class: "trip-text" }, t.content),
          t.more ? thumbRow(t.more, "thumb-row--trip") : null,
          el("ul", { class: "trip-places" }, t.places.map((pl) => el("li", null, pl)))
        ])
      ])))
    ]));

    const bs = D.bookshelf;
    if (bs) root.appendChild(el("section", { class: "sec", id: anchorId("theme", "bookshelf") }, [
      secTitle(null, bs.title),
      el("p", { class: "sec-lead" }, bs.lead),
      el("div", { class: "shelf shelf--read" }, bs.books.map((b) => el("div", { class: "mini-book" }, [
        el("span", { class: "mini-book-title" }, `『${b.title}』`),
        el("span", { class: "mini-book-role" }, `${b.author} · ${b.note}`)
      ]))),
      el("ul", { class: "resource-list" }, bs.resources.map((r) => el("li", { class: "resource" }, [
        el("strong", { class: "resource-name" }, r.name),
        el("span", { class: "resource-desc" }, r.desc)
      ])))
    ]));
  }

  /* =========================================================
   * Ⅱ-2-나~바. 프로그램
   * ========================================================= */
  function infoGrid(blocks) {
    return el("div", { class: "info-grid" }, blocks.map((b) => el("div", {
      class: "info-row" + (b.label === "핵심 성과" ? " info-row--highlight" : "")
    }, [
      el("div", { class: "info-label" }, b.label),
      el("div", { class: "info-body" }, bulletList(b.items))
    ])));
  }

  function renderPrograms() {
    $("#programsHead").replaceWith(pageHead(`${D.theme.chapter}-${D.timeline.sectionNo} · ${D.timeline.sectionTitle}`, "프로그램", "학교별 수업 사례와 프로그램 운영 기록"));
    const body = $("#programsBody");
    const toc = [];
    const addSec = (key, label, node, sub) => { node.id = anchorId("programs", key); body.appendChild(node); toc.push({ key, label, sub }); };

    // 나·다
    D.activities.forEach((a) => {
      addSec(a.id, `${a.no}. ${a.title}`, el("section", { class: "sec" }, [
        secTitle(a.no, a.title), bulletList(a.items), photoStrip(a.photoGroups)
      ]));
    });

    // 라: 프로그램 서가 + 필터 + 원문 표
    const intro = D.programsIntro;
    const grid = el("div", { class: "book-grid" }, D.programs.map((p) => bookCard(p)));
    const chips = el("div", { class: "chip-group", role: "toolbar", "aria-label": "활동 단계 필터" },
      D.programStages.map((s) => {
        const n = s.id === "all" ? D.programs.length : D.programs.filter((p) => p.stage === s.id).length;
        return el("button", {
          class: "chip", type: "button", "aria-pressed": s.id === "all" ? "true" : "false", "data-stage": s.id,
          onclick: (e) => {
            $$(".chip", chips).forEach((c) => c.setAttribute("aria-pressed", String(c === e.currentTarget)));
            $$(".book-card", grid).forEach((c) => { c.hidden = !(s.id === "all" || c.dataset.stage === s.id); });
          }
        }, [s.label, el("span", { class: "count" }, String(n))]);
      }));
    const table = el("div", { class: "table-wrap" }, el("table", { class: "data-table" }, [
      el("caption", null, "프로그램 운영 표"),
      el("thead", null, el("tr", null, intro.columns.map((c) => el("th", { scope: "col" }, c)))),
      el("tbody", null, D.programs.map((p) => el("tr", null, [
        el("th", { scope: "row" }, p.title), el("td", null, p.summary), el("td", null, p.tools.join(", ")), el("td", null, p.output)
      ])))
    ]));
    addSec("list", `${intro.no}. ${intro.title}`, el("section", { class: "sec" }, [
      secTitle(intro.no, intro.title), bulletList(intro.items),
      el("div", { style: "margin-top:24px" }, [chips, grid]),
      el("details", { style: "margin-top:32px" }, [
        el("summary", { class: "more-link", style: "cursor:pointer" }, "원문 표로 보기"),
        el("div", { style: "margin-top:12px" }, table)
      ])
    ]));

    // 라-1)~3) 상세
    D.programs.filter((p) => p.detail).forEach((p) => {
      const d = p.detail;
      const kids = [
        el("div", { class: "detail-head" }, [subTitle(d.no, d.title, "h3"), el("span", { class: "tag tag--accent" }, stageLabel(p.stage))]),
        infoGrid(d.blocks)
      ];
      if (d.books) {
        kids.push(el("h5", { class: "sub-title" }, "수업 도서"));
        kids.push(el("div", { class: "shelf" }, d.books.map((b) => el("div", { class: "mini-book" }, [
          el("span", { class: "mini-book-title" }, `『${b.title}』`), el("span", { class: "mini-book-role" }, b.role)
        ]))));
      }
      if (d.lessons) {
        kids.push(el("h5", { class: "sub-title" }, `차시별 수업 (${d.lessons.length}차시)`));
        kids.push(el("ol", { class: "lesson-list" }, d.lessons.map((l) => lessonCard(l, false))));
      }
      if (d.outcomes) {
        kids.push(infoGrid([{ label: d.outcomes.label, items: d.outcomes.items }]));
        kids.push(el("div", { class: "shelf" }, d.outcomes.studentBooks.map((b) => el("div", { class: "mini-book mini-book--student" }, [
          el("span", { class: "mini-book-title" }, `『${b.title}』`),
          el("span", { class: "tag status" + (b.status === "작업 중" ? " tag--accent" : "") }, b.status)
        ]))));
      }
      kids.push(photoStrip(p.photoGroup ? [p.photoGroup] : []));
      addSec(p.id, `${d.no} ${p.title}`, el("section", { class: "sec program-detail" }, kids), true);
    });

    // 마
    const g = D.generalization;
    addSec("generalization", `${g.no}. 일반화 자료 구성(안)`, el("section", { class: "sec" }, [
      secTitle(g.no, g.title), bulletList(g.items),
      el("div", { class: "table-wrap", style: "margin-top:16px" }, el("table", { class: "data-table" }, [
        el("thead", null, el("tr", null, g.columns.map((c) => el("th", { scope: "col" }, c)))),
        el("tbody", null, g.rows.map((r) => el("tr", null, [el("th", { scope: "row" }, r.part), el("td", null, r.content)])))
      ]))
    ]));

    // 바
    const o = D.operation;
    addSec("operation", `${o.no}. 역할 분담·어려운 점·극복`, el("section", { class: "sec" }, [
      secTitle(o.no, o.title),
      el("ul", { class: "label-list" }, o.items.map((i) => el("li", null, [el("span", { class: "lbl" }, i.label), el("span", null, i.text)])))
    ]));

    buildToc($("#programsToc"), "programs", toc);
  }

  /* =========================================================
   * Ⅲ. 연구 결과
   * ========================================================= */
  function renderResults() {
    const r = D.results;
    $("#resultsHead").replaceWith(pageHead(r.chapter, r.title));
    const body = $("#resultsBody");
    const toc = [];

    const a = r.achievements;
    const secA = el("section", { class: "sec", id: anchorId("results", "achievements") }, [secTitle(a.no, a.title)]);
    toc.push({ key: "achievements", label: `${a.no}. ${a.title}` });
    a.groups.forEach((g, i) => {
      const key = `achievements-${i}`;
      const block = el("div", { id: anchorId("results", key) }, [subTitle(g.no, g.title), bulletList(g.items)]);
      if (g.list) block.appendChild(el("div", { class: "shelf", style: "margin-top:16px" }, g.list.map((t) => el("div", { class: "mini-book mini-book--student" }, [
        el("span", { class: "mini-book-title" }, t), el("span", { class: "mini-book-role" }, "산출물")
      ]))));
      secA.appendChild(block);
      toc.push({ key, label: `${g.no}. ${g.title}`, sub: true });
    });
    const pb = r.publishing;
    if (pb) {
      secA.appendChild(el("div", { class: "publish", id: anchorId("results", "publishing") }, [
        subTitle(null, pb.title),
        el("p", { class: "sec-lead" }, pb.lead),
        el("ol", { class: "publish-steps" }, pb.steps.map((st) => el("li", { class: "publish-step" }, [
          el("strong", null, st.label), el("span", null, st.text)
        ]))),
        el("div", { class: "shelf", style: "margin-top:24px" }, pb.books.map((t) => el("div", { class: "mini-book mini-book--student" }, [
          el("span", { class: "mini-book-title" }, `『${t}』`), el("span", { class: "mini-book-role" }, "완성된 학생 책")
        ])))
      ]));
      toc.push({ key: "publishing", label: pb.title, sub: true });
    }
    body.appendChild(secA);

    [["futurePlans", r.futurePlans], ["suggestions", r.suggestions]].forEach(([key, s]) => {
      body.appendChild(el("section", { class: "sec", id: anchorId("results", key) }, [secTitle(s.no, s.title), bulletList(s.items)]));
      toc.push({ key, label: `${s.no}. ${s.title}` });
    });

    buildToc($("#resultsToc"), "results", toc);
  }

  /* ---------- 목차 + 스크롤스파이 ---------- */
  function buildToc(ol, view, entries) {
    entries.forEach((t) => ol.appendChild(el("li", { class: t.sub ? "toc-sub" : null },
      el("a", { href: `#${view}/${t.key}`, "data-target": anchorId(view, t.key) }, t.label))));
    if (!("IntersectionObserver" in window)) return;
    const links = $$("a", ol);
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((l) => l.classList.toggle("is-active", l.dataset.target === en.target.id));
        const active = links.find((l) => l.classList.contains("is-active"));
        if (active && ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: active.offsetLeft - 16, behavior: "smooth" });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    entries.forEach((t) => { const n = document.getElementById(anchorId(view, t.key)); if (n) io.observe(n); });
  }

  /* =========================================================
   * 갤러리
   * ========================================================= */
  let galleryFilter = "all";
  function renderGallery() {
    $("#galleryCount").textContent = `활동 사진 ${D.gallery.length}장`;
    const filters = $("#galleryFilters");
    D.galleryGroups.forEach((g) => {
      const n = g.id === "all" ? D.gallery.length : photosOf(g.id).length;
      filters.appendChild(el("button", {
        class: "chip", type: "button", "data-group": g.id, "aria-pressed": g.id === "all" ? "true" : "false",
        onclick: () => setGalleryFilter(g.id)
      }, [g.label, el("span", { class: "count" }, String(n))]));
    });
    const grid = $("#galleryGrid");
    const visible = () => D.gallery.filter((p) => galleryFilter === "all" || p.group === galleryFilter);
    D.gallery.forEach((ph) => grid.appendChild(photoButton(ph, visible, () => visible().indexOf(ph))));
  }
  function setGalleryFilter(id) {
    if (!D.galleryGroups.some((g) => g.id === id)) id = "all";
    galleryFilter = id;
    $$("#galleryFilters .chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.group === id)));
    $$("#galleryGrid .photo-item").forEach((b) => { b.hidden = !(id === "all" || b.dataset.group === id); });
  }

  /* =========================================================
   * 회원
   * ========================================================= */
  function renderMembers() {
    $("#membersTitle").textContent = D.membersInfo.title;
    const grid = $("#membersGrid");
    D.members.forEach((m) => {
      const lead = m.role !== "회원";
      // 도서 대출 카드 디자인
      grid.appendChild(el("article", { class: "member-card" + (lead ? " member-card--lead" : "") }, [
        el("div", { class: "member-card-head" }, [el("span", null, "DODAM · MEMBER"), el("span", { class: "member-no" }, `No. ${String(m.no).padStart(2, "0")}`)]),
        el("h3", { class: "member-name" }, m.name),
        el("dl", { class: "member-rows" }, [
          el("div", null, [el("dt", null, "소속"), el("dd", null, m.org)]),
          el("div", null, [el("dt", null, "직위"), el("dd", null, m.position)]),
          el("div", null, [el("dt", null, "역할"), el("dd", null, m.role)])
        ]),
        el("span", { class: "member-stamp", "aria-hidden": "true" }, m.role)
      ]));
    });
  }


  /* =========================================================
   * 연구회가 개발한 웹앱 (외부 링크 · 맛보기 · QR · 링크 복사)
   * ========================================================= */
  const APPS = (D.webApps && D.webApps.items) || [];
  const appById = (id) => APPS.find((a) => a.id === id);
  const FONT = "Pretendard Variable, Pretendard, Noto Sans KR, sans-serif";

  // 앱 아이콘 (장식용 SVG)
  function appIcon(id, size = 56) {
    const svg = {
      pilsa: `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true" focusable="false">
        <rect width="64" height="64" rx="16" fill="#F6F5F0"/><rect x=".75" y=".75" width="62.5" height="62.5" rx="15.25" fill="none" stroke="#E2DFD4" stroke-width="1.5"/>
        <rect x="10" y="10" width="36" height="36" rx="3" fill="#fff" stroke="#4C6B4B" stroke-width="2.2"/>
        <path d="M28 11v34M11 28h34" stroke="#4C6B4B" stroke-width="1.3" stroke-dasharray="2.4 2.4" opacity=".4"/>
        <text x="28" y="36.6" text-anchor="middle" font-size="23" font-weight="800" fill="#4C6B4B" font-family="${FONT}">가</text>
        <g transform="translate(40 40) rotate(-45)"><path d="M0 0l-4 8h8z" fill="#F6D7A7"/><path d="M0 0l-1.6 3.2h3.2z" fill="#1F2421"/><rect x="-4" y="8" width="8" height="13" fill="#F08A24"/><rect x="-4" y="21" width="8" height="2.2" fill="#C9D3CD"/><rect x="-4" y="23.2" width="8" height="3.8" rx="1.2" fill="#F4A7A0"/></g>
      </svg>`,
      quiz: `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true" focusable="false">
        <rect width="64" height="64" rx="16" fill="#405E44"/>
        <path d="M14 11h36a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H27l-8 7v-7h-5a6 6 0 0 1-6-6V17a6 6 0 0 1 6-6z" fill="#FBF7EC"/>
        <text x="32" y="34.5" text-anchor="middle" font-size="19" font-weight="800" fill="#405E44" font-family="${FONT}">맞춤</text>
        <circle cx="48" cy="47" r="10" fill="#DDAC46" stroke="#405E44" stroke-width="2.5"/>
        <path d="M43.6 47.2l3 3 5.6-6.2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
    }[id];
    const s = el("span", { class: "app-icon" });
    s.innerHTML = svg || "";
    return s;
  }
  const shortHost = (url) => { try { const u = new URL(url); return `${u.host}${u.pathname.replace(/\/$/, "")}`; } catch (e) { return url; } };

  // 바로 시작 버튼 (새 창)
  function launchBtn(app, label = "바로 시작하기", extra = "") {
    return el("a", { class: `app-btn app-btn--launch ${extra}`.trim(), href: app.url, target: "_blank", rel: "noopener" }, [
      el("span", null, label), el("span", { class: "sr-only" }, " (새 창에서 열림)")
    ]);
  }
  function copyBtn(app) {
    return el("button", { class: "app-btn app-btn--line", type: "button", onclick: () => copyLink(app) }, [iconSvg("link"), el("span", null, "링크 복사")]);
  }
  function qrBtn(app) {
    return el("button", { class: "app-btn app-btn--line app-btn--qr", type: "button", onclick: (e) => openQr(app, e.currentTarget) }, [iconSvg("qr"), el("span", null, "QR 크게 보기")]);
  }
  function iconSvg(name) {
    const paths = {
      link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
      qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>',
      speaker: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'
    };
    const s = el("span", { class: "ico", "aria-hidden": "true" });
    s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[name] || ""}</svg>`;
    return s;
  }

  // 알림
  let toastTimer = null;
  function toast(msg) {
    const t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-on"), 2800);
  }
  async function copyLink(app) {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(app.url); ok = true; }
    } catch (e) { ok = false; }
    if (!ok) {
      const ta = el("textarea", { readonly: true, style: "position:fixed;left:-9999px;top:0;opacity:0" });
      ta.value = app.url; document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      ta.remove();
    }
    toast(ok ? `‘${app.name}’ 주소를 복사했어요. 학생들에게 보내 주세요.` : `주소: ${app.url}`);
  }

  // QR 크게 보기 (교실 화면에 띄우기)
  let qrOpener = null;
  function openQr(app, from) {
    const dlg = $("#qrDialog");
    if (!dlg || typeof dlg.showModal !== "function") { window.open(app.url, "_blank", "noopener"); return; }
    qrOpener = from || null;
    $("#qrTitle").textContent = app.name;
    const img = $("#qrImg"); img.src = app.qr; img.alt = `${app.name} 바로가기 QR 코드`;
    $("#qrUrl").textContent = shortHost(app.url);
    $("#qrOpen").href = app.url;
    dlg.showModal();
  }
  function initQrDialog() {
    const dlg = $("#qrDialog");
    if (!dlg) return;
    $("#qrClose").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", () => { if (qrOpener) qrOpener.focus(); });
  }

  // 홈: 웹앱 바로 실행 카드
  function renderHomeApps() {
    const news = $("#heroNews");
    if (news && APPS.length) appendChildren(news, [
      el("span", { class: "new-badge" }, "NEW"),
      el("span", null, `연구회가 만든 웹앱 ${APPS.length}종을 만나 보세요`),
      el("span", { class: "arrow", "aria-hidden": "true" }, "→")
    ]);
    const grid = $("#homeApps");
    if (!grid) return;
    APPS.forEach((app, i) => grid.appendChild(el("article", { class: `app-card app-card--${app.id} reveal`, style: `--d:${i}` }, [
      el("a", { class: "app-card-shot", href: app.url, target: "_blank", rel: "noopener", tabindex: "-1", "aria-hidden": "true" }, [
        el("span", { class: "browser" }, [
          el("span", { class: "browser-bar" }, [el("i"), el("i"), el("i"), el("span", { class: "browser-url" }, shortHost(app.url))]),
          safeImg(app.shotDesktop, "")
        ])
      ]),
      el("div", { class: "app-card-body" }, [
        el("div", { class: "app-card-title" }, [
          appIcon(app.id, 52),
          el("div", null, [
            el("p", { class: "app-card-cat" }, `APP ${app.no} · ${app.category}`),
            el("h3", { class: "app-card-name" }, app.name)
          ])
        ]),
        el("p", { class: "app-card-tagline" }, app.tagline),
        el("ul", { class: "app-chips" }, [app.target, "무료", "로그인 없음"].map((c) => el("li", null, c))),
        el("div", { class: "app-card-actions" }, [
          launchBtn(app),
          el("a", { class: "app-btn app-btn--ghost", href: `#apps/${app.id}` }, "사용법 · 맛보기")
        ])
      ])
    ])));
  }

  // 웹앱 화면
  function renderApps() {
    const W = D.webApps;
    const root = $("#appsBody");
    if (!W || !root) return;
    root.appendChild(el("div", { class: "page-head" }, [
      el("p", { class: "chapter-no" }, W.kicker),
      el("h2", { class: "page-title" }, W.title),
      el("p", { class: "page-lead" }, W.lead)
    ]));
    root.appendChild(el("ul", { class: "app-promise" }, W.promise.map((p, i) => el("li", { class: "reveal", style: `--d:${i}` }, [
      el("b", null, p.title), el("span", null, p.text)
    ]))));
    root.appendChild(el("nav", { class: "app-switch", "aria-label": "웹앱 바로가기" }, APPS.map((app) => el("a", { href: `#apps/${app.id}`, class: `app-switch--${app.id}` }, [
      appIcon(app.id, 44),
      el("span", null, [el("small", null, `APP ${app.no} · ${app.category}`), el("b", null, app.name)]),
      el("span", { class: "arrow", "aria-hidden": "true" }, "↓")
    ]))));

    APPS.forEach((app, i) => {
      const art = el("article", { class: `app-feature app-feature--${app.id}${i % 2 ? " is-flip" : ""}`, id: anchorId("apps", app.id), "aria-labelledby": `appName-${app.id}` });
      // 1) 소개 + 기기 목업
      art.appendChild(el("div", { class: "app-feature-hero" }, [
        el("a", { class: "app-stage reveal", href: app.url, target: "_blank", rel: "noopener", "aria-label": `${app.name} 화면 미리보기 (새 창에서 열기)` }, [
          el("span", { class: "app-stage-blob", "aria-hidden": "true" }),
          el("span", { class: "device-laptop" }, [el("span", { class: "device-screen" }, safeImg(app.shotDesktop, ""))]),
          el("span", { class: "device-phone" }, [el("span", { class: "device-screen" }, safeImg(app.shotMobile, ""))])
        ]),
        el("div", { class: "app-intro reveal", style: "--d:1" }, [
          el("p", { class: "app-kicker" }, `APP ${app.no} · ${app.category}`),
          el("h3", { class: "app-name", id: `appName-${app.id}` }, [appIcon(app.id, 60), el("span", null, app.name)]),
          el("p", { class: "app-tagline" }, app.tagline),
          el("p", { class: "app-desc" }, app.desc),
          el("dl", { class: "app-meta" }, [
            el("div", null, [el("dt", null, "대상"), el("dd", null, app.target)]),
            el("div", null, [el("dt", null, "기기"), el("dd", null, "태블릿 · 휴대폰 · 컴퓨터")]),
            el("div", null, [el("dt", null, "이용"), el("dd", null, "무료 · 로그인 없음")])
          ]),
          el("div", { class: "app-actions" }, [launchBtn(app, "바로 시작하기", "app-btn--xl"), copyBtn(app), qrBtn(app)]),
          el("button", { class: "app-qr-mini", type: "button", onclick: (e) => openQr(app, e.currentTarget) }, [
            el("img", { src: app.qr, alt: "", width: "72", height: "72", loading: "lazy" }),
            el("span", null, [el("b", null, "교실에서는 QR로"), "태블릿 카메라로 찍으면 바로 열려요. 누르면 크게 보여요."])
          ])
        ])
      ]));

      // 2) 할 수 있는 것
      art.appendChild(el("section", { class: "app-sec" }, [
        el("h4", { class: "app-sec-title" }, "할 수 있는 것"),
        el("ol", { class: "app-features", style: `--cols:${app.features.length % 3 === 0 ? 3 : 4}` }, app.features.map((f, k) => el("li", { class: "reveal", style: `--d:${k % 3}` }, [
          el("span", { class: "app-feature-no", "aria-hidden": "true" }, String(k + 1).padStart(2, "0")),
          el("b", null, f.title), el("span", null, f.text)
        ])))
      ]));

      // 3) 수준 + 사용 순서
      art.appendChild(el("div", { class: "app-sec app-sec--split" }, [
        el("section", null, [
          el("h4", { class: "app-sec-title" }, `${app.levels.length}단계 수준`),
          el("ol", { class: "app-levels", style: `--n:${app.levels.length}` }, app.levels.map((lv, k) => el("li", { style: `--k:${k}` }, [
            el("span", { class: "lv-name" }, lv.name),
            el("b", null, lv.label),
            el("span", { class: "lv-ex" }, lv.example)
          ])))
        ]),
        el("section", null, [
          el("h4", { class: "app-sec-title" }, "이렇게 써요"),
          el("ol", { class: "app-steps" }, app.steps.map((st, k) => el("li", null, [
            el("span", { class: "step-who" }, /^\d+$/.test(st.who) ? `STEP ${st.who}` : st.who),
            el("span", null, st.text)
          ])))
        ])
      ]));

      // 4) 맛보기
      const demo = app.demo && app.demo.type === "trace" ? traceDemo(app) : app.demo && app.demo.type === "quiz" ? quizDemo(app) : null;
      if (demo) art.appendChild(el("section", { class: "app-try" }, [
        el("div", { class: "app-try-copy" }, [
          el("p", { class: "app-kicker" }, "여기서 맛보기"),
          el("h4", { class: "app-try-title" }, app.demo.type === "trace" ? "연한 글씨를 따라 써 보세요" : "바른 말을 골라 보세요"),
          el("p", null, app.demo.type === "trace"
            ? "손가락, 펜, 마우스로 글씨 위를 따라 쓰고 ‘다 썼어요’를 눌러 보세요. 진짜 앱에서는 수준별 문장 100개와 칭찬 스티커, 학습 기록이 기다려요."
            : "맛보기 문제 3개예요. 진짜 퀴즈에는 수준별 90문항과 점수, 오답 노트가 있어요."),
          launchBtn(app, "진짜 앱에서 해 보기")
        ]),
        demo
      ]));
      art.appendChild(el("p", { class: "app-tip" }, [el("b", null, "TIP"), app.tip]));
      root.appendChild(art);
    });
  }

  // 맛보기 1: 따라 쓰기 (캔버스)
  function traceDemo(app) {
    const sentence = app.demo.sentence;
    const colors = [["검정", "#1F2421"], ["파랑", "#2E5C9A"], ["빨강", "#C2452D"], ["초록", "#3B7A4A"]];
    let color = colors[0][1], strokes = [], cur = null, dpr = 1;
    const words = sentence.replace(/[.!?]/g, "").split(/\s+/);
    const guide = el("div", { class: "trace-guide", "aria-hidden": "true" });
    words.forEach((w, wi) => {
      if (wi) guide.appendChild(el("span", { class: "trace-gap" }));
      Array.from(w).forEach((ch) => guide.appendChild(el("span", { class: "trace-cell" }, ch)));
    });
    const canvas = el("canvas", { class: "trace-canvas", role: "img", "aria-label": `따라 쓰기 칸: ${sentence}` });
    const pad = el("div", { class: "trace-pad" }, [guide, canvas]);
    const ctx = canvas.getContext("2d");
    const feedback = el("p", { class: "trace-feedback", "aria-live": "polite" });
    const wrap = el("div", { class: "trace" });

    let lineW = 7; // 칸 크기에 맞춘 펜 굵기 (fit에서 다시 잼)
    function seg(c, a, b) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      ctx.strokeStyle = c; ctx.lineWidth = lineW; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(a[0] * w, a[1] * h); ctx.lineTo(b[0] * w, b[1] * h); ctx.stroke();
    }
    function redraw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      strokes.forEach((s) => { if (s.p.length === 1) seg(s.c, s.p[0], s.p[0]); for (let i = 1; i < s.p.length; i++) seg(s.c, s.p[i - 1], s.p[i]); });
    }
    function fit() {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cell = guide.querySelector(".trace-cell");
      lineW = Math.max(4, (cell ? cell.getBoundingClientRect().width : r.height) * 0.11);
      redraw();
    }
    if ("ResizeObserver" in window) new ResizeObserver(fit).observe(pad); else window.addEventListener("resize", fit);
    const pos = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    canvas.addEventListener("pointerdown", (e) => {
      if (e.button > 0) return;
      e.preventDefault();
      // ResizeObserver가 없거나 늦게 온 기기(구형 태블릿 등)에서도 첫 획 전에 크기를 맞춤
      const r = canvas.getBoundingClientRect();
      if (r.width && canvas.width !== Math.round(r.width * Math.min(window.devicePixelRatio || 1, 2))) fit();
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      wrap.classList.remove("is-done"); feedback.textContent = "";
      cur = { c: color, p: [pos(e)] }; strokes.push(cur); seg(cur.c, cur.p[0], cur.p[0]);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!cur) return;
      const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      (list.length ? list : [e]).forEach((pe) => { const p = pos(pe); const last = cur.p[cur.p.length - 1]; cur.p.push(p); seg(cur.c, last, p); });
    });
    const end = () => { cur = null; };
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);

    const colorBtns = colors.map(([name, c], i) => el("button", {
      class: "trace-color", type: "button", style: `--c:${c}`, "aria-label": `${name} 색`, "aria-pressed": i === 0 ? "true" : "false",
      onclick: (e) => { color = c; colorBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget))); }
    }));
    const canSpeak = "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
    const listen = canSpeak ? el("button", { class: "trace-listen", type: "button", onclick: () => {
      try { window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(sentence); u.lang = "ko-KR"; u.rate = 0.85; window.speechSynthesis.speak(u); } catch (err) { /* noop */ }
    } }, [iconSvg("speaker"), el("span", null, "듣기")]) : null;

    appendChildren(wrap, [
      el("div", { class: "trace-head" }, [
        el("span", { class: "trace-heart", "aria-hidden": "true" }, "♥"),
        el("p", { class: "trace-sentence" }, sentence),
        listen
      ]),
      pad,
      el("div", { class: "trace-tools" }, [
        el("div", { class: "trace-colors", role: "group", "aria-label": "펜 색" }, colorBtns),
        el("button", { class: "trace-clear", type: "button", onclick: () => { strokes = []; redraw(); wrap.classList.remove("is-done"); feedback.textContent = ""; } }, "지우기"),
        el("button", { class: "trace-done", type: "button", onclick: () => {
          if (!strokes.length) { feedback.textContent = "연한 글씨 위를 먼저 따라 써 보세요."; return; }
          wrap.classList.remove("is-done"); void wrap.offsetWidth; wrap.classList.add("is-done");
          feedback.textContent = "참 잘했어요! 칭찬 스티커를 받았어요.";
        } }, "다 썼어요")
      ]),
      feedback,
      el("span", { class: "trace-sticker", "aria-hidden": "true" }, [el("span", { class: "star" }, "★"), "참 잘했어요!"])
    ]);
    return wrap;
  }

  // 맛보기 2: 맞춤법 퀴즈
  function quizDemo(app) {
    const qs = app.demo.questions;
    let i = 0;
    const box = el("div", { class: "quiz-demo", "aria-live": "polite" });
    function render() {
      box.textContent = "";
      if (i >= qs.length) {
        appendChildren(box, [
          el("p", { class: "quiz-end-badge", "aria-hidden": "true" }, "★"),
          el("p", { class: "quiz-end-title" }, "맛보기 끝! 잘했어요."),
          el("p", { class: "quiz-end-text" }, "진짜 퀴즈에는 수준별 90문항과 점수, 오답 노트가 있어요."),
          el("div", { class: "quiz-end-actions" }, [
            launchBtn(app, "진짜 퀴즈 풀기"),
            el("button", { class: "app-btn app-btn--line", type: "button", onclick: () => { i = 0; render(); } }, "처음부터")
          ])
        ]);
        return;
      }
      const q = qs[i];
      const blank = el("span", { class: "quiz-blank" }, " ");
      const feedback = el("p", { class: "quiz-feedback" });
      const tip = el("div", { class: "quiz-tip", hidden: true }, [el("b", null, "기억 팁"), el("span", null, q.tip)]);
      const next = el("button", { class: "app-btn app-btn--launch quiz-next", type: "button", hidden: true, onclick: () => { i++; render(); } }, i === qs.length - 1 ? "결과 보기" : "다음 문제");
      const opts = q.options.map((o, k) => el("button", { class: "quiz-opt", type: "button", onclick: (e) => {
        const b = e.currentTarget;
        if (k === q.answer) {
          b.classList.add("is-correct");
          opts.forEach((x) => { x.disabled = true; });
          blank.textContent = o; blank.classList.add("is-filled");
          feedback.textContent = "정답이에요!"; feedback.className = "quiz-feedback is-good";
          tip.hidden = false; next.hidden = false; next.focus({ preventScroll: true });
        } else {
          b.classList.add("is-wrong"); b.disabled = true;
          feedback.textContent = "아쉬워요. 다시 골라 볼까요?"; feedback.className = "quiz-feedback is-bad";
          tip.hidden = false;
        }
      } }, o));
      appendChildren(box, [
        el("div", { class: "quiz-top" }, [el("span", { class: "quiz-level" }, q.level), el("span", null, `${i + 1} / ${qs.length}`)]),
        el("p", { class: "quiz-sentence" }, [q.before, blank, q.after]),
        el("div", { class: "quiz-options", style: `--n:${q.options.length}` }, opts),
        feedback, tip, next
      ]);
    }
    render();
    return box;
  }

  /* =========================================================
   * 푸터
   * ========================================================= */
  function renderFooter() {
    $("#footerReport").textContent = D.meta.reportTitle;
    // 연구회 명칭 의미(원문)를 큰 문장으로
    const meaning = D.about.sections[0].items[0].replace(/을 뜻함$/, "");
    const key = "직접 만드는";
    const fs = $("#footerStatement");
    if (meaning.includes(key)) { const [a, b] = meaning.split(key); appendChildren(fs, [a, el("em", null, key), el("span", { class: "nb" }, b.trim() ? " " + b.trim() : "")]); }
    else fs.textContent = meaning;
    $("#footerYear").textContent = D.meta.year;
    const ci = $("#footerCi");
    D.meta.ci.forEach((c) => ci.appendChild(safeImg(c.src, c.alt)));
    // 브랜드·기관 로고 줄 아래에 웹앱 바로가기 줄을 따로 둠
    const inner = ci.closest(".footer-inner");
    if (APPS.length && inner) inner.parentElement.insertBefore(el("div", { class: "footer-apps" }, [
      el("a", { class: "footer-apps-title", href: "#apps" }, "연구회 웹앱"),
      ...APPS.map((app) => el("a", { href: app.url, target: "_blank", rel: "noopener" }, [app.name, el("span", { class: "sr-only" }, " (새 창에서 열림)")]))
    ]), inner.nextSibling);
  }

  /* =========================================================
   * 라이트박스
   * ========================================================= */
  const Lightbox = (() => {
    const box = $("#lightbox"), img = $("#lbImg"), cap = $("#lbCaption"), cnt = $("#lbCount");
    let list = [], idx = 0, opener = null, touchX = null;

    function show() {
      const p = list[idx];
      img.src = p.src; img.alt = p.caption;
      cap.textContent = p.caption;
      cnt.textContent = `${idx + 1} / ${list.length}`;
      const single = list.length < 2;
      $("#lbPrev").hidden = single; $("#lbNext").hidden = single;
    }
    function open(l, i, from) {
      if (!l.length) return;
      list = l; idx = Math.max(0, i); opener = from || null;
      show(); box.hidden = false; document.body.style.overflow = "hidden";
      $("#lbClose").focus();
    }
    function close() {
      box.hidden = true; document.body.style.overflow = ""; img.src = "";
      if (opener) opener.focus();
    }
    const step = (d) => { idx = (idx + d + list.length) % list.length; show(); };

    $("#lbClose").addEventListener("click", close);
    $("#lbPrev").addEventListener("click", () => step(-1));
    $("#lbNext").addEventListener("click", () => step(1));
    box.addEventListener("click", (e) => { if (e.target === box) close(); });
    document.addEventListener("keydown", (e) => {
      if (box.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "Tab") { // 포커스 가두기
        const f = $$("button:not([hidden])", box);
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    box.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      touchX = null;
    });
    return { open, close };
  })();

  /* =========================================================
   * 검색
   * ========================================================= */
  const searchIndex = [];
  function idx(view, anchor, path, texts) {
    (Array.isArray(texts) ? texts : [texts]).forEach((t) => { if (t) searchIndex.push({ view, anchor, path, text: String(t) }); });
  }
  function buildSearchIndex() {
    idx("home", null, "홈", [D.meta.reportTitle, D.meta.topic]);
    D.about.sections.forEach((s) => idx("about", s.no, `연구회 소개 › ${s.title}`, [s.value, ...(s.items || []), ...(s.paragraphs || [])]));
    idx("theme", "features", `활동 주제 › ${D.theme.background.title}`, D.theme.background.items);
    idx("theme", "features", `활동 주제 › ${D.theme.features.title}`, D.theme.features.items);
    D.timeline.rows.forEach((r) => idx("theme", "timeline", `활동 주제 › 추진 경과 › ${r.period}`, r.content));
    if (D.timeline.log) D.timeline.log.rows.forEach((r) => idx("theme", "timeline", `활동 주제 › 활동 일지 › ${r.date}`, [r.title, r.content]));
    if (D.fieldTrips) D.fieldTrips.items.forEach((t) => idx("theme", "trips", `활동 주제 › 현장 탐방`, [t.title, t.content, t.places.join(", ")]));
    if (D.bookshelf) {
      D.bookshelf.books.forEach((b) => idx("theme", "bookshelf", "활동 주제 › 함께 읽은 책", `『${b.title}』 ${b.author}`));
      D.bookshelf.resources.forEach((x) => idx("theme", "bookshelf", "활동 주제 › 추천 자료", `${x.name} ${x.desc}`));
    }
    if (D.about.logoStory) idx("about", "logo", "연구회 소개 › 로고 이야기", D.about.logoStory.paragraphs);
    if (D.results.publishing) idx("results", "publishing", `연구 결과 › ${D.results.publishing.title}`, [D.results.publishing.lead, ...D.results.publishing.steps.map((x) => x.text)]);
    D.activities.forEach((a) => idx("programs", a.id, `프로그램 › ${a.title}`, a.items));
    D.programs.forEach((p) => {
      const key = p.detail ? p.id : "list";
      idx("programs", "list", `프로그램 › ${p.title}`, [p.title, p.summary, p.tools.join(", "), p.output]);
      if (!p.detail) return;
      p.detail.blocks.forEach((b) => idx("programs", key, `프로그램 › ${p.title} › ${b.label}`, b.items));
      (p.detail.books || []).forEach((b) => idx("programs", key, `프로그램 › ${p.title} › 수업 도서`, `『${b.title}』 ${b.role}`));
      (p.detail.lessons || []).forEach((l) => idx("programs", key, `프로그램 › ${p.title} › ${l.session}차시`, [`[${l.tag}] ${l.activity}`, ...l.contents, l.method, l.materials]));
      if (p.detail.outcomes) idx("programs", key, `프로그램 › ${p.title} › 활동 결과물`, p.detail.outcomes.items);
    });
    D.generalization.rows.forEach((r) => idx("programs", "generalization", `프로그램 › 일반화 자료 › ${r.part}`, r.content));
    D.operation.items.forEach((i) => idx("programs", "operation", `프로그램 › ${i.label}`, i.text));
    D.results.achievements.groups.forEach((g, i) => idx("results", `achievements-${i}`, `연구 결과 › ${g.title}`, g.items));
    idx("results", "futurePlans", `연구 결과 › ${D.results.futurePlans.title}`, D.results.futurePlans.items);
    idx("results", "suggestions", `연구 결과 › ${D.results.suggestions.title}`, D.results.suggestions.items);
    D.galleryGroups.filter((g) => g.id !== "all").forEach((g) => idx("gallery", g.id, "갤러리", g.label));
    D.members.forEach((m) => idx("members", null, "회원", `${m.name} ${m.position} · ${m.org} · ${m.role}`));
    APPS.forEach((app) => {
      idx("apps", app.id, `연구회 웹앱 › ${app.name}`, [`${app.name} · ${app.category}`, app.tagline, app.desc, app.target]);
      app.features.forEach((f) => idx("apps", app.id, `연구회 웹앱 › ${app.name}`, `${f.title}: ${f.text}`));
      app.levels.forEach((lv) => idx("apps", app.id, `연구회 웹앱 › ${app.name} › 수준`, `${lv.name} ${lv.label} ${lv.example}`));
    });
  }

  function initSearch() {
    buildSearchIndex();
    const input = $("#searchInput"), box = $("#searchResults"), form = $("#searchForm");
    let results = [], sel = -1;

    function snippet(text, q) {
      const i = text.toLowerCase().indexOf(q.toLowerCase());
      const start = Math.max(0, i - 30);
      const s = (start > 0 ? "…" : "") + text.slice(start, i + q.length + 60) + (i + q.length + 60 < text.length ? "…" : "");
      const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
      return escapeHtml(s).replace(re, (m) => `<mark>${m}</mark>`);
    }
    function close() { box.hidden = true; input.setAttribute("aria-expanded", "false"); sel = -1; }
    function go(r) {
      location.hash = r.anchor ? `${r.view}/${r.anchor}` : r.view;
      input.value = ""; close(); input.blur();
    }
    function render(q) {
      box.innerHTML = "";
      if (q.length < 1) return close();
      const seen = new Set();
      results = searchIndex.filter((r) => {
        if (!r.text.toLowerCase().includes(q.toLowerCase())) return false;
        const k = r.path + r.text; if (seen.has(k)) return false; seen.add(k); return true;
      }).slice(0, 20);
      if (!results.length) box.appendChild(el("p", { class: "search-empty" }, `‘${q}’에 대한 결과가 없습니다.`));
      results.forEach((r, i) => box.appendChild(el("button", {
        class: "search-item", type: "button", role: "option", "aria-selected": "false", "data-i": i,
        onclick: () => go(r)
      }, [el("span", { class: "search-item-path" }, r.path), el("span", { class: "search-item-text", html: snippet(r.text, q) })])));
      box.hidden = false; input.setAttribute("aria-expanded", "true"); sel = -1;
    }
    function highlight(n) {
      const items = $$(".search-item", box);
      if (!items.length) return;
      sel = (n + items.length) % items.length;
      items.forEach((it, i) => it.setAttribute("aria-selected", String(i === sel)));
      items[sel].scrollIntoView({ block: "nearest" });
    }

    let timer;
    input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => render(input.value.trim()), 120); });
    input.addEventListener("focus", () => { if (input.value.trim()) render(input.value.trim()); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); highlight(sel + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); highlight(sel - 1); }
      else if (e.key === "Escape") { close(); }
    });
    form.addEventListener("submit", (e) => { e.preventDefault(); if (results.length) go(results[sel >= 0 ? sel : 0]); });
    document.addEventListener("click", (e) => { if (!form.contains(e.target)) close(); });
  }

  /* =========================================================
   * 라우팅 (해시 기반 탭 전환)
   * ========================================================= */
  const views = D.nav.map((n) => n.id);
  let currentView = null;
  function route() {
    const raw = decodeURIComponent(location.hash.replace(/^#/, ""));
    let [view, anchor] = raw.split("/");
    if (!views.includes(view)) { view = "home"; anchor = null; }

    const changed = currentView !== view;
    currentView = view;
    $$(".view").forEach((v) => {
      v.hidden = v.dataset.view !== view;
      if (!v.hidden && changed) { v.classList.remove("is-entering"); void v.offsetWidth; v.classList.add("is-entering"); }
    });
    $$("#mainNav .tab").forEach((t) => t.setAttribute("aria-selected", String(t.dataset.view === view)));
    const activeTab = $(`#mainNav .tab[data-view="${view}"]`);
    if (activeTab) activeTab.scrollIntoView({ block: "nearest", inline: "nearest" });
    moveIndicator();

    const navItem = D.nav.find((n) => n.id === view);
    document.title = view === "home" ? `${D.meta.siteName} | ${D.meta.subtitle}` : `${navItem.label} | ${D.meta.siteName}`;

    if (view === "gallery") { setGalleryFilter(anchor || "all"); anchor = null; }

    requestAnimationFrame(() => {
      const target = anchor && document.getElementById(anchorId(view, anchor));
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      else window.scrollTo({ top: 0 });
    });
  }

  /* =========================================================
   * 인터랙션: 헤더 상태, 읽기 진행바, 탭 인디케이터, 스크롤 리빌,
   * 숫자 카운터, 3D 도서 틸트, 히어로 패럴랙스, 커서, 단축키
   * ========================================================= */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function moveIndicator() {
    const ind = $("#tabIndicator");
    const a = $('#mainNav .tab[aria-selected="true"]');
    if (!ind || !a) return;
    ind.style.width = `${a.offsetWidth}px`;
    ind.style.transform = `translateX(${a.offsetLeft}px)`;
  }

  function countUp(node) {
    const target = Number(node.dataset.count);
    if (reduceMotion || !target) return;
    const t0 = performance.now(), dur = 1400;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      node.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    };
    node.textContent = "0";
    requestAnimationFrame(tick);
  }

  function initInteractions() {
    // 탭 인디케이터를 탭 목록 안으로 옮겨 가로 스크롤과 함께 움직이게 함
    const ind = $("#tabIndicator");
    if (ind) $("#mainNav").prepend(el("li", { role: "presentation", "aria-hidden": "true", style: "display:contents" }, ind));
    window.addEventListener("resize", moveIndicator);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveIndicator);

    // 스크롤 상태
    const header = $("#siteHeader"), bar = $("#readProgress"), toTop = $("#toTop");
    let ticking = false;
    const onScroll = () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
        header.classList.toggle("is-scrolled", y > 8);
        bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
        toTop.classList.toggle("is-visible", y > 700);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

    // 스크롤 리빌 대상 지정 (카드뉴스 내부 제외)
    const sel = ".page-head, .sec, .book-card, .photo-item, .member-card, .timeline-item, .lesson-card, .info-grid, .label-list > li, .shelf, .table-wrap, .chip-group";
    $$(sel).forEach((n) => {
      if (n.closest(".cardnews") || n.classList.contains("reveal")) return;
      n.classList.add("reveal");
      const sibs = Array.from(n.parentElement.children);
      n.style.setProperty("--d", String(sibs.indexOf(n) % 6));
    });
    const hero = $("#homeTitle");
    if (!("IntersectionObserver" in window) || reduceMotion) {
      $$(".reveal").forEach((n) => n.classList.add("is-in"));
      hero.classList.add("is-in");
    } else {
      const io = new IntersectionObserver((ents) => ents.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        $$("[data-count]", e.target).forEach(countUp);
        io.unobserve(e.target);
      }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      $$(".reveal").forEach((n) => io.observe(n));
      requestAnimationFrame(() => setTimeout(() => hero.classList.add("is-in"), 80));
    }

    if (reduceMotion) return;

    // 3D 도서 틸트 + 빛 반사
    if (finePointer) {
      $$(".book-card").forEach((card) => {
        const cover = $(".book-cover", card);
        card.addEventListener("pointermove", (e) => {
          const c = $(".book-cover", card) || cover;
          const r = c.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
          c.style.setProperty("--ry", `${(px - .5) * 16}deg`);
          c.style.setProperty("--rx", `${(.5 - py) * 12}deg`);
          c.style.setProperty("--gx", `${px * 100}%`);
          c.style.setProperty("--gy", `${py * 100}%`);
        });
        card.addEventListener("pointerleave", () => {
          const c = $(".book-cover", card) || cover;
          ["--ry", "--rx"].forEach((p) => c.style.setProperty(p, "0deg"));
        });
      });

      // 히어로 패럴랙스
      const heroBox = $("#hero"), art = $("#heroArt");
      heroBox.addEventListener("pointermove", (e) => {
        const r = heroBox.getBoundingClientRect();
        art.style.setProperty("--mx", (((e.clientX - r.left) / r.width) - .5) * 2);
        art.style.setProperty("--my", (((e.clientY - r.top) / r.height) - .5) * 2);
      });
      heroBox.addEventListener("pointerleave", () => { art.style.setProperty("--mx", 0); art.style.setProperty("--my", 0); });

      // 커서
      const cur = $("#cursor");
      let tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
      const loop = () => {
        cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
        cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.1 ? requestAnimationFrame(loop) : null;
      };
      document.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        tx = e.clientX; ty = e.clientY; cur.classList.add("is-on");
        cur.classList.toggle("is-hover", !!e.target.closest("a, button, .photo-item, .book-card, input"));
        if (!raf) raf = requestAnimationFrame(loop);
      });
      document.addEventListener("pointerleave", () => cur.classList.remove("is-on"));
    }
  }

  // "/" 키로 검색창 포커스
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); $("#searchInput").focus(); }
  });

  /* =========================================================
   * 초기화
   * ========================================================= */
  function init() {
    renderNav();
    renderHome();
    renderHomeApps();
    renderApps();
    initQrDialog();
    renderAbout();
    renderTheme();
    renderPrograms();
    renderResults();
    renderGallery();
    renderMembers();
    renderFooter();
    initSearch();
    // 페이지 머리 배경 워드(영문 장식)
    const words = { apps: "Apps", about: "About", theme: "Theme", programs: "Programs", results: "Results", gallery: "Gallery", members: "Members" };
    Object.entries(words).forEach(([v, w]) => { const h = $(`#view-${v} .page-head`); if (h) h.setAttribute("data-num", w); });
    initInteractions();
    window.addEventListener("hashchange", route);
    route();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
