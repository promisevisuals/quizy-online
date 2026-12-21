// Offline support: after one visit with internet, the app (code, pictures, fonts) is kept on the phone,
// so lessons, stories, times tables and handwriting keep working without data.
const CACHE = "quizy-offline-v2";
const SHELL = ["/"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

// The page tells us which files it already loaded before this helper was running, so they are saved too.
self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type !== "precache" || !Array.isArray(data.urls)) return;
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(
        data.urls.slice(0, 300).map((u) =>
          cache.match(u).then((hit) => hit || fetch(u, { credentials: "same-origin" }).then((res) => (res.ok ? cache.put(u, res) : null)).catch(() => null)),
        ),
      ),
    ),
  );
});

const FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];
const isStatic = (url) =>
  url.pathname.startsWith("/assets/") ||
  url.pathname.startsWith("/art/") ||
  url.pathname.startsWith("/icons/") ||
  /\.(?:js|css|webp|png|jpe?g|svg|gif|woff2?|ttf|json|mp3|ogg|wav)$/i.test(url.pathname);

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;
  if (!sameOrigin && !FONT_HOSTS.includes(url.hostname)) return;
  if (sameOrigin && (url.pathname.startsWith("/api/") || url.pathname.startsWith("/_"))) return;

  // Pages: try the network first so updates arrive; fall back to the saved copy when offline.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/"))),
    );
    return;
  }

  // Code, pictures and fonts: use the saved copy straight away, and refresh it in the background.
  if (!sameOrigin || isStatic(url)) {
    event.respondWith(
      caches.open(CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          const fresh = fetch(request)
            .then((response) => {
              if (response.ok || response.type === "opaque") cache.put(request, response.clone()).catch(() => {});
              return response;
            })
            .catch(() => cached);
          return cached || fresh;
        }),
      ),
    );
  }
});
