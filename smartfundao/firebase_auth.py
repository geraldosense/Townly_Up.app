"""«Continuar com o Google» através do Firebase Authentication, sem bibliotecas extra no servidor.

Como funciona:
  1. Na página de entrar, o botão abre a janela do Google com o SDK do Firebase (no navegador).
  2. O Firebase devolve ao navegador um «ID token» da pessoa; o navegador envia-o para /entrar/google/firebase
     (POST, com o token CSRF do site).
  3. O servidor NÃO confia no token: pergunta à Google (Identity Toolkit, accounts:lookup, com a chave deste
     projeto Firebase) a quem pertence. Um token falso, expirado ou de outro projeto é recusado pela Google.
  4. Confirma que é uma conta Google com email confirmado e liga/cria a conta de munícipe (como antes).
     O identificador guardado é o da conta Google, por isso as contas já ligadas continuam a funcionar.

Configuração: os valores públicos da «firebaseConfig» da app Web «Townly Up» (projeto townly-up-59bb7) já vêm
abaixo, em DEFAULTS. Não são segredos: o Google mostra-os a qualquer navegador; a segurança vem dos «domínios
autorizados» do Firebase e da confirmação do token feita aqui no servidor.
Para usar outro projeto, defina FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN e FIREBASE_PROJECT_ID (no .env ou na
Vercel). Uma variável definida mas vazia desliga o Firebase.
"""
import json
import os
import urllib.error
import urllib.request

from google_auth import GoogleError

LOOKUP_URL = "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key="


DEFAULTS = {
    "FIREBASE_API_KEY": "AIzaSyAQSP_9zq4WnEEgIzagAaHShH4Ha4cZXFk",
    "FIREBASE_AUTH_DOMAIN": "townly-up-59bb7.firebaseapp.com",
    "FIREBASE_PROJECT_ID": "townly-up-59bb7",
}


def _setting(name):
    value = os.environ.get(name)
    return (DEFAULTS[name] if value is None else value).strip()


def api_key():
    return _setting("FIREBASE_API_KEY")


def web_config():
    """A «firebaseConfig» para o navegador (só valores públicos), ou None se não estiver configurado."""
    cfg = {"apiKey": api_key(), "authDomain": _setting("FIREBASE_AUTH_DOMAIN"),
           "projectId": _setting("FIREBASE_PROJECT_ID")}
    return cfg if all(cfg.values()) else None


def configured():
    return web_config() is not None


def lookup(id_token, ssl_context=None):
    """Pergunta à Google a quem pertence o ID token. Devolve o utilizador do Firebase (dict)."""
    body = json.dumps({"idToken": id_token}).encode()
    req = urllib.request.Request(LOOKUP_URL + api_key(), data=body, method="POST",
                                 headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=15, context=ssl_context) as resp:
            data = json.loads(resp.read().decode())
    except urllib.error.HTTPError:
        raise GoogleError("O pedido ao Google expirou. Tente outra vez.")
    except Exception:
        raise GoogleError("Não foi possível falar com o Google. Tente outra vez daqui a pouco.")
    users = data.get("users") if isinstance(data, dict) else None
    if not users:
        raise GoogleError("O Google não devolveu a sua conta. Tente outra vez.")
    return users[0]


PROVIDERS = {"google.com": "google", "apple.com": "apple"}
PROVIDER_NAMES = {"google": "Google", "apple": "Apple"}


def user_info(user):
    """{provider, sub, email, name} de uma conta Google ou Apple com email confirmado."""
    linked = next((p for p in (user.get("providerUserInfo") or []) if p.get("providerId") in PROVIDERS), None)
    if linked is None or not linked.get("rawId"):
        raise GoogleError("Use a opção «Google» ou «Apple». Tente outra vez.")
    provider = PROVIDERS[linked["providerId"]]
    label = PROVIDER_NAMES[provider]
    email = (user.get("email") or linked.get("email") or "").strip().lower()
    if not email or user.get("emailVerified") is not True:
        raise GoogleError(f"A sua conta {label} não tem um email confirmado. Confirme-o ou crie conta com email.")
    name = user.get("displayName") or linked.get("displayName") or email.split("@")[0]
    return {"provider": provider, "sub": str(linked["rawId"]), "email": email, "name": " ".join(str(name).split())[:100]}
