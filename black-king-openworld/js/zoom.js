// 平板瀏覽器會把快速連點、雙指張開當成放大網頁；這裡全部擋掉，萬一還是被放大就縮回來
const on = (n, f) => document.addEventListener(n, f, { passive: false, capture: true }), no = e => { if (e.cancelable) e.preventDefault(); };
for (const n of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) on(n, no);
on('touchmove', e => { if (e.touches.length > 1 || e.scale && e.scale !== 1) no(e); });
const T0 = new Map(); let last = -1e9;
on('touchstart', e => { for (const t of e.changedTouches) T0.set(t.identifier, [t.clientX, t.clientY, e.timeStamp]); });
on('touchcancel', e => { for (const t of e.changedTouches) T0.delete(t.identifier); });
on('touchend', e => {
  const quick = e.timeStamp - last < 500; last = e.timeStamp; for (const t of e.changedTouches) {
    const a = T0.get(t.identifier); T0.delete(t.identifier); if (!quick || !e.cancelable) continue; const el = t.target; if (el.closest?.('input,select,textarea')) continue; e.preventDefault();
    // 擋掉放大的同時瀏覽器也不會送出點擊，所以自己補一個，連按購買之類的才不會漏
    if (a && el.isConnected && Math.hypot(t.clientX - a[0], t.clientY - a[1]) < 12 && e.timeStamp - a[2] < 700) el.click?.();
  }
});
const vv = window.visualViewport, meta = document.querySelector('meta[name=viewport]'); let busy = 0;
vv?.addEventListener('resize', () => { if (busy || !meta || vv.scale < 1.02) return; busy = 1; const c = meta.content; setTimeout(() => { meta.content = c + ',minimum-scale=1'; setTimeout(() => { meta.content = c; scrollTo(0, 0); busy = 0; }, 120); }, 60); });
