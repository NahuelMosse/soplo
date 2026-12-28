/* pictures decoded off the main thread and handed over one per frame, so an upload never holds the scroll */
let line = Promise.resolve();
const get = async (name, n = 0) => {
  try { const r = await fetch(`img/${name}.webp${n ? '?' + n : ''}`); if (!r.ok) throw r; return await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none' }); }
  catch (e) { if (n > 2) throw e; await new Promise(ok => setTimeout(ok, 400 * (n + 1))); return get(name, n + 1); }
};
const frame = () => new Promise(ok => requestAnimationFrame(ok));
export function picture(name, use) {
  const got = get(name); got.catch(() => {});
  return line = line.then(async () => { const b = await got; await frame(); use(b); b.close(); await frame(); }).catch(() => {});
}
