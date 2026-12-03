"""«Continuar com o Google» através do Firebase Authentication, sem bibliotecas extra no servidor.

Como funciona:
  1. Na página de entrar, o botão abre a janela do Google com o SDK do Firebase (no navegador).
  2. O Firebase devolve ao navegador um «ID token» da pessoa; o navegador envia-o para /entrar/google/firebase
     (POST, com o token CSRF do site).
  3. O servidor NÃO confia no token: pergunta à Google (Identity Toolkit, accounts:lookup, com a chave deste
     projeto Firebase) a quem pertence. Um token falso, expirado ou de outro projeto é recusado pela Google.
  4. Confirma que é uma conta Google com email confirmado e liga/cria a conta de munícipe (como antes).
     O identificador guardado é o da conta Google, por isso as contas já ligadas continuam a funcionar.

Configuração (variáveis de ambiente; são os valores públicos da «firebaseConfig» da app Web):
  FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN (ex.: townly-up.firebaseapp.com), FIREBASE_PROJECT_ID
"""
import json
import os
import urllib.error
import urllib.request

from google_auth import GoogleError

LOOKUP_URL = "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key="


def api_key():
    return os.environ.get("FIREBASE_API_KEY", "").strip()


def web_config():
    """A «firebaseConfig» para o navegador (só valores públicos), ou None se não estiver configurado."""
    cfg = {"apiKey": api_key(), "authDomain": os.environ.get("FIREBASE_AUTH_DOMAIN", "").strip(),
           "projectId": os.environ.get("FIREBASE_PROJECT_ID", "").strip()}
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


def user_info(user):
    """{sub, email, name} de uma conta Google com email confirmado."""
    google = next((p for p in (user.get("providerUserInfo") or []) if p.get("providerId") == "google.com"), None)
    if google is None or not google.get("rawId"):
        raise GoogleError("Use a opção «Continuar com o Google». Tente outra vez.")
    email = (user.get("email") or google.get("email") or "").strip().lower()
    if not email or user.get("emailVerified") is not True:
        raise GoogleError("A sua conta Google não tem um email confirmado. Confirme-o no Google ou crie conta com email.")
    name = user.get("displayName") or google.get("displayName") or email.split("@")[0]
    return {"sub": str(google["rawId"]), "email": email, "name": " ".join(str(name).split())[:100]}
