/* =========================================================
 * 도담북스 홈페이지 데이터 파일
 * - 원천: 2026년 학생 맞춤형 자기주도 독서교육 연구회 결과 보고서
 *         + 회원 명단 + 로고
 * - 보고서 원문은 요약·축약 없이 그대로 수록함
 * - 이미지 경로는 모두 ./images/파일명 상대경로
 * ========================================================= */
const SITE_DATA = {

  /* ---------- 표지 / 사이트 메타 ---------- */
  meta: {
    siteName: "도담북스",
    siteNameEn: "Dodam Books",
    subtitle: "학생 맞춤형 자기주도 독서교육 연구회",
    reportTitle: "2026년 학생 맞춤형 자기주도 독서교육 연구회 결과 보고서",
    topicLabel: "활동 주제",
    topic: "AI를 활용한 장애 학생 맞춤형 독서교육 ‘도담북스’",
    year: 2026,
    logo: { full: "./images/logo.png", mark: "./images/logo-mark.png", alt: "도담북스 로고" },
    ci: [
      { src: "./images/ci-k-edu.jpg", alt: "우리가 만드는 대한민국 교육, K-교육특별시" },
      { src: "./images/ci-office.jpg", alt: "전남광주통합특별시교육청" }
    ]
  },

  /* ---------- 탭 내비게이션 ---------- */
  nav: [
    { id: "home",     label: "홈" },
    { id: "apps",     label: "연구회 웹앱", badge: "NEW" },
    { id: "about",    label: "연구회 소개" },
    { id: "theme",    label: "활동 주제" },
    { id: "programs", label: "프로그램" },
    { id: "results",  label: "연구 결과" },
    { id: "gallery",  label: "갤러리" },
    { id: "members",  label: "회원" }
  ],

  /* ---------- 서점형 카테고리 바 (헤더 아래) ---------- */
  lnb: [
    { label: "연구회 웹앱",     href: "#apps",               pill: true },
    { label: "대표 수업",       href: "#home/lesson",        accent: true },
    { label: "프로그램 서가",   href: "#programs/list" },
    { label: "수업 사례 나눔",  href: "#programs/sharing" },
    { label: "역량 강화 연수",  href: "#programs/training" },
    { label: "추진 경과",       href: "#theme/timeline" },
    { label: "현장 탐방",       href: "#theme/trips" },
    { label: "함께 읽은 책",    href: "#theme/bookshelf" },
    { label: "연구 성과",       href: "#results/achievements" },
    { label: "활동 갤러리",     href: "#gallery" }
  ],

  /* ---------- 홈 강조 섹션 설정 ---------- */
  home: {
    featuredLesson: "picturebook",        // programs[].id → 강조 1: 그림책 5차시 수업
    galleryPreviewCount: 8,               // 강조 2: 학생 작품 갤러리 미리보기 장수
    /* 히어로: 제목 줄바꿈(원문 meta.topic을 줄 단위로 나눈 것) / 강조 단어 / 떠 있는 책 이미지 */
    heroLines: ["AI를 활용한", "장애 학생 맞춤형", "독서교육 ‘도담북스’"],
    heroHighlight: "‘도담북스’",
    heroBooks: ["./images/character-03.jpg", "./images/analects-03.jpg", "./images/picturebook-02.jpg"],
    /* 강조 1 카드뉴스 슬라이드 설정 */
    cardNews: {
      interval: 5000,                                 // 자동 넘김 간격(ms)
      coverPhoto: "./images/cardnews-cover.jpg",      // 표지 카드 배경 (학생 그림책 사진, 가로 회전본)
      outcomePhoto: "./images/picturebook-02.jpg"     // 결과물 카드 사진
    }
  },

  /* =========================================================
   * 연구회가 개발한 웹앱 (외부 링크)
   * ========================================================= */
  webApps: {
    title: "연구회가 개발한 웹앱",
    kicker: "Web Apps · 연구회 개발",
    lead: "도담북스 연구회 선생님들이 수업에서 바로 쓰려고 직접 만든 웹앱입니다. 설치나 로그인 없이 태블릿, 휴대폰, 컴퓨터에서 무료로 열려요.",
    promise: [
      { title: "로그인 없이 바로", text: "회원가입도 설치도 필요 없어요" },
      { title: "누구나 무료",      text: "학교와 가정 어디서나 써요" },
      { title: "모든 기기에서",    text: "태블릿 · 휴대폰 · 컴퓨터" },
      { title: "기록은 내 기기에", text: "학생 정보가 밖으로 나가지 않아요" }
    ],
    items: [
      {
        id: "pilsa",
        no: "01",
        name: "도담북스 필사노트",
        category: "한글 따라 쓰기",
        tagline: "좋은 문장을 손가락이나 펜으로 또박또박 따라 써요",
        desc: "수준에 맞는 문장을 소리로 읽어 주고, 다 쓰면 칭찬 스티커를 줘요. 같은 문장을 A4 학습지로 인쇄해 연필로도 써요.",
        url: "https://goodest8880-ctrl.github.io/ttobak-pilsa/#/intro",
        target: "특수학교 · 특수학급 학생",
        shotDesktop: "./images/app-pilsa-desktop.jpg",
        shotMobile: "./images/app-pilsa-mobile.jpg",
        qr: "./images/qr-pilsa.svg",
        features: [
          { title: "수준별 문장 100개",       text: "낱말부터 시까지 네 단계로 나눈 문장. 우리 반 문장도 넣을 수 있어요." },
          { title: "손가락과 펜으로 따라 쓰기", text: "연한 글씨 위에 따라 쓰거나 빈칸에 보고 써요. 손바닥이 닿아도 괜찮아요." },
          { title: "소리로 읽어 주기",        text: "문장을 소리로 들려줘서 글을 다 읽지 못해도 혼자 시작해요." },
          { title: "칭찬과 스티커",           text: "한 문장을 다 쓰면 이름을 불러 칭찬하고 스티커를 줘요." },
          { title: "A4 학습지 인쇄",          text: "고른 문장으로 따라 쓰기 학습지를 만들고 PDF로도 저장해요." },
          { title: "학습 기록",               text: "학생이 쓴 글씨가 날짜별로 남고, 표로 저장하거나 인쇄해요." }
        ],
        levels: [
          { name: "새싹", label: "낱말",       example: "우유, 나무, 바다" },
          { name: "꽃",   label: "짧은 문장",  example: "안녕하세요." },
          { name: "나무", label: "좋은 문장",  example: "천천히 해도 괜찮아요." },
          { name: "열매", label: "긴 글 · 시", example: "가는 말이 고와야 오는 말이 곱다." }
        ],
        steps: [
          { who: "선생님", text: "학교와 학생을 정해요. 학생마다 별명, 그림, 수준을 골라 둬요." },
          { who: "학생",   text: "이름 카드를 누르고 문장을 들은 뒤 연한 글씨를 따라 써요." },
          { who: "함께",   text: "날짜별 기록을 보고, 같은 문장을 A4 학습지로 다시 써요." }
        ],
        tip: "태블릿 홈 화면에 추가하면 앱처럼 화면 가득 열려요.",
        demo: { type: "trace", sentence: "나는 소중해요." }
      },
      {
        id: "quiz",
        no: "02",
        name: "맞춤법 쑥쑥 퀴즈",
        category: "맞춤법 퀴즈",
        tagline: "헷갈리는 맞춤법, 이유를 알면 쑥쑥 자라요",
        desc: "빈칸에 들어갈 바른 말을 고르면, 왜 그런지와 오래 기억하는 팁을 바로 알려 줘요. 점수와 오답 노트는 별명으로 이 기기에 저장돼요.",
        url: "https://goodest8880-ctrl.github.io/spelling-quiz/",
        target: "초등 저학년 ~ 중학생",
        shotDesktop: "./images/app-quiz-desktop.jpg",
        shotMobile: "./images/app-quiz-mobile.jpg",
        qr: "./images/qr-quiz.svg",
        features: [
          { title: "수준별 90문항",     text: "초등 저학년, 초등 고학년, 중학생 단계마다 30문항씩 들어 있어요." },
          { title: "이유와 기억 팁",    text: "답을 고르면 왜 그런지와 오래 기억하는 팁을 바로 보여 줘요." },
          { title: "점수와 오답 노트",  text: "별명으로 점수와 틀린 문제를 저장해 다시 풀어 봐요." },
          { title: "문제 수 고르기",    text: "10문제, 20문제, 30문제 중에서 수업 시간에 맞게 골라요." }
        ],
        levels: [
          { name: "새싹", label: "초등 저학년", example: "받침, 겹받침, 소리와 다른 글자" },
          { name: "줄기", label: "초등 고학년", example: "되/돼, 안/않, 사이시옷, 띄어쓰기" },
          { name: "나무", label: "중학생",      example: "로서/로써, 한자어, 기본형 찾기" }
        ],
        steps: [
          { who: "1", text: "별명을 써요. 점수와 오답 노트가 이 기기에 저장돼요." },
          { who: "2", text: "문제 수를 골라요. 10문제, 20문제, 30문제가 있어요." },
          { who: "3", text: "수준을 골라 시작해요. 틀려도 이유와 팁을 바로 알려 줘요." }
        ],
        tip: "수업 시작 전 5분, 10문제로 가볍게 몸풀기를 해 보세요.",
        demo: {
          type: "quiz",
          questions: [
            { level: "새싹 단계 · 받침",   before: "넘어져서 ", after: "에서 피가 났어요.",       options: ["무릅", "무릎", "무릂"], answer: 1, tip: "무릎에 피가 나면 아프니까 받침은 ㅍ!" },
            { level: "줄기 단계 · 되/돼",  before: "숙제를 다 하면 놀아도 ", after: ".",           options: ["돼요", "되요"],         answer: 0, tip: "‘되어요’를 줄이면 ‘돼요’. 자리에 ‘되어’를 넣어 말이 되면 ‘돼’를 써요." },
            { level: "나무 단계 · 로서/로써", before: "나는 학생", after: " 최선을 다했어요.",       options: ["으로써", "으로서"],     answer: 1, tip: "자격이나 신분을 말할 때는 ‘로서’, 도구나 수단을 말할 때는 ‘로써’예요." }
          ]
        }
      }
    ]
  },

  /* =========================================================
   * Ⅰ. 연구회 소개
   * ========================================================= */
  about: {
    chapter: "Ⅰ",
    title: "연구회 소개",
    sections: [
      {
        no: "1",
        title: "연구회 명칭",
        value: "‘도담북스’",
        items: [
          "도담도담 자라나며 직접 만드는 전자책(Books) 세상을 뜻함"
        ]
      },
      {
        no: "2",
        title: "인원 및 구성원 특색, 구성 방법",
        paragraphs: [
          "본 연구회는 특수학교와 특수학급에 근무하는 중등 특수교사들이 자발적으로 참여하여 구성하였다. 구성원들은 교육 현장에서 에듀테크를 다양한 방법으로 활용해 왔으며, 특수교육 대상 학생을 위한 독서교육에 관심을 두고 있다. 이번 연구회 활동을 독서교육을 체계적으로 고민하고, 독서교육에 AI를 접목하는 전문성을 키워 나가는 계기로 삼고자 한다."
        ]
      }
    ],
    /* [단톡 기록] 로고 이야기 (2026.11.27) */
    logoStory: {
      title: "로고 이야기",
      image: "./images/logo.png",
      draft: "./images/logo-draft.jpg",
      draftCaption: "첫 AI 시안",
      finalCaption: "최종 로고",
      motto: "도담도담, 책과 함께 자라다",
      paragraphs: [
        "‘도담’을 아이가 탈 없이 잘 자라는 모양을 뜻하는 ‘도담도담’으로 풀어, 펼친 책과 그 위로 돋아나는 새싹을 엮었습니다.",
        "반복되는 리듬과 조금씩 커지는 형태로 ‘도담도담’ 자라는 모습을 담고, 색과 글씨체는 차분하게 정리했습니다.",
        "학생들이 만든 책에 ‘도담북스’ 이름만 쓰기 허전하다는 이야기에서 출발해, 회원들이 생성형 AI로 여러 시안을 만들고 함께 고른 뒤 선과 글자를 더 굵고 선명하게 다듬었습니다."
      ],
      keywords: ["도담도담", "책", "새싹", "AI로 함께 만든 로고"]
    }
  },

  /* =========================================================
   * Ⅱ-1. 활동 주제 특징
   * ========================================================= */
  theme: {
    chapter: "Ⅱ",
    title: "활동 주제 세부내용",
    sectionNo: "1",
    sectionTitle: "활동 주제 특징",
    background: {
      no: "가",
      title: "추진 배경 및 목적",
      items: [
        "AI를 활용하여 장애 학생의 독서교육 격차를 해소하고 독서 접근성을 높이고자 함",
        "장애 학생 수준에 맞는 독서 프로그램을 운영하고, 나만의 책을 직접 기획·제작하는 활동으로 소비자에서 창작자로의 전환과 자기 주도성을 기르고자 함"
      ]
    },
    features: {
      no: "나",
      title: "활동 주제의 특징",
      items: [
        "AI와 에듀테크 도구를 활용해 장애 학생의 독서 접근성을 높이고, 학생 수준에 맞는 독서 프로그램을 운영함",
        "책을 읽는 데 그치지 않고 필사노트, 발표 자료, 그림책을 직접 만들며 독서의 소비자에서 창작자로 전환하도록 구성함",
        "기기·앱 기본 기능 익히기 → 캐릭터 만들기 → 필사노트 → 진로 탐색 발표 자료 → 나만의 그림책으로 이어지는 단계형 활동으로 운영함",
        "독서 활동을 자기이해 및 진로직업 교육과 연계하여 2022 개정 교육과정과의 연계성을 확보함"
      ],
      /* 위 3번째 항목의 단계형 흐름(시각화용, 원문 표현 그대로) */
      flow: [
        "기기·앱 기본 기능 익히기",
        "캐릭터 만들기",
        "필사노트",
        "진로 탐색 발표 자료",
        "나만의 그림책"
      ]
    }
  },

  /* =========================================================
   * Ⅱ-2-가. 추진 경과 (원문 표: 좌우 2열 → 시간순 8행)
   * ========================================================= */
  timeline: {
    sectionNo: "2",
    sectionTitle: "세부 추진 내용",
    no: "가",
    title: "추진 경과",
    columns: ["시기", "추진 내용"],
    rows: [
      { period: "4월",    content: "연구회 조직 및 환경 구축" },
      { period: "5월",    content: "‘도담북스’ 교육과정 설계" },
      { period: "5~9월",  content: "AI 활용 및 독서교육 역량 강화 연수·워크숍" },
      { period: "6~10월", content: "쉬운 독서교육 자료 개발, 학생 주도형 ‘도담북스’ 창작 프로젝트 운영" },
      { period: "8월",    content: "중간 점검 및 보완" },
      { period: "10월",   content: "‘도담북스’ 작품 최종 점검" },
      { period: "11월",   content: "성과물 정리 및 일반화" },
      { period: "12월",   content: "결과보고서 작성 및 성과 공유" }
    ],
    /* [단톡 기록] 실제 모임·탐방 일정 */
    log: {
      title: "활동 일지",
      lead: "연구회가 실제로 모이고, 찾아가고, 만든 날들의 기록",
      rows: [
        { date: "3.26",     tag: "시작", title: "연구회 선정",                content: "‘도담북스’ 독서교육 연구회로 선정되어 운영계획을 함께 나눔" },
        { date: "4.10",     tag: "협의", title: "첫 협의회",                  content: "특수교육지원센터 정보화교육실에서 첫 모임을 열고 한 해 활동을 설계" },
        { date: "5.29",     tag: "협의", title: "추천 도서 나눔 · 그림책카페", content: "각자 고른 책을 가져와 나누고, 광주의 그림책카페 ‘2100년 전’을 방문" },
        { date: "6.24",     tag: "협의", title: "그림책카페 협의회",          content: "그림책카페 ‘2100년 전’에서 협의회. 다음 날 수준별(상·중) 필사노트 자료를 공유" },
        { date: "9.29",     tag: "협의", title: "2학기 협의회",               content: "특수교육지원센터에서 2학기 협의회를 열고 학교별 활동을 나눔" },
        { date: "11.13~14", tag: "워크숍", title: "1박 2일 전주 워크숍",      content: "연화정도서관, 팔복예술공장 이팝나무 그림책도서관, 독립서점을 둘러보고 그동안의 활동과 AI 수업안을 나눔", photos: ["./images/training-06.jpg", "./images/training-01.jpg"] },
        { date: "11.27",    tag: "제작", title: "도담북스 로고 완성",         content: "생성형 AI로 시안을 만들고 함께 골라 연구회 로고를 완성" },
        { date: "11.30",    tag: "연수", title: "그림책 수업 연수",           content: "특수학교 선생님을 강사로 모시고 인터랙티브 그림책 수업 사례를 들음", photos: ["./images/training-05.jpg", "./images/training-02.jpg"] },
        { date: "12.7",     tag: "마무리", title: "결과보고서 제출",          content: "한 해의 활동과 성과를 결과보고서로 정리" },
        { date: "12.9",     tag: "제작", title: "학생 그림책 인쇄본 완성",    content: "학생들이 만든 그림책과 컬러링북을 인쇄용 파일로 편집" }
      ]
    }
  },

  /* =========================================================
   * Ⅱ-2-나·다. 수업 사례 나눔 / 역량 강화 연수
   * ========================================================= */
  activities: [
    {
      id: "sharing",
      no: "나",
      title: "수업 사례 나눔 및 수업 자료 탐색",
      items: [
        "정기적인 협의회를 통해 학교별·학교급별로 다양한 장애 학생을 대상으로 한 수업 사례를 공유하고, 활용 가능한 수업 자료를 탐색함",
        "도서관·책방·그림책 카페를 찾아가 독서교육에 활용할 그림책과 자료를 살펴봄"
      ],
      photoGroups: ["sharing", "visit"]          // gallery[].group 참조
    },
    {
      id: "training",
      no: "다",
      title: "독서교육 역량 강화 연수",
      items: [
        "AI 활용과 독서교육 역량을 기르는 연수·워크숍 실시"
      ],
      photoGroups: ["training"]
    }
  ],

  /* =========================================================
   * [단톡 기록] 현장 탐방
   * ========================================================= */
  fieldTrips: {
    title: "현장 탐방",
    lead: "좋은 책과 공간을 찾아 함께 길을 나섰습니다",
    items: [
      {
        id: "jeonju",
        date: "2026.11.13~14",
        region: "전주",
        title: "1박 2일 전주 워크숍",
        photo: "./images/visit-03.jpg",
        more: ["./images/training-06.jpg", "./images/training-01.jpg"],
        content: "도서관과 독립서점이 많은 전주에서 1박 2일 워크숍을 열었습니다. 한옥 도서관을 둘러보고, 저녁에는 숙소에서 한 해 동안의 수업 사례와 AI 수업안을 나눴습니다.",
        places: ["연화정도서관", "팔복예술공장 이팝나무 그림책도서관", "독립서점 투어"]
      },
      {
        id: "cafe",
        date: "2026.5.29 · 6.24",
        region: "광주",
        title: "그림책카페 ‘2100년 전’",
        photo: "./images/visit-05.jpg",
        more: ["./images/sharing-01.jpg"],
        content: "그림책이 가득한 카페에서 협의회를 열었습니다. 수업에 쓸 그림책을 직접 넘겨 보며 학생들에게 맞는 책을 함께 골랐습니다.",
        places: ["그림책 살펴보기", "협의회"]
      }
    ]
  },

  /* =========================================================
   * [단톡 기록] 함께 읽은 책 · 추천 자료 (링크 없이 이름만)
   * ========================================================= */
  bookshelf: {
    title: "함께 읽은 책 · 추천 자료",
    lead: "회원들이 서로 권하고 수업에 활용한 책과 도구",
    books: [
      { title: "내가 나라서 정말 좋아 (필사 에디션)", author: "김지훤", note: "회원 추천 도서" },
      { title: "여덟 단어",                          author: "박웅현", note: "회원 추천 도서" }
    ],
    resources: [
      { name: "독서교육종합지원시스템",  desc: "학생 독서 활동 기록과 도서 검색" },
      { name: "교실속그림책",            desc: "학생들이 창작한 그림책을 PDF로 살펴볼 수 있는 교사 홈페이지" },
      { name: "어린이도서연구회",        desc: "주제·연령별 추천 그림책 찾기" },
      { name: "따라 쓰기(필사) 웹 도구", desc: "원하는 문장으로 글씨 따라 쓰기 활동지 만들기" },
      { name: "두루책방",                desc: "단계별 난이도의 무료 전자책과 TTS 낭독 기능. 글을 막 읽기 시작한 학생에게 유용" },
      { name: "미리캔버스",              desc: "필사노트·그림책 디자인 제작" }
    ]
  },

  /* =========================================================
   * Ⅱ-2-라. 각 학교별 독서교육 프로그램 운영
   * ========================================================= */
  programsIntro: {
    no: "라",
    title: "각 학교별 독서교육 프로그램 운영",
    items: [
      "구성원이 소속 학교에서 학생 특성에 맞추어 다음과 같이 프로그램을 운영함"
    ],
    columns: ["활동", "주요 활동 내용", "활용 도구", "산출물"]
  },

  /* 필터용 단계 (Ⅱ-2-마 '프로그램 개요'의 단계별 흐름 원문 기준) */
  programStages: [
    { id: "all",     label: "전체" },
    { id: "device",  label: "기기 익히기" },
    { id: "express", label: "표현하기" },
    { id: "read",    label: "읽고 쓰기" },
    { id: "career",  label: "진로 탐색" },
    { id: "create",  label: "창작하기" }
  ],

  programs: [
    {
      id: "basics",
      order: 1,
      stage: "device",
      title: "사용 앱 기본 기능 익히기",
      summary: "태블릿과 노트북으로 활동에 사용할 앱의 기본 기능을 익힘",
      tools: ["태블릿", "노트북"],
      output: "-",
      cover: "./images/basics-01.jpg",
      photoGroup: "basics"
    },
    {
      id: "character",
      order: 2,
      stage: "express",
      title: "인공지능을 활용한 내 캐릭터 만들기",
      summary: "인공지능을 활용해 자신을 나타내는 나만의 캐릭터를 만듦",
      tools: ["생성형 AI"],
      output: "나만의 캐릭터",
      cover: "./images/character-03.jpg",
      photoGroup: "character"
    },
    {
      id: "transcription",
      order: 3,
      stage: "read",
      title: "나만의 필사노트 만들기",
      summary: "좋아하는 캐릭터를 주인공으로 제미나이 스토리북에서 맞춤형 이야기를 만들고, 캔바로 편집해 필사노트를 제작한 뒤 자투리 시간에 필사함",
      tools: ["제미나이 스토리북", "캔바(Canva)"],
      output: "나만의 필사노트",
      cover: "./images/transcription-01.jpg",
      photoGroup: "transcription",
      detail: {
        no: "1)",
        title: "AI를 활용하여 나만의 필사노트 만들기",
        blocks: [
          {
            label: "제작 과정",
            items: [
              "학생들의 개별적인 선호도를 반영하여 필사노트의 주인공 선정",
              "제미나이 스토리북을 활용하여 학생 맞춤형 이야기 구성",
              "내용 프롬프트를 자발적으로 명령하기 어려운 학생은 좋아하는 캐릭터와 다양한 감정 표현을 중심으로 구성",
              "완성된 이야기를 캔바(Canva)로 편집하여 나만의 필사노트 제작"
            ]
          },
          {
            label: "활용한 AI 및 도구",
            items: [
              "제미나이 스토리북(Gemini Storybook): 학생의 선호도를 반영한 맞춤형 이야기 생성",
              "캔바(Canva): 이야기와 이미지를 편집하여 필사노트 제작"
            ]
          },
          {
            label: "활용 방법",
            items: [
              "창의적 체험활동, 아침 조회, 점심시간 등 자투리 시간을 활용하여 필사 활동 진행",
              "학생이 직접 만든 책의 내용을 따라 쓰며 꾸준히 필사하기"
            ]
          },
          {
            label: "교육적 의의 및 기대 효과",
            items: [
              "장애 특성과 학생별 선호도를 반영한 개별 맞춤형 필사책 제작",
              "좋아하는 캐릭터와 이야기를 활용하여 필사에 대한 흥미와 자발적인 참여 유도",
              "자신만의 책을 완성하는 과정에서 성취감과 자기표현의 기회 제공",
              "학생들이 평소 좋아하는 요소를 책에 담아 높은 관심과 만족도"
            ]
          },
          {
            label: "핵심 성과",
            items: [
              "학생 개개인의 흥미와 선호도를 반영한 세상에 하나뿐인 나만의 필사책을 제작하여, 필사 활동을 보다 즐겁고 의미 있는 경험으로 확장함"
            ]
          }
        ]
      }
    },
    {
      id: "analects",
      order: 4,
      stage: "read",
      title: "논어 필사노트",
      summary: "논어의 좋은 말을 쉬운 말로 풀어 쓴 필사노트로 읽고, 따라 쓰고, 그림으로 표현함",
      tools: ["AI(쉬운 문장으로 풀어 쓰기)"],
      output: "논어 필사노트",
      cover: "./images/analects-03.jpg",
      coverPosition: "8% 50%",
      photoGroup: "analects",
      detail: {
        no: "2)",
        title: "논어 필사노트로 고전 문장 읽고 쓰기",
        blocks: [
          {
            label: "활동 내용",
            items: [
              "논어의 좋은 말 스무 구절을 학생 눈높이에 맞게 쉬운 말로 풀어 쓴 ‘논어 필사노트’로 활동함",
              "문장을 소리 내어 읽고, 연한 글자를 따라 쓴 뒤 혼자 써 보고, 문장의 뜻을 그림으로 표현하는 순서로 진행함",
              "배움, 사람 사이, 마음가짐, 삶의 태도 네 주제로 구성하여 친구를 배려하고 잘못을 고치며 꾸준히 배우는 태도를 생각해 보도록 함",
              "고전 문장을 읽고 쓰고 그림으로 표현하는 과정에서 읽기·쓰기에 대한 자신감을 기르도록 함"
            ]
          },
          {
            label: "활용 방안",
            items: [
              "학급 또는 교과 시간에 하루 한 문장씩 아침 활동이나 마무리 활동으로 운영함",
              "쓴 문장과 그림을 학급에 전시하거나 학생 스스로 고른 문장을 쓰는 마지막 쪽으로 이어 가며, 사회정서교육 시간의 마음 나누기와 도서관 독서 활동으로 확장함"
            ]
          },
          {
            label: "AI 활용 방안",
            items: [
              "AI를 활용하여 논어 원문을 학생 수준의 쉬운 문장으로 풀어 쓰고, 한 줄 글자 수에 맞춰 따라 쓰기 칸 크기를 조절한 인쇄용 자료를 제작함",
              "학생의 쓰기 수준에 따라 문장 수와 칸 크기, 그림 칸 크기를 바로 수정하여 개별 맞춤 자료를 만들 수 있음",
              "앞으로는 다른 고전이나 그림책 문장으로도 같은 방식의 필사 자료를 만들어 활용할 수 있음"
            ]
          }
        ]
      }
    },
    {
      id: "career",
      order: 5,
      stage: "career",
      title: "그림책으로 찾는 나의 직업",
      summary: "그림책을 읽고 자기이해 활동을 통해 자신이 원하는 직업을 찾고, 그 직업에 관한 발표 자료(PPT)를 만듦",
      tools: ["그림책", "미리캔버스"],
      output: "직업 소개 PPT",
      cover: null,                      // 보고서에 해당 사진 없음 → 표지형 타이포 카드로 렌더링
      photoGroup: null
    },
    {
      id: "picturebook",
      order: 6,
      stage: "create",
      title: "자신만의 그림책 만들기",
      summary: "자신의 이야기를 담은 그림책을 직접 만듦",
      tools: ["챗GPT", "제미나이", "미리캔버스"],
      output: "나만의 그림책",
      cover: "./images/picturebook-03.jpg",
      photoGroup: "picturebook",
      detail: {
        no: "3)",
        title: "그림책 읽기와 자기 이해를 통한 나만의 그림책 만들기",
        blocks: [
          {
            label: "수업 개요",
            items: [
              "수업 기간: 2026. 5. 1. ~ 2026. 11. 30.",
              "수업 대상: 특수학교 고등학교 과정 3학년(13명)",
              "수업 주제: (진로와 직업, 미술) 자아 성찰과 직업 탐색을 통한 진로 그림책 제작 프로젝트",
              "연계 성취기준: [12진로01-01], [12진로01-02], [12진로01-03], [12진로01-05], [12진로02-03], [12미술01-02], [12미술02-01]"
            ],
            facts: {
              period: "2026. 5. 1. ~ 2026. 11. 30.",
              target: "특수학교 고등학교 과정 3학년",
              studentCount: 13,
              subjects: ["진로와 직업", "미술"],
              standards: ["12진로01-01", "12진로01-02", "12진로01-03", "12진로01-05", "12진로02-03", "12미술01-02", "12미술02-01"]
            }
          },
          {
            label: "학습 목표",
            items: [
              "다양한 그림책을 접하고 소리 내어 읽는 경험을 통해 책 읽기에 흥미와 자신감을 가지며, 그림책을 활용하여 자신의 생각과 감정을 표현함",
              "자신의 감정, 좋아하는 것과 잘하는 것을 탐색하여 자신을 긍정적으로 이해함",
              "자신이 갖고 싶은 직업에 대해 알아보고 직업에 대해 발표함",
              "자기 이해 과정을 통해 그림책으로 표현하고 싶은 주제를 찾고, 글과 그림을 활용한 나만의 그림책을 완성함"
            ]
          },
          {
            label: "수업 설계",
            items: [
              "교과 분석: 진로와 직업 교과의 자기 이해 영역과 미술 교과의 표현 영역 성취기준을 연계하여 읽기·생각하기·표현하기가 통합된 활동 중심 수업으로 설계함",
              "도서 선정: 글 중심 활동이 어려운 학생도 참여할 수 있도록 그림책을 선정하고, 문장 필사(『나무는 좋다』), 마음 들여다보기(『찰칵 마음이 보여요』), 자기 이해(『나는 나의 주인』)로 도서별 역할을 나눔",
              "수업 흐름: 그림책 읽기와 필사 → 감정 알기 → 나 알아가기 → 마인드맵으로 주제 정하기 → 나만의 그림책 만들기",
              "교사 연찬: ‘읽고 쓰고 만드는 그림책 수업’ 수강, 이현아 선생님의 무드미터(『감정을 안아 주는 말』)를 참고하여 감정 수업 방법을 살펴보고, 그림책 읽기와 연계하여 학생들이 자신의 감정을 알아보는 활동으로 구상함"
            ]
          }
        ],
        /* 수업 설계 '도서 선정'에 등장한 도서 (도서 카드 렌더링용) */
        books: [
          { title: "나무는 좋다",          role: "문장 필사" },
          { title: "찰칵 마음이 보여요",   role: "마음 들여다보기" },
          { title: "나는 나의 주인",       role: "자기 이해" },
          { title: "감정을 안아 주는 말",  role: "교사 연찬(무드미터 참고)" }
        ],
        /* 차시별 수업 표 */
        lessonColumns: ["차시", "주요 활동", "활동 내용", "교수·학습 방법 / 활용 자료"],
        lessons: [
          {
            session: 1,
            tag: "나무는 좋다",
            activity: "좋은 문장 필사하기",
            contents: [
              "그림책 『나무는 좋다』를 함께 읽고, 책의 일부분을 발췌하여 좋은 문장을 찾아 필사함",
              "문장을 천천히 옮겨 쓰며 책의 내용을 되새기고, 독서 수업의 첫 활동으로 그림책과 문장에 친숙해지도록 함"
            ],
            method: "그림책 읽기, 필사",
            materials: "『나무는 좋다』"
          },
          {
            session: 2,
            tag: "마음 들여다보기",
            activity: "내 감정 알기",
            contents: [
              "무드미터를 보며 다양한 감정을 알아보고 자신의 감정을 찾아봄",
              "『찰칵 마음이 보여요』와 연계하여 자신의 마음을 들여다보는 연습을 함"
            ],
            method: "감정 표현 활동",
            materials: "무드미터, 『찰칵 마음이 보여요』"
          },
          {
            session: 3,
            tag: "나는 나의 주인",
            activity: "나에 대해 알아가기",
            contents: [
              "그림책 『나는 나의 주인』을 함께 읽고 문장을 통해 나에 대해 알아감",
              "좋아하는 것과 싫어하는 것 알기, 잘하는 것과 좋아하는 것 알기 활동으로 자신의 흥미와 강점을 탐색함",
              "탐색한 내용을 바탕으로 나의 꿈을 표현함"
            ],
            method: "그림책 읽기, 자기 탐색 활동",
            materials: "『나는 나의 주인』"
          },
          {
            session: 4,
            tag: "생각 모으기",
            activity: "나만의 책 주제 정하기",
            contents: [
              "앞선 활동에서 알게 된 나의 감정, 좋아하는 것, 잘하는 것, 꿈을 마인드맵으로 정리함",
              "마인드맵을 바탕으로 학생마다 자신만의 책 주제를 정함"
            ],
            method: "마인드맵 활동",
            materials: "마인드맵"
          },
          {
            session: 5,
            tag: "표현하기",
            activity: "나만의 그림책 만들기",
            contents: [
              "정한 주제에 따라 자료를 찾고 장면을 구성함",
              "글과 그림으로 표현하여 나만의 그림책을 완성하고 공유함"
            ],
            method: "프로젝트 학습, 표현 활동",
            materials: "챗GPT, 제미나이, 미리캔버스, 인터넷, 채색도구"
          }
        ],
        /* 활동 결과물 */
        outcomes: {
          label: "활동 결과물",
          items: [
            "문장 필사 활동지, 자기 이해 활동지(좋아하는 것과 싫어하는 것, 잘하는 것과 좋아하는 것, 나의 꿈), 마인드맵, 나만의 그림책",
            "학생 그림책: 『다희네 빵집』, 『세상에 하나뿐인 나』, 『초원이의 컬러링북』, 『좋아하고 싫어하는 것』(작업 중) 등"
          ],
          studentBooks: [
            { title: "다희네 빵집",            status: "완성" },
            { title: "세상에 하나뿐인 나",     status: "완성" },
            { title: "초원이의 컬러링북",      status: "완성" },
            { title: "좋아하고 싫어하는 것",   status: "작업 중" }
          ],
          note: "등"
        }
      }
    }
  ],

  /* =========================================================
   * Ⅱ-2-마. 현장 활용 독서 체험 프로그램·일반화 자료 구성(안)
   * ========================================================= */
  generalization: {
    no: "마",
    title: "현장 활용 독서 체험 프로그램·일반화 자료 구성(안)",
    items: [
      "위 활동을 단계별 프로그램으로 묶어 특수교육 현장에서 바로 적용할 수 있도록 다음과 같이 구성함"
    ],
    columns: ["구성(안)", "수록 내용"],
    rows: [
      { part: "프로그램 개요",       content: "기기 익히기 → 표현하기 → 읽고 쓰기 → 진로 탐색 → 창작하기의 단계별 흐름" },
      { part: "활동별 지도 절차",    content: "필사노트, 논어 필사노트, 그림책 만들기 등 활동별 지도 절차" },
      { part: "활용 도구 사용 방법", content: "제미나이 스토리북, 캔바, 미리캔버스, 챗GPT 등 도구 사용 방법" },
      { part: "학생 산출물 예시",    content: "나만의 캐릭터, 필사노트, 직업 소개 PPT, 나만의 그림책 등 학생 작품" }
    ]
  },

  /* =========================================================
   * Ⅱ-2-바. 구성원 역할 분담, 추진 시 어려운 점과 극복 방법
   * ========================================================= */
  operation: {
    no: "바",
    title: "구성원 역할 분담, 추진 시 어려운 점과 극복 방법",
    items: [
      { label: "역할 분담",   text: "구성원이 각자 소속 학교에서 프로그램을 설계·운영하고, 정기 협의회에서 수업 사례와 자료를 공유함" },
      { label: "어려운 점",   text: "내용 프롬프트를 스스로 입력하기 어렵거나 글 중심 활동이 어려운 학생이 있어 학생별 지원 방법이 필요하였음" },
      { label: "극복 방법",   text: "좋아하는 캐릭터와 감정 표현을 중심으로 이야기를 구성하고, 그림책을 활용하며, 쓰기 수준에 따라 문장 수와 칸 크기를 조절한 개별 맞춤 자료로 참여를 도움." }
    ]
  },

  /* =========================================================
   * Ⅲ. 연구 결과
   * ========================================================= */
  results: {
    chapter: "Ⅲ",
    title: "연구 결과",
    achievements: {
      no: "1",
      title: "주요성과",
      groups: [
        {
          no: "가",
          title: "학생 측면",
          items: [
            "태블릿과 노트북, 앱의 기본 기능을 익혀 이후 활동에 스스로 참여할 수 있는 디지털 활용 기초를 다짐",
            "인공지능으로 나만의 캐릭터를 만들고 이를 필사노트에 활용하면서 독후 활동에 대한 흥미와 참여도를 높임",
            "세상에 하나뿐인 나만의 필사책을 제작하여 필사 활동을 보다 즐겁고 의미 있는 경험으로 확장하고, 논어 필사노트로 고전 문장을 읽고 쓰고 그림으로 표현하는 경험을 쌓음",
            "그림책 읽기와 자기이해 활동을 통해 자신이 원하는 직업을 찾고, 이를 발표 자료로 표현하는 경험을 함",
            "자신만의 그림책을 완성하여 독서의 소비자에서 창작자로 전환하는 성공 경험을 쌓음"
          ]
        },
        {
          no: "나",
          title: "교사 측면",
          items: [
            "생성형 AI, 캔바, 미리캔버스 등 에듀테크 도구를 특수교육 독서 지도에 적용하는 실천 경험을 축적함",
            "AI로 원문을 쉬운 문장으로 풀어 쓰고 칸 크기를 조절한 개별 맞춤 독서 자료를 직접 제작하고, 사례 나눔·탐방·연수로 독서교육 역량을 길러 나감"
          ]
        },
        {
          no: "다",
          title: "현장 측면",
          items: [
            "장애 학생 맞춤형 AI 활용 독서교육 ‘도담북스’의 단계별 운영 사례를 마련함",
            "필사노트, 논어 필사노트, 그림책 만들기 등 특수교육 현장에서 활용할 수 있는 수업 사례와 자료를 마련함"
          ]
        },
        {
          no: "라",
          title: "산출물",
          items: [
            "나만의 캐릭터, 나만의 필사노트, 논어 필사노트, 직업 소개 PPT, 나만의 그림책"
          ],
          list: ["나만의 캐릭터", "나만의 필사노트", "논어 필사노트", "직업 소개 PPT", "나만의 그림책"]
        }
      ]
    },
    /* [단톡 기록] 학생 책 출판 이야기 */
    publishing: {
      title: "학생 책, 진짜 책이 되다",
      lead: "학생들이 만든 그림책은 화면 속 파일에 머물지 않고 손에 잡히는 책으로 이어지고 있습니다.",
      steps: [
        { label: "만들기",   text: "AI와 에듀테크 도구로 이야기와 그림을 완성" },
        { label: "인쇄하기", text: "12월, 학생 그림책과 컬러링북을 인쇄용 파일로 편집해 책으로 제작" },
        { label: "출판하기", text: "『초원이의 컬러링북』을 1인 출판 플랫폼(부크크)에 올리는 방안을 추진" }
      ],
      books: ["다희네 빵집", "세상에 하나뿐인 나", "초원이의 컬러링북"]
    },
    futurePlans: {
      no: "2",
      title: "향후 계획 및 발전방향",
      items: [
        "학생 작품을 전자책 형태로 정리하여 공유하고, ‘도담북스’ 운영 사례를 일반화 자료로 다듬어 특수교육 현장에 나눔",
        "다른 고전이나 그림책 문장으로도 같은 방식의 필사 자료를 만들어 활용함",
        "일상생활 기술, 진로직업 등 교육과정 연계 주제로 학생 주도 창작 활동을 이어 감"
      ]
    },
    suggestions: {
      no: "3",
      title: "건의 사항 및 제언",
      items: [
        "장애 학생의 수준과 특성이 다양한 만큼, 학생 맞춤형 독서 자료를 개발하고 나눌 수 있는 지원이 이어지기를 바람",
        "생성형 AI와 에듀테크 도구를 독서 지도에 활용할 수 있도록 특수교사 대상 실습 중심 연수가 확대되기를 바람"
      ]
    }
  },

  /* =========================================================
   * Ⅳ. 사진 자료 + Ⅱ장 본문 사진 (갤러리)
   *  - group: 필터 카테고리 / caption: 보고서 원문 캡션
   *  - source: 원본 hwpx 내 이미지 ID (추적용)
   *  - 학생 얼굴 노출 사진은 모자이크 처리본 사용
   * ========================================================= */
  galleryGroups: [
    { id: "all",           label: "전체" },
    { id: "sharing",       label: "수업 사례 나눔 및 수업 자료 탐색",            section: "Ⅱ-2-나", type: "teacher" },
    { id: "visit",         label: "전주연화정도서관 · 책보책방 · 그림책 카페",    section: "Ⅱ-2-나", type: "teacher" },
    { id: "training",      label: "독서교육 역량강화 연수·워크숍",                section: "Ⅱ-2-다", type: "teacher" },
    { id: "character",     label: "인공지능을 활용한 내 캐릭터 만들기",           section: "Ⅳ",      type: "student" },
    { id: "basics",        label: "어플의 기본 기능익히기",                       section: "Ⅳ",      type: "student" },
    { id: "transcription", label: "AI를 활용하여 나만의 필사노트 만들기",         section: "Ⅳ",      type: "student" },
    { id: "picturebook",   label: "나만의 그림책 만들기",                         section: "Ⅳ",      type: "student" },
    { id: "analects",      label: "논어 필사노트",                                section: "Ⅳ",      type: "student" }
  ],

  gallery: [
    { src: "./images/sharing-01.jpg",       group: "sharing",       caption: "수업 사례 나눔 및 수업 자료 탐색",          source: "image3" },
    { src: "./images/sharing-02.jpg",       group: "sharing",       caption: "수업 사례 나눔 및 수업 자료 탐색",          source: "image4" },
    { src: "./images/sharing-03.jpg",       group: "sharing",       caption: "수업 사례 나눔 및 수업 자료 탐색",          source: "image5" },
    { src: "./images/sharing-04.jpg",       group: "sharing",       caption: "수업 사례 나눔 및 수업 자료 탐색",          source: "image6" },
    { src: "./images/sharing-05.jpg",       group: "sharing",       caption: "학생 작품 『다정한 사람들은 어디에나』",     source: "kakao, 학생 얼굴·이름 모자이크" },

    { src: "./images/visit-01.jpg",         group: "visit",         caption: "전주연화정도서관 · 책보책방 · 그림책 카페", source: "image7" },
    { src: "./images/visit-02.jpg",         group: "visit",         caption: "전주연화정도서관 · 책보책방 · 그림책 카페", source: "image8" },
    { src: "./images/visit-03.jpg",         group: "visit",         caption: "전주연화정도서관 · 책보책방 · 그림책 카페", source: "image9" },
    { src: "./images/visit-05.jpg",         group: "visit",         caption: "그림책카페에서 수업용 그림책 살펴보기",       source: "kakao" },

    { src: "./images/training-01.jpg",      group: "training",      caption: "독서교육 역량강화 연수·워크숍",             source: "image10" },
    { src: "./images/training-02.jpg",      group: "training",      caption: "독서교육 역량강화 연수·워크숍",             source: "image11" },
    { src: "./images/training-03.jpg",      group: "training",      caption: "독서교육 역량강화 연수·워크숍",             source: "image12" },
    { src: "./images/training-06.jpg",      group: "training",      caption: "전주 워크숍, 학생 작품 나눔",               source: "kakao, 학생 이름 모자이크" },
    { src: "./images/training-05.jpg",      group: "training",      caption: "그림책 수업 연수 (11.30)",                  source: "kakao" },

    { src: "./images/character-01.jpg",     group: "character",     caption: "인공지능을 활용한 내 캐릭터 만들기",        source: "image15" },
    { src: "./images/character-02.jpg",     group: "character",     caption: "인공지능을 활용한 내 캐릭터 만들기",        source: "image16" },
    { src: "./images/character-03.jpg",     group: "character",     caption: "인공지능을 활용한 내 캐릭터 만들기",        source: "image17" },

    { src: "./images/basics-01.jpg",        group: "basics",        caption: "어플의 기본 기능익히기",                    source: "image18" },
    { src: "./images/basics-02.jpg",        group: "basics",        caption: "어플의 기본 기능익히기",                    source: "image19" },
    { src: "./images/basics-03.jpg",        group: "basics",        caption: "어플의 기본 기능익히기",                    source: "image20" },

    { src: "./images/transcription-01.jpg", group: "transcription", caption: "AI를 활용하여 나만의 필사노트 만들기",      source: "image13" },
    { src: "./images/transcription-02.jpg", group: "transcription", caption: "AI를 활용하여 나만의 필사노트 만들기",      source: "image14" },
    { src: "./images/transcription-03.jpg", group: "transcription", caption: "AI를 활용하여 나만의 필사노트 만들기",      source: "image21" },
    { src: "./images/transcription-04.jpg", group: "transcription", caption: "AI를 활용하여 나만의 필사노트 만들기",      source: "image22" },
    { src: "./images/transcription-05.jpg", group: "transcription", caption: "AI를 활용하여 나만의 필사노트 만들기",      source: "image23" },
    { src: "./images/transcription-06.jpg", group: "transcription", caption: "AI를 활용하여 나만의 필사노트 만들기",      source: "image24" },

    { src: "./images/picturebook-01.jpg",   group: "picturebook",   caption: "나만의 그림책 만들기",                      source: "image25" },
    { src: "./images/picturebook-02.jpg",   group: "picturebook",   caption: "나만의 그림책 만들기",                      source: "image26" },
    { src: "./images/picturebook-03.jpg",   group: "picturebook",   caption: "나만의 그림책 만들기",                      source: "image27" },

    { src: "./images/analects-01.jpg",      group: "analects",      caption: "논어 필사노트",                             source: "image28" },
    { src: "./images/analects-02.jpg",      group: "analects",      caption: "논어 필사노트",                             source: "image29" },
    { src: "./images/analects-03.jpg",      group: "analects",      caption: "논어 필사노트",                             source: "image30" }
  ],

  /* =========================================================
   * 회원 명단
   * ========================================================= */
  membersInfo: {
    title: "2026년 학생 맞춤형 자기주도 독서교육연구회 ‘도담북스’ 회원 명단",
    columns: ["연번", "학교", "직위", "성명", "비고"]
  },
  members: [
    { no: 1, org: "광주선명학교",                                position: "교사", name: "조경희", role: "회장" },
    { no: 2, org: "전남대학교사범대학부설중학교",                position: "교사", name: "서민희", role: "총무" },
    { no: 3, org: "운남중학교",                                  position: "교사", name: "소성현", role: "회원" },
    { no: 4, org: "광주선명학교",                                position: "교사", name: "이정현", role: "회원" },
    { no: 5, org: "광주선광학교",                                position: "교사", name: "정유정", role: "회원" },
    { no: 6, org: "광주선광학교",                                position: "교사", name: "김다미", role: "회원" },
    { no: 7, org: "광주선광학교",                                position: "교사", name: "박소현", role: "회원" },
    { no: 8, org: "전남광주통합특별시교육청 특수교육지원센터",   position: "교사", name: "신주현", role: "회원" }
  ]
};
