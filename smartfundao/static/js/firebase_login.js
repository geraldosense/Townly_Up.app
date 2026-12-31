/* «Google» e «Apple» com o Firebase Authentication.
   Abre a janela do fornecedor (popup; se o navegador a bloquear, muda de página e volta), recebe o ID token
   e envia-o ao servidor, que o confirma junto da Google antes de iniciar a sessão. */
(function () {
  const buttons = [...document.querySelectorAll('[data-firebase-provider]')];
  if (!buttons.length) return;
  const SDK = 'https://www.gstatic.com/firebasejs/10.14.1/';
  const NAMES = { google: 'Google', apple: 'Apple' };
  let busy = false;

  const load = src => new Promise((ok, fail) => {
    if (document.querySelector(`script[src="${src}"]`)) return ok();
    const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = fail; document.head.append(s);
  });
  async function auth(config) {
    await load(SDK + 'firebase-app-compat.js');
    await load(SDK + 'firebase-auth-compat.js');
    if (!firebase.apps.length) firebase.initializeApp(config);
    const a = firebase.auth(); a.languageCode = 'pt';
    return a;
  }
  function providerFor(btn) {
    if (btn.dataset.firebaseProvider === 'apple') {
      const p = new firebase.auth.OAuthProvider('apple.com');
      p.addScope('email'); p.addScope('name');
      p.setCustomParameters({ locale: 'pt_PT' });
      return p;
    }
    const p = new firebase.auth.GoogleAuthProvider();
    const params = { prompt: 'select_account' };
    if (btn.dataset.hd) params.hd = btn.dataset.hd;        // o Google mostra só as contas da escola
    p.setCustomParameters(params);
    return p;
  }
  function setBusy(btn, on, text) {
    busy = on;
    const label = btn.querySelector('span:last-child');
    if (label && !label.dataset.original) label.dataset.original = label.textContent;
    btn.classList.toggle('is-busy', on); btn.setAttribute('aria-busy', String(on));
    if (label) label.textContent = text || label.dataset.original;
  }
  function fail(btn, msg) {
    setBusy(btn, false);
    if (window.Townly && Townly.toast) Townly.toast(msg); else console.warn(msg);
  }
  async function finish(btn, a, user) {
    setBusy(btn, true, 'A entrar…');
    const idToken = await user.getIdToken();
    const meta = document.querySelector('meta[name="csrf-token"]');
    const res = await fetch(btn.dataset.endpoint, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': meta ? meta.content : '' },
      body: JSON.stringify({ idToken }),
    });
    const data = await res.json().catch(() => ({}));
    a.signOut().catch(() => {});            // a sessão fica só no Townly Up
    if (!res.ok || !data.redirect) return fail(btn, data.error || 'Não foi possível entrar. Tente outra vez.');
    location.href = data.redirect;
  }

  buttons.forEach(btn => btn.addEventListener('click', async e => {
    e.preventDefault();
    if (busy) return;
    const name = NAMES[btn.dataset.firebaseProvider] || 'Google';
    setBusy(btn, true, 'A abrir…');
    let a;
    try { a = await auth(JSON.parse(btn.dataset.config)); } catch (err) { return fail(btn, 'Sem ligação à internet. Tente outra vez.'); }
    const provider = providerFor(btn);
    try {
      const r = await a.signInWithPopup(provider);
      await finish(btn, a, r.user);
    } catch (err) {
      const code = err && err.code || '';
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        try { sessionStorage.setItem('tu-fb-redirect', btn.dataset.firebaseProvider); } catch (x) {}
        return a.signInWithRedirect(provider);
      }
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request' || code === 'auth/user-cancelled') return setBusy(btn, false);
      if (code === 'auth/unauthorized-domain') return fail(btn, 'Este endereço não está autorizado no Firebase (Authentication › Definições › Domínios autorizados).');
      if (code === 'auth/operation-not-allowed') return fail(btn, `O início de sessão com a ${name === 'Apple' ? 'Apple' : 'Google'} ainda não está ativo no Firebase.`);
      if (code === 'auth/account-exists-with-different-credential') return fail(btn, 'Este email já tem conta com outro método. Entre com o método que usou da primeira vez.');
      fail(btn, `Não foi possível entrar com a conta ${name}. Tente outra vez.`);
    }
  }));

  // Regresso depois de «signInWithRedirect».
  let back = '';
  try { back = sessionStorage.getItem('tu-fb-redirect') || ''; sessionStorage.removeItem('tu-fb-redirect'); } catch (x) {}
  const btn = back && (buttons.find(b => b.dataset.firebaseProvider === back) || buttons[0]);
  if (btn) {
    setBusy(btn, true, 'A entrar…');
    auth(JSON.parse(btn.dataset.config))
      .then(a => a.getRedirectResult().then(r => r && r.user ? finish(btn, a, r.user) : setBusy(btn, false)))
      .catch(() => fail(btn, 'Não foi possível entrar. Tente outra vez.'));
  }
})();
