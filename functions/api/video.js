// GET /api/video?url=<link>  (x-admin-password)  -> { kind, date:"YYYY-MM-DD", thumb, title }
//
// Saca la fecha de subida y la miniatura de un video de YouTube o de un clip de Medal
// (o de cualquier página que tenga etiquetas og:image / fecha de publicación).
// Si pones el secreto opcional YOUTUBE_API_KEY en Cloudflare, para YouTube usa la API oficial,
// que es más confiable; si no, lee la página del video.

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const isAdmin = (request, env) => !!env.ADMIN_PASSWORD && request.headers.get("x-admin-password") === env.ADMIN_PASSWORD;
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

export function ytId(v) {
  const m = String(v || "").match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([\w-]{11})/);
  return m ? m[1] : "";
}
const day = v => { const m = String(v || "").match(/^(\d{4}-\d{2}-\d{2})/); return m ? m[1] : ""; };
const fromMs = ms => { const n = Number(ms); if (!(n > 1e11 && n < 1e14)) return ""; return new Date(n).toISOString().slice(0, 10); };
const unesc = s => String(s || "").replace(/&amp;/g, "&").replace(/\\u0026/g, "&").replace(/\\\//g, "/");

// Lee etiquetas comunes de una página (sirve para Medal y para casi cualquier sitio de videos)
export function parsePage(html) {
  const meta = name => {
    const a = html.match(new RegExp(`<meta[^>]+(?:property|name|itemprop)=["']${name}["'][^>]*content=["']([^"']+)["']`, "i"))
           || html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name|itemprop)=["']${name}["']`, "i"));
    return a ? unesc(a[1]) : "";
  };
  let date = day(meta("uploadDate")) || day(meta("datePublished")) || day(meta("article:published_time")) || day(meta("og:video:release_date"));
  if (!date) {
    const k = html.match(/"(?:uploadDate|datePublished|publishDate|createdAt|created_at)"\s*:\s*"(\d{4}-\d{2}-\d{2})/);
    if (k) date = k[1];
  }
  if (!date) {
    const k = html.match(/"(?:createdTimestamp|created|uploadedAt|publishedAt)"\s*:\s*(\d{12,13})/);
    if (k) date = fromMs(k[1]);
  }
  const thumb = meta("og:image") || meta("twitter:image") || meta("thumbnailUrl");
  const title = meta("og:title") || meta("twitter:title");
  return { date, thumb: /^https:\/\//.test(thumb) ? thumb : "", title: title.slice(0, 120) };
}

// YouTube: la fecha viene como "uploadDate" o "publishDate" dentro de la página
export function parseYouTube(html) {
  for (const key of ['"uploadDate":"', '"publishDate":"', 'itemprop="uploadDate" content="', 'itemprop="datePublished" content="']) {
    const i = html.indexOf(key);
    if (i >= 0) { const d = day(html.slice(i + key.length, i + key.length + 10)); if (d) return d; }
  }
  return "";
}

export async function onRequestGet({ request, env }) {
  if (!isAdmin(request, env)) return json({ error: "Contraseña incorrecta." }, 401);
  const raw = new URL(request.url).searchParams.get("url") || "";
  let u;
  try { u = new URL(raw); } catch { return json({ error: "Link no válido." }, 400); }
  if (u.protocol !== "https:" && u.protocol !== "http:") return json({ error: "Link no válido." }, 400);
  const host = u.hostname.toLowerCase();

  const id = ytId(raw);
  if (id && /(^|\.)(youtube\.com|youtu\.be)$/.test(host)) {
    const thumb = `https://img.youtube.com/vi/${id}/mqdefault.jpg`;
    if (env.YOUTUBE_API_KEY) {
      try {
        const r = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${id}&key=${encodeURIComponent(env.YOUTUBE_API_KEY)}`);
        const d = await r.json();
        const sn = d.items && d.items[0] && d.items[0].snippet;
        if (sn) return json({ kind: "youtube", date: day(sn.publishedAt), thumb, title: String(sn.title || "").slice(0, 120) });
      } catch {}
    }
    try {
      const r = await fetch(`https://www.youtube.com/watch?v=${id}&hl=en`, { headers: { "user-agent": UA, "accept-language": "en-US,en;q=0.8", cookie: "CONSENT=YES+1; SOCS=CAI" } });
      const html = await r.text();
      return json({ kind: "youtube", date: parseYouTube(html), thumb, title: "" });
    } catch { return json({ kind: "youtube", date: "", thumb, title: "", error: "No se pudo leer YouTube." }); }
  }

  try {
    const r = await fetch(u.toString(), { headers: { "user-agent": UA, "accept-language": "en-US,en;q=0.8", accept: "text/html" }, redirect: "follow" });
    if (!r.ok) return json({ kind: "other", date: "", thumb: "", title: "", error: "La página respondió " + r.status + "." });
    const html = (await r.text()).slice(0, 1500000);
    return json({ kind: /(^|\.)medal\.tv$/.test(host) ? "medal" : "other", ...parsePage(html) });
  } catch { return json({ kind: "other", date: "", thumb: "", title: "", error: "No se pudo abrir el link." }); }
}
