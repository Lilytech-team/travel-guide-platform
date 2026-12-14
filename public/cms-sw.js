// Service worker của Toplist CMS (phạm vi /admin).
// Không lưu dữ liệu quản trị vào bộ nhớ đệm: mọi yêu cầu vẫn đi thẳng lên máy chủ,
// chỉ khi mất mạng mới trả trang báo ngoại tuyến cho lượt mở trang.
const OFFLINE_HTML = `<!doctype html><html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Toplist CMS</title>
<style>body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;font-family:system-ui,sans-serif;background:#f7f7f7;color:rgba(0,0,0,.87);text-align:center;padding:24px}
img{width:72px;height:72px;border-radius:16px}button{height:44px;padding:0 20px;border:0;border-radius:12px;background:#2563eb;color:#fff;font-size:15px}</style></head>
<body><img src="/cms/icon-192.png" alt=""><h1 style="font-size:20px;margin:8px 0 0">Không có kết nối mạng</h1>
<p style="margin:0;color:rgba(0,0,0,.6)">Kiểm tra kết nối rồi thử lại.</p>
<button onclick="location.reload()">Thử lại</button></body></html>`;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request).catch(
      () => new Response(OFFLINE_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } }),
    ),
  );
});
