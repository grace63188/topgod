/* 學院學習管理 Service Worker（v74.1 熱修）：只處理推播，不攔截任何請求
 *  v74.1：拿掉 fetch 處理器——iOS（Safari 與主畫面 App）頁面受「有 fetch 處理器」的 Service Worker 控制時，所有請求（含資料中心 script.google.com
 *         與其 302 轉到 script.googleusercontent.com）都先送進 Service Worker 行程再退回網路；Service Worker 行程被系統暫停／終止後，
 *         資料中心呼叫回「Load failed」或一直沒有回應（登入停在「正在向資料中心驗證」）。沒有 fetch 處理器 → 瀏覽器完全不經過 Service Worker
 *  不快取任何東西：上一版的靜態殼快取（grace-shell-*）在啟用時刪除
 *  新版：install 立即 skipWaiting、activate clients.claim；從有 fetch 處理器的舊版升級時（還有 grace-shell-* 快取）→ 已開的視窗重新載入一次，直接改用新版
 *  v67 主畫面 App：push 不帶內容 → 以取回金鑰（IndexedDB grace-sw/kv push）呼叫資料中心 lms_push_pull 取回通知顯示；點通知 → 開啟對應頁（#/…）
 */
const BUILD = '2026-12-08 15:36';
/* 本版靜態檔清單：不快取，只給 scripts/publish-copy.mjs 下次發布時保留本版檔案（GitHub Pages index.html 有 10 分鐘快取） */
const PRECACHE = ["index.html","app-D51E97A8.css","assets/fonts/fonts-a8c2be54.css","js/c-SGJXMABU.js","js/c-EDEDF2CL.js","js/c-GQYDONOH.js","js/c-JNQRHCSZ.js","js/c-4RRXNBQ2.js","js/c-HMH6VI3C.js","js/c-WLK5SURE.js","js/c-WGSF2CWO.js","js/c-LSVFIZ4O.js","js/c-CQWCWNBV.js","js/c-YUOEV5DO.js","js/c-KBUKIRIJ.js","js/c-GDWUBAGS.js","js/c-MNG3CEJP.js","js/c-2ACLRVVX.js","js/c-WJVFX4DN.js","js/c-5QJT2YEQ.js","js/c-Z7NB3PZB.js","js/c-I7LBLBCA.js","js/c-NPH3BE33.js","js/c-BFK4KG3I.js","js/c-FTFRCUSM.js","js/c-LSPFOIDU.js","js/c-4TIOHMFP.js","js/c-6OHHJ2MS.js","js/c-2MARP6AZ.js","js/c-E5J4HOAL.js","js/c-4WZWNKXX.js","js/c-XXOGXZ2E.js","js/c-RV443AV3.js","js/c-TXDNHDPT.js","js/c-ELCY5IND.js","js/c-NFIQC5RH.js","js/c-HVSBGX7X.js","js/c-YZEP6M3Z.js","js/c-NPKB3BNA.js","js/c-MUFBIZX5.js","js/c-XEJJLEIV.js","js/c-ZOUDPEMI.js","js/c-7MKHKGCY.js","js/c-Q4R2VWUS.js","js/c-VDUR6ZEP.js","js/c-H2SKYHPU.js","js/c-BIDZ7GLM.js","js/c-UNMOZ4IS.js","js/c-VQ2U2GHG.js","js/c-ZOXLTYF5.js","js/c-CR43WXJ5.js","js/c-SYR2QDIG.js","js/c-47KGVRUP.js","js/c-4HB5MZ4V.js","js/c-DFMFKLBH.js","js/c-FIHHTFWQ.js","js/c-FDIOQXM4.js","js/c-ZPVIAI6P.js","js/c-MLTDBGBY.js","js/c-FO7G7BSU.js","js/c-GBHZR3DY.js","js/c-XZA3U3B3.js","js/c-U6JV6GKO.js","js/c-GZCVWY5L.js","js/c-NZDXNJQF.js","js/c-MGLBFBQK.js","js/c-NL5C6V5B.js","js/c-R5JZBLPV.js","js/c-7W2EE4ZU.js","js/c-UF6G4W2F.js","js/c-KTU6KRIW.js","js/c-27WAH3RZ.js","js/c-XS6ADGTZ.js","js/c-JKMX6T46.js","js/c-N5RSDRM7.js","js/c-NXYC3M7L.js","js/c-F36OPJPM.js","js/c-SJUIOUOM.js","js/c-QU7UQSRK.js","js/c-MKPVJB4G.js","js/c-GXWKDUAA.js","js/c-GGNDK4KS.js","js/c-32VIS6AN.js","js/c-GMSNXUAT.js","js/c-KFGQJBUO.js","js/c-WEJDTDFG.js","js/c-DXEQV4MK.js","js/c-IVXCUSJ6.js","js/c-52G2EU3H.js","js/c-U55RC67D.js","js/c-OG3C4DVA.js","js/c-JIZBOUVR.js","js/c-LIEE3YYV.js","js/c-43DIVU3P.js","js/c-L56MMPV3.js","js/c-UWIPWYUX.js","js/c-F7UQNGO6.js","js/c-ZV6V67YS.js","js/c-IIHLOUSG.js","js/c-ZUHCCF4V.js","js/c-WJLTJNCS.js","js/c-ADUDREC2.js","js/c-MUZB66RT.js","js/c-R3A73GFN.js","js/c-K5MHR5FP.js","js/c-VOTC2ZSG.js","js/c-UOSDTAO3.js","js/c-LHPDX4GV.js","js/c-4YY5LBKW.js","js/c-PSFJUHKU.js","js/c-ESLGHVXB.js","js/c-SL5CW72D.js","js/c-7G2AKYET.js","js/c-PL2W3VMX.js","js/c-7IU4ON2Y.js","js/c-3H6LKOSF.js","js/c-CPQ5KBX5.js","js/c-BWO5B3XQ.js","js/c-QNZNTY7J.js","js/c-W7H42A4F.js","js/c-MLAEYPII.js","js/c-PK55CUIO.js","js/c-R3OAE2JJ.js","js/c-RZ2ENZTK.js","js/c-ERS7ICOB.js","js/c-FPEYEXDP.js","js/c-TKQBCXTM.js","js/c-6WS2Z7UO.js","js/c-6FN4TXK2.js","js/c-YPY6ZWZ4.js","js/c-KFQSJSYQ.js","js/c-YMLGCLMY.js","js/app-ECP3YMDO.js","js/c-DZQDZXVO.js","js/c-XZAMFFXL.js","js/c-JNQTW3QH.js","js/c-J3CEDBC5.js","js/c-CWAYTNFF.js","js/c-JRV4CSTZ.js","js/c-25WL3M4J.js","js/c-RVAQ5TOG.js","js/c-SZVNKTK6.js","js/c-EHSY4JA6.js","js/c-NAZ3T2BC.js","js/c-SLIWIP4G.js","js/c-PIJAMVX6.js","js/c-6O4G3XTV.js","js/c-Z2IIKIEH.js","js/c-2PNSIXER.js","js/c-PL2GW4NP.js","js/c-SBM3274K.js","js/c-EXOSOOZA.js","js/c-WFFGQ3LW.js","js/c-RFWLPPKI.js","js/c-KTDQ3GYA.js","js/c-D23VDPCX.js","js/c-WQDT57UO.js","js/c-S5WZGQWT.js","js/c-OXKBAAOG.js","js/c-6KYSWXXL.js","js/c-S7MS4PEA.js","js/c-JW2UBWVK.js","js/c-44BBFQOV.js","js/c-VXW62DQX.js","js/c-FDDBAWIX.js","js/c-6JXTN7IX.js","js/c-QY466KUD.js","js/c-JG5FYKFK.js","js/c-GV3FKSAK.js","js/c-ZHCQMO5N.js","js/c-QXULUDTG.js","assets/ui/a/logo.png","assets/logo.png","assets/pwa/icon-192.png","assets/pwa/badge-96.png"];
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
