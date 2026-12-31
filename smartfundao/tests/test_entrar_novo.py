"""Ecrã de entrar como na referência: email + palavra-passe, «Lembrar-me», «Esqueceu-se», Google e Apple."""
import re

import firebase_auth
import mailer
from db import get_db
from test_flow import PASSWORD, app, client  # noqa: F401
from test_google import fb_post


def test_entrar_tem_formulario_lembrar_esqueceu_google_e_apple(client, monkeypatch):
    monkeypatch.setenv("FIREBASE_API_KEY", "AIzaTeste")
    html = client.get("/login").get_data(as_text=True)
    assert 'name="password"' in html and 'name="remember"' in html and "Esqueceu-se da palavra-passe?" in html
    assert 'data-firebase-provider="google"' in html and 'data-firebase-provider="apple"' in html
    assert "hero-fundao-1" in html and "Criar conta" in html
    reg = client.get("/register").get_data(as_text=True)
    assert 'data-firebase-provider="apple"' in reg and 'name="password"' in reg


def test_lembrar_me_guarda_a_sessao(client):
    resp = client.post("/login", data={"email": "ana@teste.pt", "password": PASSWORD, "access": "cidadao", "remember": "1"})
    assert resp.status_code == 302
    cookie = resp.headers.get("Set-Cookie", "")
    assert "Expires=" in cookie                                    # sessão de 30 dias
    client.post("/logout")
    resp = client.post("/login", data={"email": "ana@teste.pt", "password": PASSWORD, "access": "cidadao"})
    assert "Expires=" not in resp.headers.get("Set-Cookie", "")     # sem «Lembrar-me»: só até fechar


def test_recuperar_palavra_passe_por_email(client, app, monkeypatch):
    sent = []
    monkeypatch.setattr(mailer, "send_async", lambda *a: sent.append(a))
    html = client.post("/recuperar", data={"email": "ninguem@teste.pt"}).get_data(as_text=True)
    assert "Veja o seu email" in html and not sent                 # a resposta não revela se há conta
    client.post("/recuperar", data={"email": "ana@teste.pt"})
    assert len(sent) == 1
    link = re.search(r"/recuperar/[\w.\-]+", sent[0][3]).group(0)
    page = client.get(link).get_data(as_text=True)
    assert "Palavra-passe nova" in page
    bad = client.post(link, data={"password": "curta", "confirm": "curta"}).get_data(as_text=True)
    assert "Palavra-passe nova" in bad
    resp = client.post(link, data={"password": "NovaPalavra2027", "confirm": "NovaPalavra2027"})
    assert resp.status_code == 302 and "/login" in resp.headers["Location"]
    assert client.get(link, follow_redirects=True).get_data(as_text=True).count("já foi usado") == 1   # só uma vez
    assert client.post("/login", data={"email": "ana@teste.pt", "password": "NovaPalavra2027", "access": "cidadao"}).status_code == 302


def test_link_falso_nao_funciona(client):
    html = client.get("/recuperar/isto-nao-e-um-token", follow_redirects=True).get_data(as_text=True)
    assert "não é válido" in html


def test_apple_cria_conta_de_municipe(client, app, monkeypatch):
    monkeypatch.setenv("FIREBASE_API_KEY", "AIzaTeste")
    monkeypatch.setenv("FIREBASE_AUTH_DOMAIN", "townly-up.firebaseapp.com")
    monkeypatch.setenv("FIREBASE_PROJECT_ID", "townly-up")
    user = {"localId": "ap-1", "email": "x7@privaterelay.appleid.com", "emailVerified": True,
            "providerUserInfo": [{"providerId": "apple.com", "rawId": "001234.apple", "email": "x7@privaterelay.appleid.com"}]}
    monkeypatch.setattr(firebase_auth, "lookup", lambda token, ssl_context=None: user)
    client.get("/login")
    resp = fb_post(client)
    assert resp.status_code == 200 and resp.get_json()["redirect"].endswith("/definicoes#concelho")
    with app.app_context():
        row = get_db().execute("SELECT provider FROM user_identities WHERE subject = '001234.apple'").fetchone()
        assert row["provider"] == "apple"
