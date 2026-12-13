/* Slimzy – verhuizing van djangostoutenburg.github.io/Schooly naar slimzy.web.app.
   Op het oude adres: zodra het nieuwe adres online is, gaat iedereen daarheen, met de voortgang van dit apparaat mee
   (spelers zonder account bewaren alles alleen in de browser). Op het nieuwe adres: die voortgang hier neerzetten. */
(function () {
  const NIEUW = 'https://slimzy.web.app/';
  const oud = location.hostname === 'djangostoutenburg.github.io';
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64 = s => { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const pipe = async (u8, stream) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(stream)).arrayBuffer());

  if (oud) {
    /* pas doorsturen als het nieuwe adres echt werkt */
    const pagina = /beheer\.html/.test(location.pathname) ? 'beheer.html' : '';
    fetch(NIEUW + 'verhuis-ok.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(async ok => {
      if (!ok || !ok.ok) return;
      let mee = '';
      try {
        const keys = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(slimzy|schooly)/.test(k) && !/^slimzy_u_/.test(k)) keys[k] = localStorage.getItem(k); }
        if (Object.keys(keys).length && typeof CompressionStream !== 'undefined') {
          const z = b64(await pipe(new TextEncoder().encode(JSON.stringify(keys)), new CompressionStream('gzip')));
          if (z.length < 900000) mee = z;
        }
      } catch (e) { }
      const hash = location.hash && !/^#verhuis=/.test(location.hash) ? location.hash : '#/home';
      location.replace(NIEUW + pagina + (mee ? '#verhuis=' + mee + '&naar=' + encodeURIComponent(hash) : hash));
    }).catch(() => { });
    return;
  }

  /* nieuw adres: na de verhuizing een korte melding */
  if (sessionStorage.getItem('slimzy-verhuisd') === '1') {
    sessionStorage.removeItem('slimzy-verhuisd');
    addEventListener('load', () => setTimeout(() => { try { toast('Slimzy is verhuisd naar slimzy.web.app. Je voortgang is meegekomen.', 5000); } catch (e) { } }, 1500));
  }
  /* nieuw adres: meegekomen voortgang neerzetten (alleen als hier nog niets staat) */
  const m = /^#verhuis=([A-Za-z0-9_-]+)(?:&naar=(.*))?$/.exec(location.hash);
  if (!m || typeof DecompressionStream === 'undefined') return;
  const naar = m[2] ? decodeURIComponent(m[2]) : '#/home';
  history.replaceState(null, '', location.pathname + location.search + naar);
  window.SLIMZY_VERHUIS = (async () => {
    try {
      const keys = JSON.parse(new TextDecoder().decode(await pipe(unb64(m[1]), new DecompressionStream('gzip'))));
      let hier = null; try { hier = JSON.parse(localStorage.getItem('slimzy_v1') || 'null'); } catch (e) { }
      const leeg = !hier || !(hier.profiles || []).length;
      if (!leeg) return false;
      Object.entries(keys).forEach(([k, v]) => { if (/^(slimzy|schooly)/.test(k) && typeof v === 'string') localStorage.setItem(k, v); });
      sessionStorage.setItem('slimzy-verhuisd', '1');
      location.reload();
      return true;
    } catch (e) { return false; }
  })();
})();
