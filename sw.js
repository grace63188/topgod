/* 學院學習管理 Service Worker（v74.1 熱修）：只處理推播，不攔截任何請求
 *  v74.1：拿掉 fetch 處理器——iOS（Safari 與主畫面 App）頁面受「有 fetch 處理器」的 Service Worker 控制時，所有請求（含資料中心 script.google.com
 *         與其 302 轉到 script.googleusercontent.com）都先送進 Service Worker 行程再退回網路；Service Worker 行程被系統暫停／終止後，
 *         資料中心呼叫回「Load failed」或一直沒有回應（登入停在「正在向資料中心驗證」）。沒有 fetch 處理器 → 瀏覽器完全不經過 Service Worker
 *  不快取任何東西：上一版的靜態殼快取（grace-shell-*）在啟用時刪除
 *  新版：install 立即 skipWaiting、activate clients.claim；從有 fetch 處理器的舊版升級時（還有 grace-shell-* 快取）→ 已開的視窗重新載入一次，直接改用新版
 *  v67 主畫面 App：push 不帶內容 → 以取回金鑰（IndexedDB grace-sw/kv push）呼叫資料中心 lms_push_pull 取回通知顯示；點通知 → 開啟對應頁（#/…）
 */
const BUILD = '2026-12-01 15:36';
/* 本版靜態檔清單：不快取，只給 scripts/publish-copy.mjs 下次發布時保留本版檔案（GitHub Pages index.html 有 10 分鐘快取） */
const PRECACHE = ["index.html","app-333169EC.css","js/c-XJCU4Q4S.js","js/c-HZ2RWLTC.js","js/c-JA6OSA5C.js","js/c-X4IFG2IH.js","js/c-G37UTVCA.js","js/c-NEO7MH6B.js","js/c-6SXO7BJF.js","js/c-2EE4VLHE.js","js/c-BQWHJU3G.js","js/c-TKK2KNOH.js","js/c-VF3MIZ7J.js","js/c-QOAVHFOV.js","js/c-YA5S6TKC.js","js/c-DGQMRZ4J.js","js/c-4RRXNBQ2.js","js/c-TSJ3OXIB.js","js/c-PJPJAC7I.js","js/c-CAVX3UKX.js","js/c-M3KRGGUK.js","js/c-NMI6N76L.js","js/c-SOIJXH44.js","js/c-MLUTPQJB.js","js/c-ELU3C5PZ.js","js/c-OFYHNGYT.js","js/c-5MGNAHZ4.js","js/c-RAIBHZCZ.js","js/c-J2NVOPLY.js","js/c-XOAE5G32.js","js/c-A4BMEQAI.js","js/c-GQGB25U6.js","js/c-K53XCS3Q.js","js/c-XZU7DC7M.js","js/c-RMFKTL6Z.js","js/c-E3K25TUJ.js","js/c-MBG3NESO.js","js/c-7T7AW7I5.js","js/c-R3ZM4MA3.js","js/c-DSJ2URUY.js","js/c-ZI7N3OFR.js","js/c-4TW5JMO7.js","js/c-TVZOYA4B.js","js/c-ACUEZ2D5.js","js/c-U2EDLKJF.js","js/c-MKPVJB4G.js","js/c-GXWKDUAA.js","js/c-64WKWH2U.js","js/c-CLQTJBNS.js","js/c-QIBIF6OM.js","js/c-R4CNQ2CI.js","js/c-ODURRIR5.js","js/c-QBUGV5FH.js","js/c-SY2NWQUD.js","js/c-QMF5BIOW.js","js/c-RZALPBTC.js","js/c-EZWL3BA2.js","js/c-F36OPJPM.js","js/c-3PK5SMOK.js","js/c-ALVCVUZD.js","js/c-EVKKGKRE.js","js/c-C2M377SE.js","js/c-2WTEND4A.js","js/c-JKMX6T46.js","js/c-FCTINF3N.js","js/c-O5TRMLKZ.js","js/c-EHFRFTLM.js","js/c-3T73TDQG.js","js/c-OTQH5KHG.js","js/c-2IM3GXD4.js","js/c-7C6QA63F.js","js/c-SYR2QDIG.js","js/c-SJUIOUOM.js","js/c-3W2STAS3.js","js/c-XQ2BKOBU.js","js/c-GMSNXUAT.js","js/c-KFGQJBUO.js","js/c-KP75RWK2.js","js/c-WAETGALA.js","js/c-BIEULVKJ.js","js/c-O5EPLITL.js","js/c-VSJVSJ54.js","js/c-6RHCCJCX.js","js/c-GKONNI35.js","js/c-R4OATWOD.js","js/c-UIXFEUNH.js","js/c-REHKC4HV.js","js/c-UWIPWYUX.js","js/c-6TPJN7OV.js","js/c-DZMONLY4.js","js/c-IIHLOUSG.js","js/c-7EP6UU7W.js","js/c-WJLTJNCS.js","js/c-BNNYF3JY.js","js/c-LQHET2XB.js","js/c-MEDGPHRN.js","js/c-OP6T2BTO.js","js/c-EJYDEH2N.js","js/c-H22XO6NW.js","js/c-PTW4BFYZ.js","js/c-YRO7MCRW.js","js/c-C7ZKAAI4.js","js/c-ESLGHVXB.js","js/c-SL5CW72D.js","js/c-VWCQYDYK.js","js/c-NWPHTVDZ.js","js/c-MDIPXODN.js","js/c-3H6LKOSF.js","js/c-HLGMXACY.js","js/c-BWO5B3XQ.js","js/c-3XSNOBEO.js","js/c-DVQ6RMOS.js","js/c-XXGQM575.js","js/c-SAX6W2CQ.js","js/c-N2S72JMB.js","js/c-4D37KPZQ.js","js/c-ADRD4KBD.js","js/c-FPEYEXDP.js","js/c-FTUAUB5L.js","js/c-JUQWSKQM.js","js/c-6FN4TXK2.js","js/c-YPY6ZWZ4.js","js/c-NL5PEUO4.js","js/c-UHZ3YXXG.js","js/app-6GDGEDFG.js","js/c-DZQDZXVO.js","js/c-3S4GTR7V.js","js/c-VTEO3LAI.js","js/c-ISA4NDR4.js","js/c-CWAYTNFF.js","js/c-G2XFIZS2.js","js/c-FLEG334R.js","js/c-QP3LOGY6.js","js/c-NBUJPGHA.js","js/c-EHSY4JA6.js","js/c-4EUG445U.js","js/c-MVNJGHRG.js","js/c-K6WMLVL6.js","js/c-MIB5W627.js","js/c-6O4G3XTV.js","js/c-KAQ32LQI.js","js/c-2SO6OBXH.js","js/c-2PN5FJ2H.js","js/c-NC76XUNJ.js","js/c-ON4BIQDN.js","js/c-Y5WNBPRE.js","js/c-E4HJCCSU.js","js/c-KTDQ3GYA.js","js/c-W55IJ7CB.js","js/c-TWKQELRT.js","js/c-IWA5VQUL.js","js/c-NAJTLEYT.js","js/c-S7MS4PEA.js","js/c-NSXAYXPC.js","js/c-HWO6N47Q.js","js/c-S6HE7U45.js","js/c-K3CBBAPW.js","js/c-6JXTN7IX.js","js/c-QY466KUD.js","js/c-JG5FYKFK.js","js/c-GV3FKSAK.js","js/c-ZHCQMO5N.js","js/c-QXULUDTG.js","assets/ui/a/logo.png","assets/logo.png","assets/pwa/icon-192.png","assets/pwa/badge-96.png"];
const SCOPE = new URL(self.registration.scope);

self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  let olds = [];
  const ready = (async () => {
    olds = (await caches.keys()).filter((k) => k.indexOf('grace-shell-') === 0);
    for (const k of olds) await caches.delete(k);
    await self.clients.claim();
  })();
  e.waitUntil(ready);
  /* 從舊版（攔截請求）升級：已開的視窗重新載入，改由網路取得新版頁面（不再經過 Service Worker）。
   *  不放進 waitUntil：導覽要等本版啟用完成，在 waitUntil 裡等導覽會互相卡住 */
  ready.then(async () => {
    if (!olds.length) return;
    const list = await self.clients.matchAll({ type: 'window' });
    for (const c of list) { try { const u = new URL(c.url); u.searchParams.set('v', BUILD.replace(/\D/g, '')); c.navigate(u.toString()).catch(() => {}); } catch (er) { /* 不支援 navigate：頁面自己的新版檢查會接手 */ } }
  }).catch(() => {});
});
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type === 'skip') self.skipWaiting();
  if (d.type === 'build' && e.ports && e.ports[0]) e.ports[0].postMessage({ type: 'build', build: BUILD });
});
/* 刻意沒有 fetch 處理器（見檔頭 v74.1） */

/* ── 推播 ── */
function idb() {
  return new Promise((ok, no) => { const q = indexedDB.open('grace-sw', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
}
async function kv(key, val) {
  const db = await idb();
  return new Promise((ok, no) => { const t = db.transaction('kv', val === undefined ? 'readonly' : 'readwrite'), s = t.objectStore('kv'), q = val === undefined ? s.get(key) : s.put(val, key); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
}
async function pull(cfg, extra) {
  const r = await fetch(cfg.gas, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: 'lms_push_pull', sid: cfg.sid, key: cfg.key }, extra || {})) });
  const j = await r.json();
  if (!j || !j.ok) throw new Error((j && j.error) || '取回失敗');
  return (j.data && j.data.items) || [];
}
const ICON = 'assets/pwa/icon-192.png?v=20261115', BADGE = 'assets/pwa/badge-96.png';
self.addEventListener('push', (e) => {
  e.waitUntil((async () => {
    let items = [];
    try { const cfg = await kv('push'); if (cfg && cfg.sid) items = await pull(cfg); } catch (er) { items = []; }
    /* iOS：每次推播都必須顯示通知；取不到內容時顯示一則通用通知（同一個 tag 會覆蓋） */
    if (!items.length) items = [{ id: 'generic', title: 'G.R.A.C.E 學院管理', body: '有新的通知，點開查看', url: '#/home/today', at: new Date().toISOString(), tag: 'grace-generic' }];
    for (const it of items) {
      await self.registration.showNotification(it.title || 'G.R.A.C.E 學院管理', { body: it.body || '', tag: it.tag || ('g:' + it.id).slice(0, 64), icon: ICON, badge: BADGE, timestamp: Date.parse(it.at) || Date.now(), data: { url: it.url || '#/home/today', at: it.at || '' } });
    }
    try { if (self.navigator.setAppBadge) { const n = (await self.registration.getNotifications()).length; if (n) await self.navigator.setAppBadge(n); } } catch (er) { /* ignore */ }
  })());
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const d = e.notification.data || {}, hash = /^#\//.test(d.url || '') ? d.url : '#/home/today', at = d.at || new Date().toISOString();
  e.waitUntil((async () => {
    try { if (self.navigator.clearAppBadge && !(await self.registration.getNotifications()).length) await self.navigator.clearAppBadge(); } catch (er) { /* ignore */ }
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const c = list.find((x) => x.url.indexOf(SCOPE.href) === 0);
    if (c) { try { await c.focus(); } catch (er) { /* ignore */ } c.postMessage({ type: 'push-open', hash, at }); return; }
    await self.clients.openWindow(SCOPE.href + '?pn=' + encodeURIComponent(at) + hash);
  })());
});
/* 推播服務換了訂閱（到期或重設）：以同一組 VAPID 公鑰重新訂閱，並用取回金鑰把新網址交給資料中心 */
self.addEventListener('pushsubscriptionchange', (e) => {
  e.waitUntil((async () => {
    const cfg = await kv('push'); if (!cfg || !cfg.pub) return;
    const key = Uint8Array.from(atob(cfg.pub.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - cfg.pub.length % 4) % 4)), (c) => c.charCodeAt(0));
    const sub = await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    await pull(cfg, { renew: { endpoint: sub.endpoint }, peek: true });
  })());
});
