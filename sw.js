/* 學院學習管理 Service Worker（v74.1 熱修）：只處理推播，不攔截任何請求
 *  v74.1：拿掉 fetch 處理器——iOS（Safari 與主畫面 App）頁面受「有 fetch 處理器」的 Service Worker 控制時，所有請求（含資料中心 script.google.com
 *         與其 302 轉到 script.googleusercontent.com）都先送進 Service Worker 行程再退回網路；Service Worker 行程被系統暫停／終止後，
 *         資料中心呼叫回「Load failed」或一直沒有回應（登入停在「正在向資料中心驗證」）。沒有 fetch 處理器 → 瀏覽器完全不經過 Service Worker
 *  不快取任何東西：上一版的靜態殼快取（grace-shell-*）在啟用時刪除
 *  新版：install 立即 skipWaiting、activate clients.claim；從有 fetch 處理器的舊版升級時（還有 grace-shell-* 快取）→ 已開的視窗重新載入一次，直接改用新版
 *  v67 主畫面 App：push 不帶內容 → 以取回金鑰（IndexedDB grace-sw/kv push）呼叫資料中心 lms_push_pull 取回通知顯示；點通知 → 開啟對應頁（#/…）
 */
const BUILD = '2026-11-29 12:36';
/* 本版靜態檔清單：不快取，只給 scripts/publish-copy.mjs 下次發布時保留本版檔案（GitHub Pages index.html 有 10 分鐘快取） */
const PRECACHE = ["index.html","app-57E77A45.css","js/c-STA7T5AH.js","js/c-4CPAXY2O.js","js/c-LVV3MO6B.js","js/c-RKHJD7XA.js","js/c-KBE2UR4A.js","js/c-T6IWCHFP.js","js/c-6SXO7BJF.js","js/c-HWDLKAAX.js","js/c-7KFW3VW5.js","js/c-6FVYJNFK.js","js/c-A6EWWGHO.js","js/c-CXRSDM43.js","js/c-YA5S6TKC.js","js/c-NX2MWGYA.js","js/c-4RRXNBQ2.js","js/c-MTB4YT6H.js","js/c-JLZHZMSG.js","js/c-RGBWOSJ6.js","js/c-REPBAKIX.js","js/c-24VHCRM2.js","js/c-K36P5HXH.js","js/c-3KTNJJER.js","js/c-IGS7HOXK.js","js/c-7PJ24YMP.js","js/c-XYV4H44M.js","js/c-N7CVQ7OC.js","js/c-XM5VOJNS.js","js/c-WZN2JSIN.js","js/c-A4BMEQAI.js","js/c-YHXMAHNR.js","js/c-OBBLGCRD.js","js/c-3L7D2Y7W.js","js/c-W24CN43A.js","js/c-BAXGRAUZ.js","js/c-TYP42LI5.js","js/c-2NPELHDF.js","js/c-XM24XCOG.js","js/c-B3SBQYKL.js","js/c-A7DZN7TZ.js","js/c-CRE2Y5VM.js","js/c-RH4BAL7Y.js","js/c-IMTGJ2EV.js","js/c-U2EDLKJF.js","js/c-MKPVJB4G.js","js/c-GXWKDUAA.js","js/c-MRVVNBUW.js","js/c-ZDIMUF3C.js","js/c-QIBIF6OM.js","js/c-VPJWGEBV.js","js/c-SNIB2Y3M.js","js/c-JOBN4E7E.js","js/c-XR2LEIGP.js","js/c-JYC343YJ.js","js/c-GZHOQQVL.js","js/c-RNMBQUDJ.js","js/c-F36OPJPM.js","js/c-3CNZQGNM.js","js/c-ALVCVUZD.js","js/c-4Y5V7FTK.js","js/c-5KG7WTPB.js","js/c-WDUDWQN7.js","js/c-JKMX6T46.js","js/c-MXGNRXDQ.js","js/c-O5ZWTUC7.js","js/c-33Y3LJYM.js","js/c-ERXULW7Y.js","js/c-ECE35GWU.js","js/c-SFUS7UWM.js","js/c-5IZYJM3D.js","js/c-SYR2QDIG.js","js/c-SJUIOUOM.js","js/c-3W2STAS3.js","js/c-XQ2BKOBU.js","js/c-GMSNXUAT.js","js/c-KFGQJBUO.js","js/c-4WQS37QR.js","js/c-GDJVIPOB.js","js/c-WQXW4C65.js","js/c-7QFQOHEC.js","js/c-CO4IUOP6.js","js/c-NQ3RIML5.js","js/c-Q324O5XR.js","js/c-LJNQQRGR.js","js/c-2QDXTOE3.js","js/c-5BIKA5EB.js","js/c-UWIPWYUX.js","js/c-JCFQQ434.js","js/c-VBLWRRKK.js","js/c-IIHLOUSG.js","js/c-MYQZ2YOW.js","js/c-WJLTJNCS.js","js/c-KWJ3FAID.js","js/c-EV4DJCT4.js","js/c-ZWI5OD2J.js","js/c-MBXCNLQL.js","js/c-MRSBT56L.js","js/c-PGTSLNBS.js","js/c-AYMOSBGH.js","js/c-YRO7MCRW.js","js/c-5WX7JMD6.js","js/c-ESLGHVXB.js","js/c-SL5CW72D.js","js/c-VWCQYDYK.js","js/c-NWPHTVDZ.js","js/c-XGTQDGOW.js","js/c-3H6LKOSF.js","js/c-HLGMXACY.js","js/c-BWO5B3XQ.js","js/c-OYCXCMMA.js","js/c-HLANT6OD.js","js/c-QCCVKVKV.js","js/c-JI73A36R.js","js/c-7AXX6B23.js","js/c-KEBKUVFI.js","js/c-BRYMPQMI.js","js/c-FPEYEXDP.js","js/c-FTUAUB5L.js","js/c-JUQWSKQM.js","js/c-6FN4TXK2.js","js/c-YPY6ZWZ4.js","js/c-HEVYC262.js","js/c-CICKV2YI.js","js/app-FSUENJSS.js","js/c-DZQDZXVO.js","js/c-3S4GTR7V.js","js/c-2SKCXMFU.js","js/c-ISA4NDR4.js","js/c-CWAYTNFF.js","js/c-G2XFIZS2.js","js/c-5ZIDHFEL.js","js/c-5KNGOIP7.js","js/c-NBUJPGHA.js","js/c-EHSY4JA6.js","js/c-4EUG445U.js","js/c-MVNJGHRG.js","js/c-ZOMYADBH.js","js/c-CDURSRYG.js","js/c-6O4G3XTV.js","js/c-KAQ32LQI.js","js/c-2SO6OBXH.js","js/c-2PN5FJ2H.js","js/c-NC76XUNJ.js","js/c-ON4BIQDN.js","js/c-Y5WNBPRE.js","js/c-E4HJCCSU.js","js/c-KTDQ3GYA.js","js/c-W55IJ7CB.js","js/c-TWKQELRT.js","js/c-IWA5VQUL.js","js/c-NAJTLEYT.js","js/c-S7MS4PEA.js","js/c-NSXAYXPC.js","js/c-HWO6N47Q.js","js/c-S6HE7U45.js","js/c-K3CBBAPW.js","js/c-6JXTN7IX.js","js/c-QY466KUD.js","js/c-JG5FYKFK.js","js/c-GV3FKSAK.js","js/c-ZHCQMO5N.js","js/c-QXULUDTG.js","assets/ui/a/logo.png","assets/logo.png","assets/pwa/icon-192.png","assets/pwa/badge-96.png"];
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
