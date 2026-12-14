/**
 * 2026 공대야구부 어워즈 투표 — Apps Script 서버 (익명 투표)
 *  1) 이 파일(Code.gs)과 Index.html을 Apps Script 프로젝트에 붙여넣기
 *  2) 편집기에서 setup 함수를 한 번 실행 (권한 허용) → 실행 로그에 관리자 키와 시트 주소가 나와요
 *  3) 배포 → 새 배포 → 웹 앱 / 실행 사용자: 나 / 액세스 권한: 모든 사용자
 *  투표 화면은 깃허브 페이지(index.html)에 있고, 이 서버에 POST로 요청해요.
 *  코드를 고치면 배포 관리 → ✏️ → 새 버전으로 다시 배포하세요 (새 배포 X, 주소가 바뀜).
 */

const VOTE_SHEET = '투표';
const HEADERS = ['제출 시각', '내야 GG', '외야 GG', '투수 GG', 'MVP', '신인왕'];
const CAT_KEYS = ['inf', 'out', 'pit', 'mvp', 'roy'];
const CANDIDATES = {"inf": ["고광민", "유기헌", "민승기", "이민혁"], "out": ["문중협", "허준영", "신준호", "최현우"], "pit": ["김동주", "전희호", "민승기", "이은섭"], "mvp": ["문중협", "유기헌", "김동주", "허준영", "민승기", "고광민", "이민혁", "장기환"], "roy": ["남진영", "임재원", "김윤상", "구건비", "이종우", "김민후"]};

function doGet(e) {
  const t = HtmlService.createTemplateFromFile('Index');
  const key = (e && e.parameter && e.parameter.admin) || '';
  t.adminKey = (key && key === prop_('ADMIN_KEY')) ? key : '';
  return t.evaluate()
    .setTitle('2026 공대야구부 어워즈 투표')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** 깃허브 페이지 투표 화면이 보내는 요청 */
function doPost(e) {
  let req = {};
  try { req = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return json_({ ok: false, message: '잘못된 요청이에요.' }); }
  try {
    switch (req.action) {
      case 'state': return json_(Object.assign({ ok: true }, getState()));
      case 'submit': return json_(submitVote(req.picks));
      case 'results': return json_(Object.assign({ ok: true }, getResults(req.key)));
      case 'setClosed': return json_(Object.assign({ ok: true }, setClosed(req.key, !!req.closed)));
      default: return json_({ ok: false, message: '알 수 없는 요청이에요.' });
    }
  } catch (err) {
    return json_({ ok: false, message: String((err && err.message) || err) });
  }
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** 처음 한 번만 편집기에서 실행하세요. */
function setup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('ADMIN_KEY')) props.setProperty('ADMIN_KEY', Utilities.getUuid().replace(/-/g, '').slice(0, 16));
  const sh = sheet_();
  Logger.log('투표 기록 시트: ' + sh.getParent().getUrl());
  Logger.log('관리자 키: ' + props.getProperty('ADMIN_KEY'));
  Logger.log('결과 화면: 배포한 웹 앱 주소 뒤에 ?admin=' + props.getProperty('ADMIN_KEY') + ' 를 붙여서 여세요. 이 주소는 다른 사람에게 공유하지 마세요.');
}

function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k); }

function sheet_() {
  const props = PropertiesService.getScriptProperties();
  let ss = null;
  try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) {}
  if (!ss && props.getProperty('SHEET_ID')) ss = SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
  if (!ss) { ss = SpreadsheetApp.create('2026 공대야구부 어워즈 투표 기록'); props.setProperty('SHEET_ID', ss.getId()); }
  let sh = ss.getSheetByName(VOTE_SHEET);
  if (!sh) sh = ss.insertSheet(VOTE_SHEET);
  if (sh.getLastRow() === 0) { sh.appendRow(HEADERS); sh.setFrozenRows(1); }
  return sh;
}

function isClosed_() { return prop_('CLOSED') === '1'; }

function getState() { return { closed: isClosed_() }; }

function submitVote(picks) {
  if (isClosed_()) return { ok: false, closed: true, message: '투표가 마감됐어요.' };
  picks = picks || {};
  for (const k of CAT_KEYS) if (CANDIDATES[k].indexOf(picks[k]) < 0) return { ok: false, message: '모든 부문에서 후보를 1명씩 골라 주세요.' };
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    sheet_().appendRow([new Date()].concat(CAT_KEYS.map(function (k) { return picks[k]; })));
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

function checkAdmin_(key) { if (!key || key !== prop_('ADMIN_KEY')) throw new Error('권한이 없어요.'); }

function getResults(key) {
  checkAdmin_(key);
  const sh = sheet_(), last = sh.getLastRow();
  const rows = last < 2 ? [] : sh.getRange(2, 2, last - 1, CAT_KEYS.length).getValues();
  return { closed: isClosed_(), ballots: rows.map(function (r) { const o = {}; CAT_KEYS.forEach(function (k, i) { o[k] = String(r[i]); }); return o; }) };
}

function setClosed(key, closed) {
  checkAdmin_(key);
  PropertiesService.getScriptProperties().setProperty('CLOSED', closed ? '1' : '0');
  return getState();
}
