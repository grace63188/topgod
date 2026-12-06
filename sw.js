/* 學院學習管理 Service Worker（v74.1 熱修）：只處理推播，不攔截任何請求
 *  v74.1：拿掉 fetch 處理器——iOS（Safari 與主畫面 App）頁面受「有 fetch 處理器」的 Service Worker 控制時，所有請求（含資料中心 script.google.com
 *         與其 302 轉到 script.googleusercontent.com）都先送進 Service Worker 行程再退回網路；Service Worker 行程被系統暫停／終止後，
 *         資料中心呼叫回「Load failed」或一直沒有回應（登入停在「正在向資料中心驗證」）。沒有 fetch 處理器 → 瀏覽器完全不經過 Service Worker
 *  不快取任何東西：上一版的靜態殼快取（grace-shell-*）在啟用時刪除
 *  新版：install 立即 skipWaiting、activate clients.claim；從有 fetch 處理器的舊版升級時（還有 grace-shell-* 快取）→ 已開的視窗重新載入一次，直接改用新版
 *  v67 主畫面 App：push 不帶內容 → 以取回金鑰（IndexedDB grace-sw/kv push）呼叫資料中心 lms_push_pull 取回通知顯示；點通知 → 開啟對應頁（#/…）
 */
const BUILD = '2026-12-06 12:56';
/* 本版靜態檔清單：不快取，只給 scripts/publish-copy.mjs 下次發布時保留本版檔案（GitHub Pages index.html 有 10 分鐘快取） */
const PRECACHE = ["index.html","app-891CFE23.css","assets/fonts/fonts-a8c2be54.css","js/c-7N47RTE4.js","js/c-Z7P5DPGT.js","js/c-CE6JKBO5.js","js/c-QY2QF7OE.js","js/c-4RRXNBQ2.js","js/c-3CL6EYFO.js","js/c-IEJRSFPC.js","js/c-LK3ZJMVJ.js","js/c-QOVFSNV7.js","js/c-ZYOBRVZ5.js","js/c-L5WWBYST.js","js/c-HHKZRYUI.js","js/c-JSWEPEMP.js","js/c-6WLQVO53.js","js/c-KMOXY2JH.js","js/c-ZC4LR27F.js","js/c-24V7X6Y2.js","js/c-ENZWPTBH.js","js/c-PT6CR5ZP.js","js/c-JQCE62LS.js","js/c-FORJNADL.js","js/c-PIOTNPEO.js","js/c-LSPFOIDU.js","js/c-GBMFTJER.js","js/c-ZYJLKSYY.js","js/c-RVADOHPA.js","js/c-MLJIJ6RM.js","js/c-5WHBAHKS.js","js/c-EIYS5HDZ.js","js/c-XOYYFWRP.js","js/c-M6UJYHOA.js","js/c-OVJKLXHG.js","js/c-YPL3MJNZ.js","js/c-RGDDJESF.js","js/c-XUYV6XZL.js","js/c-BRUZ435O.js","js/c-MLVIIEPD.js","js/c-7SA2AXPP.js","js/c-ORY4M6FR.js","js/c-YH2YGG6F.js","js/c-OPKWNU6H.js","js/c-GGSPG7JY.js","js/c-NIMX25ZJ.js","js/c-RRT6WZO6.js","js/c-R6OJP5AV.js","js/c-ZKQB4VIB.js","js/c-ZCPK6QSQ.js","js/c-UHDBXLCF.js","js/c-SYR2QDIG.js","js/c-PCVYCJSZ.js","js/c-JXTXF2D5.js","js/c-HMJGWL7F.js","js/c-IUOYR622.js","js/c-5VRVTAYC.js","js/c-HUQVPFFC.js","js/c-YSAV4DUC.js","js/c-5E2BXYW2.js","js/c-GBHZR3DY.js","js/c-SWAT7SJN.js","js/c-FXCOVH4W.js","js/c-BSZST2HP.js","js/c-2CHSMPYV.js","js/c-4EG4KGO5.js","js/c-VRAJWV5J.js","js/c-NMBTWAGE.js","js/c-HJILXG2P.js","js/c-RCD5BRBC.js","js/c-JDIXVVDQ.js","js/c-E5BEEBXC.js","js/c-IYDQEFSB.js","js/c-JKMX6T46.js","js/c-B25UUKTL.js","js/c-7OYM7GZY.js","js/c-F36OPJPM.js","js/c-SJUIOUOM.js","js/c-QU7UQSRK.js","js/c-MKPVJB4G.js","js/c-GXWKDUAA.js","js/c-IUF7ZODH.js","js/c-32VIS6AN.js","js/c-GMSNXUAT.js","js/c-KFGQJBUO.js","js/c-CBO3WHU3.js","js/c-QRVHUOKI.js","js/c-Y447Y7OD.js","js/c-P4VMU6ZN.js","js/c-KBTPQ3CK.js","js/c-7RIAKKFP.js","js/c-AXFD6EIH.js","js/c-DGUJITPK.js","js/c-Q37XCNHG.js","js/c-OTB5HRH4.js","js/c-UWIPWYUX.js","js/c-TR346SMG.js","js/c-6US4WWP3.js","js/c-IIHLOUSG.js","js/c-7V5YMP5Z.js","js/c-WJLTJNCS.js","js/c-PHEAICXT.js","js/c-653FAAHA.js","js/c-CSCGBA5J.js","js/c-KVVDIL3H.js","js/c-TRTIWAVZ.js","js/c-KF6VJLKI.js","js/c-MABSNG6W.js","js/c-IPYOCVWZ.js","js/c-XCORJ5QD.js","js/c-ESLGHVXB.js","js/c-SL5CW72D.js","js/c-5FO6I25M.js","js/c-JCE5PKDA.js","js/c-5AI6A6RG.js","js/c-3H6LKOSF.js","js/c-L6NXMS6D.js","js/c-BWO5B3XQ.js","js/c-AAXTQ57W.js","js/c-BDKJVBIJ.js","js/c-ILOPXXQA.js","js/c-IARVEVYR.js","js/c-FWKB42TL.js","js/c-2TJOKC75.js","js/c-PDJPFYYG.js","js/c-FPEYEXDP.js","js/c-TKQBCXTM.js","js/c-JJNRHS5V.js","js/c-6FN4TXK2.js","js/c-YPY6ZWZ4.js","js/c-J4EDLAAZ.js","js/c-SXLQZ5LO.js","js/app-YYVWSLD5.js","js/c-DZQDZXVO.js","js/c-TBJ45DZR.js","js/c-MVVNYW4U.js","js/c-H36RT4MJ.js","js/c-CWAYTNFF.js","js/c-YTHE6R3L.js","js/c-7YPISWPA.js","js/c-QZTXANCS.js","js/c-PSVJFJNJ.js","js/c-EHSY4JA6.js","js/c-OSDTG7OL.js","js/c-2ZQ6VVEQ.js","js/c-VSSY5OMF.js","js/c-6O4G3XTV.js","js/c-Z2IIKIEH.js","js/c-ZCBH7QOH.js","js/c-4YCLR7SK.js","js/c-OLMSAN5Y.js","js/c-JKUULWEH.js","js/c-D2G3U25A.js","js/c-ZPFVASJR.js","js/c-KTDQ3GYA.js","js/c-HVFE5TE5.js","js/c-3WOBRN35.js","js/c-6VI72SVS.js","js/c-4MZKLRZY.js","js/c-D5MZMWM3.js","js/c-S7MS4PEA.js","js/c-ARBHZWJL.js","js/c-44BBFQOV.js","js/c-FBIRIKZE.js","js/c-TGY4XIQ7.js","js/c-6JXTN7IX.js","js/c-QY466KUD.js","js/c-JG5FYKFK.js","js/c-GV3FKSAK.js","js/c-ZHCQMO5N.js","js/c-QXULUDTG.js","assets/ui/a/logo.png","assets/logo.png","assets/pwa/icon-192.png","assets/pwa/badge-96.png"];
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
