/* «Continuar com o Google» com o Firebase Authentication.
   Abre a janela do Google (popup; se o navegador a bloquear, muda de página e volta), recebe o ID token
   e envia-o ao servidor, que o confirma junto da Google antes de iniciar a sessão. */
(function () {
  const btn = document.querySelector('[data-firebase-google]');
  if (!btn) return;
  const SDK = 'https://www.gstatic.com/firebasejs/10.14.1/';
  const label = btn.querySelector('span');
  const original = label ? label.textContent : '';
  let busy = false;

  const load = src => new Promise((ok, fail) => {
    if (document.querySelector(`script[src="${src}"]`)) return ok();
    const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = fail; document.head.append(s);
  });
  async function auth() {
    await load(SDK + 'firebase-app-compat.js');
    await load(SDK + 'firebase-auth-compat.js');
    if (!firebase.apps.length) firebase.initializeApp(JSON.parse(btn.dataset.config));
    const a = firebase.auth(); a.languageCode = 'pt';
    return a;
  }
  function setBusy(on, text) {
    busy = on; btn.classList.toggle('is-busy', on); btn.setAttribute('aria-busy', String(on));
    if (label) label.textContent = text || original;
  }
  function fail(msg) {
    setBusy(false);
    if (window.Townly && Townly.toast) Townly.toast(msg);
  }
  async function finish(a, user) {
    setBusy(true, 'A entrar…');
    const idToken = await user.getIdToken();
    const meta = document.querySelector('meta[name="csrf-token"]');
    const res = await fetch(btn.dataset.endpoint, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': meta ? meta.content : '' },
      body: JSON.stringify({ idToken }),
    });
    const data = await res.json().catch(() => ({}));
    a.signOut().catch(() => {});            // a sessão fica só no Townly Up
    if (!res.ok || !data.redirect) return fail(data.error || 'Não foi possível entrar com o Google. Tente outra vez.');
    location.href = data.redirect;
  }

  btn.addEventListener('click', async e => {
    e.preventDefault();
    if (busy) return;
    setBusy(true, 'A abrir o Google…');
    let a;
    try { a = await auth(); } catch (err) { return fail('Sem ligação à internet. Tente outra vez.'); }
    const provider = new firebase.auth.GoogleAuthProvider();
    const params = { prompt: 'select_account' };
    if (btn.dataset.hd) params.hd = btn.dataset.hd;        // o Google mostra só as contas da escola
    provider.setCustomParameters(params);
    try {
      const r = await a.signInWithPopup(provider);
      await finish(a, r.user);
    } catch (err) {
      const code = err && err.code || '';
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        try { sessionStorage.setItem('tu-fb-redirect', '1'); } catch (x) {}
        return a.signInWithRedirect(provider);
      }
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return setBusy(false);
      if (code === 'auth/unauthorized-domain') return fail('Este endereço não está autorizado no Firebase (Authentication › Definições › Domínios autorizados).');
      fail('Não foi possível entrar com o Google. Tente outra vez.');
    }
  });

  // Regresso depois de «signInWithRedirect».
  let back = false;
  try { back = sessionStorage.getItem('tu-fb-redirect') === '1'; sessionStorage.removeItem('tu-fb-redirect'); } catch (x) {}
  if (back) {
    setBusy(true, 'A entrar…');
    auth().then(a => a.getRedirectResult().then(r => r && r.user ? finish(a, r.user) : setBusy(false)))
          .catch(() => fail('Não foi possível entrar com o Google. Tente outra vez.'));
  }
})();
