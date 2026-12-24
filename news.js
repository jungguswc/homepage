/* 중구지역사회보장협의체 활동소식 공통 스크립트
 * API_URL: Apps Script 웹 앱 주소 (배포 후 붙여넣기). 비어 있으면 아래 SEED 소식만 보입니다.
 */
const NEWS_API_URL = "https://script.google.com/macros/s/AKfycbwDEkYdenXrITHRitRYvwAN4d10JdaClrRhzUZrZ_2aQcCLAZ2uw4j_yQy4vOzRL4TCrw/exec";

/* 홈페이지에 고정으로 넣어 둔 소식 (사진은 news 폴더) */
const NEWS_SEED = [
  {
    id: "seed-news-2026-daesin-consulting",
    category: "구 협의체",
    dong: "",
    date: "2026-12-16",
    title: "2026 대신동 지역사회보장협의체 운영 컨설팅 진행",
    body: "대구중구지역사회보장협의체는 12월 16일(수) 오후 2시 대구 서문교회 카페 블레싱에서 「2026 대신동 지역사회보장협의체 운영 컨설팅」을 진행했습니다.\n이날 대신동 지역사회보장협의체 위원장과 위원, 대신동 행정복지센터 복지팀이 함께한 가운데 어르신 나들이와 청소년 공부방 조성, 민간자원 연계 등 2026년 활동을 돌아보고, 위원 인터뷰를 통해 현장의 경험과 의견을 나누었습니다.\n자문을 맡은 경북대학교 사회복지학과 신창환 교수는 민간자원을 발굴하고 연결해 온 위원들의 노력을 높이 평가하고, 활동의 체계화와 욕구 파악·기록, 관계 중심의 맞춤 지원, 자원 연계 확대 등을 제언했습니다.\n대구중구지역사회보장협의체는 이번 컨설팅에서 나온 의견을 바탕으로 일회성 지원을 넘어 지속적으로 이웃을 살피는 동 협의체 활동을 돕겠습니다.",
    photos: ["news/2026-daesin-consulting-2.jpg", "news/2026-daesin-consulting-3.jpg"]
  },
  {
    id: "seed-news-2026-dong-report",
    category: "구 협의체",
    dong: "",
    date: "2026-12-11",
    title: "2026 중구 동(洞)지역사회보장협의체 성과보고회 개최",
    body: "대구중구지역사회보장협의체는 12월 11일(금) 오후 2시 대구광역시 중구청 5층 대강당에서 「2026 중구 동(洞)지역사회보장협의체 성과보고회」를 개최했습니다.\n이날 12개 동 지역사회보장협의체 위원들이 함께한 가운데 동인동, 성내2동, 성내3동, 남산1동, 남산2동, 남산4동 지역사회보장협의체의 활동 사례 발표와 지역복지유공표창 수여, 2027년을 다짐하는 제막 퍼포먼스가 이어졌습니다.\n한 해 동안 이웃을 살피며 함께 걸어온 위원 여러분께 감사드립니다.",
    photos: ["news/2026-dong-report-1.jpg", "news/2026-dong-report-2.jpg", "news/2026-dong-report-3.jpg", "news/2026-dong-report-4.jpg", "news/2026-dong-report-5.jpg"]
  },
  {
    id: "seed-2026-life",
    category: "구 협의체",
    dong: "",
    date: "2026-10-26",
    title: "2026 지역리더 생명지킴이 교육(심화) 이수",
    body: "중구지역사회보장협의체 위원들이 10월 26일부터 27일까지 부산 한화리조트 해운대에서 열린 「2026 지역리더 생명지킴이 교육」 3단계 리더과정(심화)을 이수했습니다. 보건복지부와 한국생명존중희망재단이 함께한 이번 교육에서 위원들은 생애주기별 위기 신호를 살피는 방법을 배우고, 이웃의 생명을 지키는 지역 안전망의 역할을 다졌습니다.",
    photos: ["news/2026-life-1.jpg", "news/2026-life-2.jpg", "news/2026-life-3.jpg"]
  }
];

const NEWS_DONGS = ["동인동","삼덕동","성내1동","성내2동","성내3동","대신동","남산1동","남산2동","남산3동","남산4동","대봉1동","대봉2동"];

/* 사진 주소: 구글 사진 서버(lh3)를 먼저, 안 되면 드라이브 썸네일로 */
/* 서버 호출: 12초 안에 답이 없으면 포기하고 고정 소식만 보여 줌 */
let NEWS_API_FAILED = false;
async function newsFetchJson(url, ms) {
  const ctl = typeof AbortController === "function" ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), ms || 12000) : null;
  try {
    const res = await fetch(url, ctl ? { signal: ctl.signal } : {});
    return await res.json();
  } catch (e) { NEWS_API_FAILED = true; throw e; }
  finally { if (timer) clearTimeout(timer); }
}

function newsPhotoUrl(p, size) {
  if (!p) return "";
  if (/^(news\/|https?:)/.test(p)) return p;
  return "https://lh3.googleusercontent.com/d/" + encodeURIComponent(p) + "=w" + (size || 1200);
}
function newsPhotoAlt(p, size) {
  if (!p || /^(news\/|https?:)/.test(p)) return "";
  return "https://drive.google.com/thumbnail?id=" + encodeURIComponent(p) + "&sz=w" + (size || 1200);
}
/* 배경용: 두 주소를 겹쳐 두면 앞의 것이 안 열려도 뒤의 것이 보임 */
function newsPhotoBg(p, size) {
  const a = newsPhotoUrl(p, size), b = newsPhotoAlt(p, size);
  return "url('" + newsEsc(a) + "')" + (b ? ", url('" + newsEsc(b) + "')" : "");
}
/* 사진 태그: 첫 주소가 안 열리면 드라이브 썸네일로 바꿈 */
function newsImg(p, size, alt) {
  const b = newsPhotoAlt(p, size);
  return `<img src="${newsEsc(newsPhotoUrl(p, size))}"${b ? ` data-alt="${newsEsc(b)}" onerror="if(this.dataset.alt){this.src=this.dataset.alt;this.removeAttribute('data-alt')}"` : ""} alt="${newsEsc(alt)}" loading="lazy">`;
}

function newsEsc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function newsDate(d) { return String(d || "").replace(/-/g, "."); }

/* 소식 불러오기: 고정 소식 + 시트 소식, 최신순 */
async function loadNews(opts) {
  opts = opts || {};
  let items = NEWS_SEED.slice();
  if (NEWS_API_URL) {
    try {
      const q = new URLSearchParams({ action: "news" });
      const j = await newsFetchJson(NEWS_API_URL + "?" + q.toString());
      if (j.status === "ok" && Array.isArray(j.items)) items = items.concat(j.items);
    } catch (e) { /* 연결이 안 되면 고정 소식만 보여줌 */ }
  }
  if (opts.dong) items = items.filter(n => n.dong === opts.dong || n.dong === "공통");  /* 공통 = 12개 동 공통 소식 */
  items.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return opts.limit ? items.slice(0, opts.limit) : items;
}

function newsTag(n) {
  if (n.category !== "동 협의체") return "구 협의체";
  return n.dong === "공통" ? "동 협의체 공통" : (n.dong || "동 협의체");
}

/* ───────────── 공지사항 ───────────── */
const NOTICE_HEADS = ["공지", "공고", "모집", "교육", "회의", "캠페인"];

/* 홈페이지에 고정으로 넣어 둔 공지 (첨부파일은 notice 폴더) */
const NOTICE_SEED = [
  {
    id: "seed-2026-yearend-thanks",
    head: "인사",
    date: "2026-12-24",
    title: "위원 여러분, 한 해 동안 감사했습니다",
    body: "올 한 해 이웃의 안부를 먼저 살피고 따뜻한 마음을 나누어 주신 위원 여러분께 진심으로 감사드립니다.\n새해에도 건강하시고, 가정에 늘 평안이 함께하시기를 바랍니다.\n\n대구중구지역사회보장협의체",
    pin: false,
    photos: ["news/2026-yearend-thanks.jpg"],
    files: [],
    link: "",
    popupFrom: "2026-12-28",
    popupTo: "2026-12-31"
  },
  {
    id: "seed-2026-external-director",
    head: "모집",
    date: "2026-12-17",
    title: "2026년 사회복지법인 외부추천이사 후보자 모집 공고",
    body: "「사회복지사업법」 제18조에 따라 중구 관내 사회복지법인에서 활동할 외부추천이사 후보자를 모집합니다.\n\n· 모집기간: 2026. 12. 21.(월) ~ 2027. 1. 4.(월)\n· 응시자격: 만 19세 이상 사회복지에 관심 있는 시민(거주지 제한 없음), 「사회복지사업법」 제19조 임원 결격사유가 없는 분\n· 모집방법: 기관 추천 및 공개모집\n· 제출방법: 전자우편(actor0204@korea.kr), 제목 \"외부추천이사 신청(성명000)\"\n· 제출서류: 외부추천이사 신청서, 자기소개서, 개인 신원조회 동의서(첨부 서식)\n· 문의: 대구중구지역사회보장협의체 사무국 053-661-2288\n\n※ 신청서 등 서식은 아래 첨부파일을 내려받아 작성해 주세요.",
    pin: true,
    photos: [],
    files: [{ id: "notice/2026-external-director-plan.hwpx", name: "사회복지법인 외부추천이사 후보자 구성계획(신청서 서식 포함).hwpx" }],
    link: "",
    popupFrom: "2026-12-17",
    popupTo: "2027-01-04"
  },
  {
    id: "seed-2026-dong-report-thanks",
    head: "공지",
    date: "2026-12-12",
    title: "2026 중구 동(洞)지역사회보장협의체 성과보고회, 참석해 주셔서 감사합니다",
    body: "12월 11일(금) 대구광역시 중구청 5층 대강당에서 열린 「2026 중구 동(洞)지역사회보장협의체 성과보고회」에 함께해 주신 위원 여러분께 진심으로 감사드립니다.\n올 한 해 이웃 곁에서 걸어온 발자국을 바탕으로, 2027년에도 \"함께 걸어온 길, 함께 걸어갈 내일\"이라는 마음으로 우리 동네 복지를 함께 지켜 가겠습니다.\n\n행사 소식은 홈페이지 활동소식에서 보실 수 있습니다.",
    pin: false,
    photos: ["news/2026-dong-report-1.jpg"],
    files: [],
    link: "news.html",
    popupFrom: "2026-12-12",
    popupTo: "2026-12-16"
  },
  {
    id: "seed-2026-dong-report",
    head: "공지",
    date: "2026-12-07",
    title: "2026 중구 동(洞)지역사회보장협의체 성과보고회 개최 안내",
    body: "「2026 중구 동(洞)지역사회보장협의체 성과보고회」를 아래와 같이 개최합니다.\n올 한 해 12개 동 지역사회보장협의체가 이웃을 살피며 함께 걸어온 활동을 돌아보고, 그 성과를 나누는 자리입니다.\n\n· 일시: 2026년 12월 11일(금) 14:00\n· 장소: 대구광역시 중구청 5층 대강당\n· 대상: 12개 동 지역사회보장협의체 위원\n· 주최·주관: 대구중구지역사회보장협의체\n· 후원: 대구광역시 중구\n· 문의: 대구중구지역사회보장협의체 사무국 053-661-2288\n\n많은 관심과 참석 부탁드립니다.",
    pin: false,
    photos: ["news/2026-dong-report-popup-v2.jpg"],
    files: [],
    link: "",
    popupFrom: "2026-12-07",
    popupTo: "2026-12-11"
  },
  {
    id: "seed-2027-plan",
    head: "공고",
    date: "2026-10-30",
    title: "2027년 지역사회보장 연차별 시행계획(안) 공고",
    body: "대구광역시 중구의 「2027년 지역사회보장 연차별 시행계획(안)」을 공고합니다.\n2027년은 제6기 지역사회보장계획(2027~2030)이 시작되는 첫해로, 이번 시행계획(안)에는 한 해 동안 추진할 세부사업이 담겨 있습니다.\n\n· 공고 기간: 2026년 10월 30일(금) ~ 11월 20일(금)\n· 공고문 보기: 대구광역시 중구청 홈페이지 › 고시·공고 (아래 바로가기 버튼)\n\n계획(안)에 대한 주민 여러분의 많은 관심과 의견 부탁드립니다.\n· 문의: 대구중구지역사회보장협의체 사무국 053-661-2288",
    pin: false,
    photos: [],
    files: [],
    link: "https://www.jung.daegu.kr/new/pages/administration/page.html?mc=0159"
  },
  {
    id: "seed-open",
    head: "공지",
    date: "2026-10-29",
    title: "대구중구지역사회보장협의체 홈페이지를 열었습니다",
    body: "대구중구지역사회보장협의체 홈페이지를 열었습니다.\n협의체 소개, 실무분과와 12개 동 협의체 활동, 중구 복지자원, 지역사회보장계획 자료를 한곳에서 보실 수 있습니다.\n앞으로 회의·교육·모집 안내와 활동 소식을 이곳에서 꾸준히 전하겠습니다.",
    pin: false,
    photos: [],
    files: [],
    link: ""
  }
];

/* 첨부파일 주소: notice/ 폴더 파일은 그대로, 나머지는 구글 드라이브 보기 */
function noticeFileUrl(f) {
  if (!f || !f.id) return "";
  if (/^(notice\/|https?:)/.test(f.id)) return f.id;
  return "https://drive.google.com/file/d/" + encodeURIComponent(f.id) + "/view";
}

/* 공지 불러오기: 고정 공지 + 시트 공지, 상단 고정 먼저 → 최신순 */
async function loadNotices(opts) {
  opts = opts || {};
  let items = NOTICE_SEED.slice();
  if (NEWS_API_URL) {
    try {
      const j = await newsFetchJson(NEWS_API_URL + "?action=notice");
      if (j.status === "ok" && Array.isArray(j.items)) items = items.concat(j.items);
    } catch (e) { /* 연결이 안 되면 고정 공지만 보여줌 */ }
  }
  items.sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return opts.limit ? items.slice(0, opts.limit) : items;
}

/* 최근 14일 안의 글이면 NEW */
function noticeIsNew(n) {
  const d = new Date(String(n.date) + "T00:00:00+09:00");
  return !isNaN(d) && (Date.now() - d.getTime()) < 14 * 864e5;
}

/* ───────────── 메인 화면 공지 팝업 ─────────────
 * 공지에 팝업 시작일·종료일(popupFrom, popupTo)이 있으면 그 기간 동안 첫 화면에 띄움.
 * 기간이 겹치면 최신 2건까지: PC는 나란히, 휴대폰은 하나를 닫으면 다음 것이 나옴.
 * '오늘 하루 보지 않기'는 이 브라우저에만 기억됨.
 */
function noticeToday() {
  try { return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }); }
  catch (e) { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
}

async function noticePopupInit() {
  const today = noticeToday();
  const items = await loadNotices();
  const live = items.filter(n => n.popupFrom && n.popupTo && n.popupFrom <= today && today <= n.popupTo);
  if (!live.length) return;
  live.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const hideKey = n => "notice-popup-hide-" + n.id;
  const hidden = n => { try { return localStorage.getItem(hideKey(n)) === today; } catch (e) { return false; } };
  const show = live.slice(0, 2).filter(n => !hidden(n));
  if (!show.length) return;

  if (!document.getElementById("np-style")) {
    const st = document.createElement("style");
    st.id = "np-style";
    st.textContent = `
.np-back{position:fixed;inset:0;background:rgba(20,24,45,.55);z-index:1000;display:flex;align-items:center;justify-content:center;padding:16px}
.np{outline:none;background:#fff;border-radius:18px;width:100%;max-width:440px;max-height:calc(100vh - 32px);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 50px rgba(20,24,45,.35)}
.np-top{background:var(--main,#3346A8);color:#fff;padding:14px 20px;font-size:13px;font-weight:700;letter-spacing:.02em}
.np-in{padding:18px 20px 6px;overflow:auto}
.np-in h2{font-size:19px;line-height:1.45;color:var(--main-d,#22307A);margin:0 0 10px}
.np-in .np-meta{font-size:12.5px;color:#6B7186;margin-bottom:8px}
.np-in img{width:100%;max-height:62vh;object-fit:contain;border-radius:10px;display:block;margin-bottom:12px}
.np-in p{font-size:15px;line-height:1.7;white-space:pre-line;margin:0;display:-webkit-box;-webkit-line-clamp:7;-webkit-box-orient:vertical;overflow:hidden}
.np-act{display:flex;flex-direction:column;gap:8px;padding:14px 20px 4px}
.np-act a{display:block;text-align:center;border-radius:10px;padding:11px;font-weight:700;font-size:15px;text-decoration:none}
.np-act .go{background:var(--accent,#F2A33A);color:#3a2500}
.np-act .lk{border:1px solid var(--line,#E3E6EF);color:var(--main-d,#22307A)}
.np-foot{display:flex;border-top:1px solid #E3E6EF;margin-top:12px}
.np-foot button{flex:1;border:0;background:#F7F8FC;padding:13px;font:inherit;font-size:14px;color:#454B60;cursor:pointer}
.np-foot button+button{border-left:1px solid #E3E6EF}
.np-foot button:hover{background:#EEF0F8}
@media(min-width:900px){.np-back.two{gap:20px}.np-back.two .np-in{flex:1}.np-back.two .np-in p{-webkit-line-clamp:12}}
@media(max-width:899px){.np-back .np~.np{display:none}}`;
    document.head.appendChild(st);
  }

  const wrap = document.createElement("div");
  wrap.className = "np-back" + (show.length > 1 ? " two" : "");
  wrap.innerHTML = show.map((n, i) => `
    <div class="np" role="dialog" aria-modal="true" aria-labelledby="np-title-${i}" tabindex="-1" data-i="${i}">
      <div class="np-top">📢 ${newsEsc(n.head || "공지")}</div>
      <div class="np-in">
        <div class="np-meta">${newsDate(n.date)}</div>
        <h2 id="np-title-${i}">${newsEsc(n.title)}</h2>
        ${(n.photos || []).length ? newsImg(n.photos[0], 900, n.title) : ""}
        ${(n.photos || []).length ? "" : `<p>${newsEsc(n.body)}</p>`}
      </div>
      <div class="np-act">
        <a class="go" href="notice.html#${encodeURIComponent(n.id)}">자세히 보기 →</a>
        ${n.link ? `<a class="lk" href="${newsEsc(n.link)}" target="_blank" rel="noopener">관련 페이지 바로가기</a>` : ""}
      </div>
      <div class="np-foot">
        <button type="button" data-a="today">오늘 하루 보지 않기</button>
        <button type="button" data-a="close">닫기</button>
      </div>
    </div>`).join("");
  /* 하나씩 닫고, 마지막 것을 닫으면 어두운 배경까지 치움 */
  const close = box => {
    box.remove();
    const next = wrap.querySelector(".np");
    if (next) { wrap.classList.remove("two"); next.focus(); return; }
    wrap.remove();
    document.removeEventListener("keydown", onKey);
  };
  const onKey = e => { if (e.key === "Escape") close(document.activeElement.closest(".np") || wrap.querySelector(".np")); };
  wrap.addEventListener("click", e => {
    if (e.target === wrap) return close(wrap.querySelector(".np"));
    const b = e.target.closest("button[data-a]");
    if (!b) return;
    const box = b.closest(".np");
    if (b.dataset.a === "today") { try { localStorage.setItem(hideKey(show[box.dataset.i]), today); } catch (err) {} }
    close(box);
  });
  document.addEventListener("keydown", onKey);
  document.body.appendChild(wrap);
  wrap.querySelector(".np").focus();
}

/* ───────────── 영상 자료 (유튜브) ─────────────
 * 시트 '영상' 탭(게시 Y) + 아래 고정 목록. yt 에는 유튜브 주소나 영상 ID 어느 쪽이든 가능.
 */
const VIDEO_SEED = [
  // { id: "v-academy-1", cat: "교육", date: "2026-11-12", title: "복지리더아카데미 1강", yt: "https://youtu.be/영상ID", desc: "한 줄 소개" }
];

function videoId(u) {
  u = String(u || "").trim();
  if (/^[\w-]{11}$/.test(u)) return u;
  const m = u.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/);
  return m ? m[1] : "";
}
function videoThumb(id) { return "https://i.ytimg.com/vi/" + encodeURIComponent(id) + "/hqdefault.jpg"; }

async function loadVideos(opts) {
  opts = opts || {};
  let items = VIDEO_SEED.slice();
  if (NEWS_API_URL) {
    try {
      const j = await newsFetchJson(NEWS_API_URL + "?action=video");
      if (j.status === "ok" && Array.isArray(j.items)) items = items.concat(j.items);
    } catch (e) { /* 연결이 안 되면 고정 목록만 */ }
  }
  items = items.map(v => Object.assign({}, v, { yt: videoId(v.yt) })).filter(v => v.yt);
  items.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return opts.limit ? items.slice(0, opts.limit) : items;
}

/* ───────────── 언론 보도 ─────────────
 * 기사 원문으로 연결만 함(본문·기사 사진은 옮기지 않음). 시트 '보도' 탭 + 아래 고정 목록.
 */
const PRESS_SEED = [
  {
    id: "p-20260326-sisanews",
    date: "2026-03-26",
    media: "시사뉴스",
    cat: "동 협의체",
    title: "대구 중구, 동 지역사회보장협의체 대상 지역리더 생명지킴이 교육 실시",
    summary: "중구청 대강당에서 동 지역사회보장협의체 위원 120여 명이 '보고, 듣고, 말하기' 기반의 생명지킴이 교육을 받고, 위기 신호를 알아차려 전문기관에 연계하는 방법을 익혔다는 소식입니다.",
    url: "https://www.sisa-news.com/news/article.html?no=267999"
  },
  {
    id: "p-20260831-skb",
    date: "2026-08-31",
    media: "신경북뉴스",
    cat: "지역사회보장계획",
    title: "대구 중구, 제6기 지역사회보장계획 주민공청회 개최",
    summary: "8월 28일 동 지역사회보장협의체 위원과 관계 공무원, 연구기관 관계자 등 80여 명이 참석해 주민 복지욕구 조사 결과를 공유하고 제6기 계획 추진 방향에 대한 의견을 나눴다는 소식입니다.",
    url: "https://skbnews.kr/news/article.html?no=74213"
  },
  {
    id: "p-20260927-ksm",
    date: "2026-09-27",
    media: "경상매일신문",
    cat: "지역사회보장계획",
    title: "대구 중구, 제6기 지역사회보장계획 심의",
    summary: "9월 23일 중구청 상황실에서 대표협의체 위원 19명이 참석한 가운데 제6기(2027~2030) 중구 지역사회보장계획(안)을 심의했다는 소식입니다.",
    url: "https://www.ksmnews.co.kr/news/view.php?idx=623451"
  },
  {
    id: "p-20261013-kitv",
    date: "2026-10-13",
    media: "한국미디어뉴스",
    cat: "구 협의체",
    title: "대구 중구, 지역사회보장협의체 위원 역량강화 교육 및 현장워크숍 추진",
    summary: "10월 8일 협의체 위원과 관계 공무원 45명이 광주 서구를 찾아 지역사회보장계획 모니터링 운영 사례 특강을 듣고, 농성2동 행정복지센터의 민관협력 현장을 살펴봤다는 소식입니다.",
    url: "https://www.kitvnews.co.kr/news/article.html?no=1674901"
  },
  {
    id: "p-20261117-timenews",
    date: "2026-11-17",
    media: "타임뉴스",
    cat: "동 협의체",
    title: "대구 중구, 제6기 동(洞)지역사회보장협의체 위원 위촉",
    summary: "11월 16일 제6기 동 지역사회보장협의체 위원 238명을 위촉하고, 앞으로 2년간 복지사각지대 위기가구 발굴과 복지자원 연계로 지역 인적안전망을 강화한다는 소식입니다.",
    url: "https://www.timenews.co.kr/article/1755064"
  },
  {
    id: "p-20261124-dkilbo",
    date: "2026-11-24",
    media: "대경일보",
    cat: "구 협의체",
    title: "대구중구·중구지역사회보장협의체, 서문교회150여명 ‘따뜻한 중구만들기 온정나눔’",
    summary: "11월 23일 서문교회 주차장에서 협의체 위원과 후원자, 자원봉사자 150여 명이 함께 온정나눔키트를 만들고, 약 4,300만 원 상당의 후원금품으로 취약계층 300세대와 홀로 사는 어르신 세대에 나눔키트·김장김치·겨울이불을 전달했다는 소식입니다.",
    url: "https://www.dkilbo.com/news/articleView.html?idxno=561978"
  },
  {
    id: "p-20261201-ksmnews",
    date: "2026-12-01",
    media: "경상매일신문",
    cat: "동 협의체",
    title: "대구 중구 대신동 지역사회보장협의체, 사랑의 김장김치로 온정",
    summary: "대신동 지역사회보장협의체가 서문교회 김장김치 담그기 행사에 참여해 직접 김치를 담그고, 서문복지재단 협약사업비로 마련한 김장김치를 관내 취약계층 15가구에 전달하며 안부를 살폈다는 소식입니다.",
    url: "https://www.ksmnews.co.kr/news/view.php?idx=631799"
  },
  {
    id: "p-20261118-dkilbo",
    date: "2026-11-18",
    media: "대경일보",
    cat: "동 협의체",
    title: "대구 중구 남산3동 지역사회보장협의체, 김장김치 40상자 행정복지센터 기탁",
    summary: "남산3동 지역사회보장협의체 위원들이 뜻을 모아 마련한 김장김치 40상자(약 100만 원 상당)를 남산3동 행정복지센터에 기탁해 어려운 이웃에게 전달하기로 했다는 소식입니다.",
    url: "https://www.dkilbo.com/news/articleView.html?idxno=561316"
  },
  {
    id: "p-20261122-dkilbo",
    date: "2026-11-22",
    media: "대경일보",
    cat: "동 협의체",
    title: "대구시 중구 각 동 협의단체, 김장철 취약계층 따뜻한 겨울나기 김장 나눔",
    summary: "남산1동 지역사회보장협의체가 배추 100포기로 담근 김장김치를 홀몸 어르신·장애인 등 50가구와 경로당 3곳에 전달하고, 남산2동 지역사회보장협의체가 남산하누리협동조합과 함께 저소득 홀로어르신 30세대에 김장김치를 전달했다는 소식입니다.",
    url: "https://www.dkilbo.com/news/articleView.html?idxno=561643"
  },
  {
    id: "p-20261214-dkilbo",
    date: "2026-12-14",
    media: "대경일보",
    cat: "동 협의체",
    title: "대구 중구, 복지 관계자 120여명 ‘2026년 동 지역사회보장협의체 성과보고회’ 개최",
    summary: "12월 11일 중구청 5층 대강당에서 동 지역사회보장협의체 위원과 동장, 복지 관계자 등 120여 명이 참석한 가운데 유공자 표창과 6개 동의 1마을 1특화사업 우수사례 발표를 진행하고, ‘함께 걸어온 길, 함께 걸어갈 내일’을 주제로 2027 희망복지 중구의 비전을 공개했다는 소식입니다.",
    url: "https://www.dkilbo.com/news/articleView.html?idxno=564367"
  },
  {
    id: "p-20261220-dkilbo",
    date: "2026-12-20",
    media: "대경일보",
    cat: "동 협의체",
    title: "대구시 중구, 성내2동 지역사회보장협의체 이웃사랑 실천 밑반찬 이웃 30명 전달",
    summary: "성내2동 지역사회보장협의체 위원들이 재료 준비부터 조리, 포장까지 직접 맡아 밑반찬 5종과 떡을 마련하고, 지역 내 어려운 이웃 30명에게 전달했다는 소식입니다.",
    url: "https://www.dkilbo.com/news/articleView.html?idxno=565254"
  },
  {
    id: "p-20261115-dkilbo",
    date: "2026-11-15",
    media: "대경일보",
    cat: "동 협의체",
    title: "대구중구성내1동지역사회보장협의체,‘꿈을 잇고,행복을 나누다’ 마을품장학금총600만원전달식",
    summary: "성내1동 지역사회보장협의체가 지역 후원자의 도움으로 마련한 마을품장학금을 지역 청소년 11명에게 전달했다는 소식입니다.",
    url: "https://www.dkilbo.com/news/articleView.html?idxno=560808"
  },
  {
    id: "p-20260624-sisa",
    date: "2026-06-24",
    media: "시사저널",
    cat: "지역사회보장계획",
    title: "[대구 중구 24시] 대구 중구, 제6기 지역사회보장계획 수립 위한 주민 의견 수렴",
    summary: "제6기 지역사회보장계획 수립을 위해 12개 동을 3개 권역으로 나눠 동 지역사회보장협의체 위원과 함께 권역별 주민 의견 수렴(FGI)을 진행했다는 소식입니다.",
    url: "https://naver.me/xhPZOlwz"
  }
];

async function loadPress(opts) {
  opts = opts || {};
  let items = PRESS_SEED.slice();
  if (NEWS_API_URL) {
    try {
      const j = await newsFetchJson(NEWS_API_URL + "?action=press");
      if (j.status === "ok" && Array.isArray(j.items)) items = items.concat(j.items);
    } catch (e) { /* 연결이 안 되면 고정 목록만 */ }
  }
  items = items.filter(p => /^https?:\/\//.test(String(p.url || "")));
  items.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return opts.limit ? items.slice(0, opts.limit) : items;
}
