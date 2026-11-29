/* 學院學習管理 Service Worker（v74.1 熱修）：只處理推播，不攔截任何請求
 *  v74.1：拿掉 fetch 處理器——iOS（Safari 與主畫面 App）頁面受「有 fetch 處理器」的 Service Worker 控制時，所有請求（含資料中心 script.google.com
 *         與其 302 轉到 script.googleusercontent.com）都先送進 Service Worker 行程再退回網路；Service Worker 行程被系統暫停／終止後，
 *         資料中心呼叫回「Load failed」或一直沒有回應（登入停在「正在向資料中心驗證」）。沒有 fetch 處理器 → 瀏覽器完全不經過 Service Worker
 *  不快取任何東西：上一版的靜態殼快取（grace-shell-*）在啟用時刪除
 *  新版：install 立即 skipWaiting、activate clients.claim；從有 fetch 處理器的舊版升級時（還有 grace-shell-* 快取）→ 已開的視窗重新載入一次，直接改用新版
 *  v67 主畫面 App：push 不帶內容 → 以取回金鑰（IndexedDB grace-sw/kv push）呼叫資料中心 lms_push_pull 取回通知顯示；點通知 → 開啟對應頁（#/…）
 */
const BUILD = '2026-11-29 12:10';
/* 本版靜態檔清單：不快取，只給 scripts/publish-copy.mjs 下次發布時保留本版檔案（GitHub Pages index.html 有 10 分鐘快取） */
const PRECACHE = ["index.html","app-57E77A45.css","js/c-AMTRAPLV.js","js/c-CB4MTHXM.js","js/c-TGS23B5C.js","js/c-X7ZXX6YW.js","js/c-KA2Q7OF6.js","js/c-6TEUBP6H.js","js/c-6SXO7BJF.js","js/c-HWDLKAAX.js","js/c-VHT3WWXZ.js","js/c-7HK2QCL4.js","js/c-A6EWWGHO.js","js/c-22TGF4V7.js","js/c-YA5S6TKC.js","js/c-UMNZ62GW.js","js/c-4RRXNBQ2.js","js/c-4QQLMRQC.js","js/c-JFIP55PG.js","js/c-WLEGR7GP.js","js/c-PP22SYTK.js","js/c-QDYVG5EP.js","js/c-PGJFJT3V.js","js/c-F4ZRE3AM.js","js/c-A5QIFFN6.js","js/c-7EKF4OCG.js","js/c-ZBWUG52C.js","js/c-UHYAWKKX.js","js/c-3AA7QFVR.js","js/c-GYAHRZLN.js","js/c-A4BMEQAI.js","js/c-TNUZHKI2.js","js/c-TFL5SWQU.js","js/c-TITNPGF5.js","js/c-JALI4D4E.js","js/c-EZPOLGKM.js","js/c-NSBLZOEO.js","js/c-KRNHRRZY.js","js/c-42JZLYUV.js","js/c-37NLHCJX.js","js/c-2NT2NETD.js","js/c-CYHLKAQY.js","js/c-PQALB4JX.js","js/c-SVVR3FHS.js","js/c-U2EDLKJF.js","js/c-MKPVJB4G.js","js/c-GXWKDUAA.js","js/c-JNYWF7WI.js","js/c-42A5OOPN.js","js/c-QIBIF6OM.js","js/c-TEY5QOPQ.js","js/c-EDJLUFPY.js","js/c-P56GRXXL.js","js/c-KJ6BZASW.js","js/c-OBKPMMCJ.js","js/c-C2BRTWIC.js","js/c-TY4XIH74.js","js/c-F36OPJPM.js","js/c-CVJWAH3E.js","js/c-ALVCVUZD.js","js/c-SQKX7TGE.js","js/c-RQBVU7TL.js","js/c-ZYU2WHHD.js","js/c-JKMX6T46.js","js/c-4HFTVO47.js","js/c-QS7OOWX6.js","js/c-52PL2IZH.js","js/c-KAKYYF62.js","js/c-C6EBNRCC.js","js/c-6Z3UQINC.js","js/c-OF5IOVRR.js","js/c-SYR2QDIG.js","js/c-SJUIOUOM.js","js/c-3W2STAS3.js","js/c-XQ2BKOBU.js","js/c-GMSNXUAT.js","js/c-KFGQJBUO.js","js/c-4WQS37QR.js","js/c-ID5LEZST.js","js/c-4QBTYVOK.js","js/c-ISECIHEH.js","js/c-WIM4FXBF.js","js/c-7ICTPA3G.js","js/c-QRC7BROH.js","js/c-3GOX5QM7.js","js/c-KFQIAUM3.js","js/c-DPC3ETQF.js","js/c-UWIPWYUX.js","js/c-CAQJYJLU.js","js/c-OYJJPBA7.js","js/c-IIHLOUSG.js","js/c-MG7NKZHS.js","js/c-WJLTJNCS.js","js/c-RPO6HC3K.js","js/c-LFVPU3IE.js","js/c-4BM4C54W.js","js/c-JAWZKA7S.js","js/c-7QRVPVZQ.js","js/c-LHJMVXLY.js","js/c-AYMOSBGH.js","js/c-YRO7MCRW.js","js/c-5WX7JMD6.js","js/c-ESLGHVXB.js","js/c-SL5CW72D.js","js/c-VWCQYDYK.js","js/c-NWPHTVDZ.js","js/c-RTHOLLNZ.js","js/c-3H6LKOSF.js","js/c-HLGMXACY.js","js/c-BWO5B3XQ.js","js/c-JY2UCTWW.js","js/c-ZZJSO4M4.js","js/c-S6IG3VZC.js","js/c-PPNXLBAU.js","js/c-PLSMGL4S.js","js/c-NC4T63OF.js","js/c-7KY3P75N.js","js/c-FPEYEXDP.js","js/c-FTUAUB5L.js","js/c-JUQWSKQM.js","js/c-6FN4TXK2.js","js/c-YPY6ZWZ4.js","js/c-D5UNBH5D.js","js/c-PY674E6T.js","js/app-LMCEEKPW.js","js/c-DZQDZXVO.js","js/c-3S4GTR7V.js","js/c-QCCUXSVW.js","js/c-ISA4NDR4.js","js/c-CWAYTNFF.js","js/c-G2XFIZS2.js","js/c-D2CME42F.js","js/c-BXLW4GZL.js","js/c-NBUJPGHA.js","js/c-EHSY4JA6.js","js/c-4EUG445U.js","js/c-MVNJGHRG.js","js/c-ZOMYADBH.js","js/c-PI3RPVDH.js","js/c-6O4G3XTV.js","js/c-KAQ32LQI.js","js/c-2SO6OBXH.js","js/c-2PN5FJ2H.js","js/c-NC76XUNJ.js","js/c-ON4BIQDN.js","js/c-Y5WNBPRE.js","js/c-E4HJCCSU.js","js/c-KTDQ3GYA.js","js/c-W55IJ7CB.js","js/c-TWKQELRT.js","js/c-IWA5VQUL.js","js/c-NAJTLEYT.js","js/c-S7MS4PEA.js","js/c-NSXAYXPC.js","js/c-HWO6N47Q.js","js/c-S6HE7U45.js","js/c-K3CBBAPW.js","js/c-6JXTN7IX.js","js/c-QY466KUD.js","js/c-JG5FYKFK.js","js/c-GV3FKSAK.js","js/c-ZHCQMO5N.js","js/c-QXULUDTG.js","assets/ui/a/logo.png","assets/logo.png","assets/pwa/icon-192.png","assets/pwa/badge-96.png"];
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
