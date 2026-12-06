/* Slimzy – toegangscode: zolang Slimzy nog niet af is, kom je er alleen in met een code.
   De code zelf staat nergens in de code: alleen een vingerafdruk (PBKDF2) wordt vergeleken.
   Let op: dit is een drempel voor toevallige bezoekers, geen echte beveiliging (alles draait in de browser). */
(() => {
  const HASH = 'cfcbe0bafc1c7529d3020e5f9828e1d44a66264151a80bdad5b64b10a07964e8', KEY = 'slimzy-toegang';
  const hex = buf => Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
  async function check(code) {
    if (!(window.crypto && crypto.subtle)) return false;
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode('slimzy-toegang'), iterations: 150000, hash: 'SHA-256' }, base, 256);
    return hex(bits) === HASH;
  }
  /* leerlingen die via de QR-code van de klas binnenkomen, hoeven de code niet te weten: zij zien alleen de les */
  const open = () => { if (/^#\/klas\/mee\//.test(location.hash)) return true; try { return localStorage.getItem(KEY) === HASH; } catch (e) { return false; } };
  const _init = App.init;
  App.init = function () {
    if (open()) return _init.call(this);
    const sp = document.getElementById('splash'); if (sp) sp.remove();
    const box = document.createElement('div');
    box.id = 'gate';
    box.innerHTML = `<form class="gate-in" autocomplete="off">
      <span class="gate-owl">${Art.owl('happy', 120)}</span>
      <b class="gate-logo">Slimzy</b>
      <p>Slimzy is nog in ontwikkeling. Vul de toegangscode in om verder te gaan.</p>
      <input class="field gate-code" type="password" placeholder="Toegangscode" aria-label="Toegangscode" autocapitalize="off" autocorrect="off" spellcheck="false">
      <button class="btn primary block gate-go" type="submit">Openen</button>
      <small class="gate-msg" aria-live="polite"></small></form>`;
    document.body.appendChild(box);
    const f = box.querySelector('form'), inp = box.querySelector('.gate-code'), msg = box.querySelector('.gate-msg'), go = box.querySelector('.gate-go');
    setTimeout(() => inp.focus(), 300);
    f.onsubmit = async e => {
      e.preventDefault(); if (!inp.value) return;
      go.disabled = true; msg.textContent = 'Even controleren…';
      let ok = false; try { ok = await check(inp.value); } catch (err) { }
      if (ok) {
        try { localStorage.setItem(KEY, HASH); } catch (err) { }
        box.classList.add('ok'); setTimeout(() => { box.remove(); _init.call(this); }, 350);
      } else {
        go.disabled = false; msg.textContent = 'Die code klopt niet. Probeer het nog eens.';
        f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); inp.select();
      }
    };
  };
})();
