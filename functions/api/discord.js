// /api/discord  -> avisa en un canal de Discord cuando se acepta un récord
//
// Usa un webhook de Discord guardado como secreto "DISCORD_WEBHOOK" en Cloudflare
// (Servidor de Discord > Editar canal > Integraciones > Webhooks > Nuevo webhook > Copiar URL).
//
//   POST (header x-admin-password) { text, video }  -> manda el mensaje
//   POST (header x-admin-password) { test:true }     -> manda un mensaje de prueba
//   { channel:"changelog", ... } el changelog lo manda:
//      1) el bot (DISCORD_BOT_TOKEN) en el canal DISCORD_CHANGELOG_CHANNEL_ID, si pusiste esa variable
//      2) si no, el webhook DISCORD_CHANGELOG_WEBHOOK, y si tampoco está, el mismo DISCORD_WEBHOOK

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const isAdmin = (request, env) => !!env.ADMIN_PASSWORD && request.headers.get("x-admin-password") === env.ADMIN_PASSWORD;

export async function onRequestPost({ request, env }) {
  if (!isAdmin(request, env)) return json({ error: "Contraseña incorrecta." }, 401);
  let b;
  try { b = await request.json(); } catch { return json({ error: "Datos no válidos." }, 400); }
  // El changelog puede ir a otro canal (secreto opcional DISCORD_CHANGELOG_WEBHOOK)
  const isLog = b.channel === "changelog";
  const botCh = String(env.DISCORD_CHANGELOG_CHANNEL_ID || "").trim(), botTok = String(env.DISCORD_BOT_TOKEN || "").trim();
  const useBot = isLog && botTok && /^\d{5,25}$/.test(botCh);
  const hook = String((isLog && env.DISCORD_CHANGELOG_WEBHOOK) || env.DISCORD_WEBHOOK || "").trim();
  if (!useBot && !/^https:\/\/(?:\w+\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(hook))
    return json({ error: "Falta el secreto DISCORD_WEBHOOK en Cloudflare (o el link no es de un webhook de Discord)." }, 400);
  let content;
  if (b.test && isLog) content = "✅ Mensaje de prueba: los cambios del changelog van a salir en este canal.";
  else if (b.test) content = "✅ Mensaje de prueba: los récords aceptados en la demonlist van a salir en este canal.";
  else {
    content = isLog ? String(b.text || "").replace(/[\u0000-\u0009\u000b-\u001f]/g, " ").trim().slice(0, 1900)
      : String(b.text || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, 400);
    if (!content) return json({ error: "Mensaje vacío." }, 400);
    let host = "";
    const video = String(b.video || "").trim().slice(0, 200);
    try { const u = new URL(video); if (u.protocol === "https:" || u.protocol === "http:") host = u.hostname.toLowerCase(); } catch {}
    if (/(^|\.)(youtube\.com|youtu\.be|medal\.tv)$/.test(host)) content += "\n" + video;
  }
  // allowed_mentions vacío: nadie puede usar @everyone o menciones desde un nombre
  const body = JSON.stringify({ content, allowed_mentions: { parse: [] } });
  if (useBot) {
    const r = await fetch(`https://discord.com/api/v10/channels/${botCh}/messages`, { method: "POST", headers: { "content-type": "application/json", authorization: "Bot " + botTok, "user-agent": "DemonListSV (pages.dev, 1.1)" }, body });
    if (!r.ok) return json({ error: r.status === 403 ? "El bot no tiene permiso para escribir en ese canal (Ver canal y Enviar mensajes)." : r.status === 404 ? "No se encontró el canal. Revisa DISCORD_CHANGELOG_CHANNEL_ID." : r.status === 401 ? "El token del bot no es válido." : "Discord respondió con error " + r.status + "." }, 502);
    return json({ ok: true, via: "bot" });
  }
  const r = await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body });
  if (!r.ok) return json({ error: "Discord respondió con error " + r.status + ". Revisa que el webhook siga existiendo." }, 502);
  return json({ ok: true });
}
