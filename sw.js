/* 學院學習管理 Service Worker（v74.1 熱修）：只處理推播，不攔截任何請求
 *  v74.1：拿掉 fetch 處理器——iOS（Safari 與主畫面 App）頁面受「有 fetch 處理器」的 Service Worker 控制時，所有請求（含資料中心 script.google.com
 *         與其 302 轉到 script.googleusercontent.com）都先送進 Service Worker 行程再退回網路；Service Worker 行程被系統暫停／終止後，
 *         資料中心呼叫回「Load failed」或一直沒有回應（登入停在「正在向資料中心驗證」）。沒有 fetch 處理器 → 瀏覽器完全不經過 Service Worker
 *  不快取任何東西：上一版的靜態殼快取（grace-shell-*）在啟用時刪除
 *  新版：install 立即 skipWaiting、activate clients.claim；從有 fetch 處理器的舊版升級時（還有 grace-shell-* 快取）→ 已開的視窗重新載入一次，直接改用新版
 *  v67 主畫面 App：push 不帶內容 → 以取回金鑰（IndexedDB grace-sw/kv push）呼叫資料中心 lms_push_pull 取回通知顯示；點通知 → 開啟對應頁（#/…）
 */
const BUILD = '2026-12-04 21:35';
/* 本版靜態檔清單：不快取，只給 scripts/publish-copy.mjs 下次發布時保留本版檔案（GitHub Pages index.html 有 10 分鐘快取） */
const PRECACHE = ["index.html","app-9F30F512.css","assets/fonts/fonts-a8c2be54.css","js/c-KFB6OAPU.js","js/c-TMBOVTI3.js","js/c-KYAUJ4RG.js","js/c-LBXTESPH.js","js/c-4RRXNBQ2.js","js/c-VGAVHEHN.js","js/c-ZCJ4ZUJS.js","js/c-QTK3J42P.js","js/c-3AQTXYO5.js","js/c-BTVVNDBE.js","js/c-ZW5XA4OX.js","js/c-5KU6PRJO.js","js/c-P7AWK6X7.js","js/c-IKSZXZZY.js","js/c-J7KJCH6G.js","js/c-HXDWZSUY.js","js/c-DGH5YUGB.js","js/c-TQ2QHF57.js","js/c-27WL3DNT.js","js/c-NAL25CY6.js","js/c-YFPMUZQI.js","js/c-CUQUEIXA.js","js/c-J2KZTNGL.js","js/c-47JGDSO6.js","js/c-Z3YJFII2.js","js/c-IHRYW7E7.js","js/c-EAMXOJN5.js","js/c-CSOHET7R.js","js/c-HDFONWIT.js","js/c-EJS7YQUR.js","js/c-4OSNVAVL.js","js/c-MHY4Z7NW.js","js/c-ENPLG3IP.js","js/c-JFZLL5YS.js","js/c-6V2STZOT.js","js/c-QC436A3O.js","js/c-Y3U272PX.js","js/c-4JCJNOKH.js","js/c-TTYX5MH6.js","js/c-OFM5PSAR.js","js/c-B7LPQZJO.js","js/c-WPOZSIDX.js","js/c-UB6VQKYK.js","js/c-BBQFMF5W.js","js/c-Y32XKNWV.js","js/c-7FK3U554.js","js/c-U6PNY2XV.js","js/c-SYR2QDIG.js","js/c-SMG6TPMO.js","js/c-JXTXF2D5.js","js/c-VJDXC4FW.js","js/c-3I2QWUO6.js","js/c-3BJEJ5BB.js","js/c-ZHLBAHYV.js","js/c-5UEY4OGX.js","js/c-EIIPHPMH.js","js/c-GBHZR3DY.js","js/c-JHQ3CFO7.js","js/c-PBH6MXC3.js","js/c-MSJLD5OR.js","js/c-OZGH5B4J.js","js/c-5FWTHAWQ.js","js/c-VMALHW6H.js","js/c-LI5NTCVW.js","js/c-JA6IAHT5.js","js/c-2VFETFDJ.js","js/c-NHAAXIJB.js","js/c-2OS6XNJK.js","js/c-UL52BWMB.js","js/c-JKMX6T46.js","js/c-ASYR3AOT.js","js/c-WXGSZ3HD.js","js/c-F36OPJPM.js","js/c-SJUIOUOM.js","js/c-QU7UQSRK.js","js/c-MKPVJB4G.js","js/c-GXWKDUAA.js","js/c-C2R7BFYJ.js","js/c-32VIS6AN.js","js/c-GMSNXUAT.js","js/c-KFGQJBUO.js","js/c-3TDRJBWI.js","js/c-4V4X7A7E.js","js/c-NZ6Q2RAM.js","js/c-BUV7ON5U.js","js/c-BPALWOST.js","js/c-7ZREUNMS.js","js/c-DVDV4RDY.js","js/c-5QRLRBI2.js","js/c-G2FIYSGQ.js","js/c-F3AXLXWN.js","js/c-UWIPWYUX.js","js/c-Z4SSQ276.js","js/c-LGWNJDTS.js","js/c-IIHLOUSG.js","js/c-4PGVCHKA.js","js/c-WJLTJNCS.js","js/c-BC6TES4N.js","js/c-HD3FWYDR.js","js/c-OQ7RHR3D.js","js/c-ECIVFXZM.js","js/c-OPPKYZCN.js","js/c-PD6Z4POH.js","js/c-WNJWEOVK.js","js/c-7HPS4S57.js","js/c-QA7QWNN3.js","js/c-ESLGHVXB.js","js/c-SL5CW72D.js","js/c-X6NKSOZG.js","js/c-4LBSES5A.js","js/c-N6OD5QVX.js","js/c-3H6LKOSF.js","js/c-6OEMTBUT.js","js/c-BWO5B3XQ.js","js/c-UKNOFBJU.js","js/c-W6OLGK6M.js","js/c-W4D532KF.js","js/c-W5BQUGE2.js","js/c-E45Y5V7B.js","js/c-26OIU5DW.js","js/c-3MBWLNYX.js","js/c-FPEYEXDP.js","js/c-FTUAUB5L.js","js/c-SMUXEMEY.js","js/c-6FN4TXK2.js","js/c-YPY6ZWZ4.js","js/c-S7PU6XN6.js","js/c-6UK7HVHP.js","js/app-QDXXQT7J.js","js/c-DZQDZXVO.js","js/c-BMMNI4CA.js","js/c-7A3QIEV3.js","js/c-JXEVQHIJ.js","js/c-CWAYTNFF.js","js/c-IS2KMXMA.js","js/c-YGOPSYUM.js","js/c-7D323G76.js","js/c-VPUFCYDQ.js","js/c-EHSY4JA6.js","js/c-OSDTG7OL.js","js/c-JLAEOYDX.js","js/c-33XYX2H2.js","js/c-VF5RM6C2.js","js/c-6O4G3XTV.js","js/c-Z2IIKIEH.js","js/c-7ORA5TGV.js","js/c-RBUNWRWC.js","js/c-J6VSLZKE.js","js/c-2HUQUA4H.js","js/c-LUV3TZQA.js","js/c-L3LSM7UP.js","js/c-KTDQ3GYA.js","js/c-WE6B4G5L.js","js/c-Q6XFJMF3.js","js/c-ZJNE64NE.js","js/c-PLD33PZP.js","js/c-S7MS4PEA.js","js/c-QP2N2PFI.js","js/c-44BBFQOV.js","js/c-S6HE7U45.js","js/c-K3CBBAPW.js","js/c-6JXTN7IX.js","js/c-QY466KUD.js","js/c-JG5FYKFK.js","js/c-GV3FKSAK.js","js/c-ZHCQMO5N.js","js/c-QXULUDTG.js","assets/ui/a/logo.png","assets/logo.png","assets/pwa/icon-192.png","assets/pwa/badge-96.png"];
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
