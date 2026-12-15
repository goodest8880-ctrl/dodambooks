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
    (D.lnb || []).forEach((l) => lnb.appendChild(el("li", null, el("a", { href: l.href, class: l.accent ? "is-accent" : null }, l.label))));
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
        class: "tab", href: `#${n.id}`, role: "tab", "data-view": n.id,
        "aria-controls": `view-${n.id}`, "aria-selected": "false"
      }, n.label)));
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
    renderAbout();
    renderTheme();
    renderPrograms();
    renderResults();
    renderGallery();
    renderMembers();
    renderFooter();
    initSearch();
    // 페이지 머리 배경 워드(영문 장식)
    const words = { about: "About", theme: "Theme", programs: "Programs", results: "Results", gallery: "Gallery", members: "Members" };
    Object.entries(words).forEach(([v, w]) => { const h = $(`#view-${v} .page-head`); if (h) h.setAttribute("data-num", w); });
    initInteractions();
    window.addEventListener("hashchange", route);
    route();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
