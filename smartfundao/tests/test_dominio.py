"""Só cidadãos com email @epfundao.edu.pt podem criar conta ou entrar (as entidades não são afetadas)."""
from db import get_db
from test_flow import PASSWORD, app, client  # noqa: F401
from test_google import fb_post, fb_setup


def escola(app):
    app.config["CITIZEN_EMAIL_DOMAIN"] = "epfundao.edu.pt"


def form(email):
    return {"name": "Aluno Teste", "email": email, "password": "Palavra-passe-123", "confirm": "Palavra-passe-123",
            "password_confirm": "Palavra-passe-123", "district": "Castelo Branco", "municipality": "Fundão",
            "parish": "050411", "access": "cidadao", "terms": "1"}


def test_por_defeito_so_aceita_a_escola(monkeypatch, tmp_path):
    monkeypatch.delenv("CITIZEN_EMAIL_DOMAIN", raising=False)
    from app import create_app
    a = create_app({"TESTING": True, "DATABASE": str(tmp_path / "d.db"), "UPLOAD_FOLDER": str(tmp_path / "u")})
    assert a.config["CITIZEN_EMAIL_DOMAIN"] == "epfundao.edu.pt"


def test_registo_recusa_outros_emails(client, app):
    escola(app)
    html = client.post("/register", data=form("aluno@gmail.com")).get_data(as_text=True)
    assert "Só são aceites cidadãos com email terminado em @epfundao.edu.pt" in html
    with app.app_context():
        assert get_db().execute("SELECT 1 FROM users WHERE email = 'aluno@gmail.com'").fetchone() is None
    assert "(@epfundao.edu.pt)" in client.get("/register").get_data(as_text=True)


def test_login_de_cidadao_fora_da_escola_e_recusado_mas_entidades_entram(client, app):
    escola(app)
    html = client.post("/login", data={"email": "ana@teste.pt", "password": PASSWORD, "access": "cidadao"}).get_data(as_text=True)
    assert "Só são aceites cidadãos com email terminado em @epfundao.edu.pt" in html
    assert client.get("/citizen").status_code in (302, 401, 403)
    resp = client.post("/login", data={"email": "rui@teste.pt", "password": PASSWORD, "access": "entidade"})
    assert resp.status_code == 302                                   # a Câmara não é afetada


def test_cidadao_da_escola_entra(client, app):
    escola(app)
    from security import hash_password
    import services as sv
    with app.app_context():
        sv.create_user(get_db(), "Aluno", "aluno@epfundao.edu.pt", hash_password(PASSWORD))
    resp = client.post("/login", data={"email": "aluno@epfundao.edu.pt", "password": PASSWORD, "access": "cidadao"})
    assert resp.status_code == 302 and resp.headers["Location"].endswith("/citizen")


def test_google_so_aceita_contas_da_escola(client, app, monkeypatch):
    escola(app)
    assert 'data-hd="epfundao.edu.pt"' in client.get("/login").get_data(as_text=True)
    fb_setup(monkeypatch, email="fora@gmail.com", raw="g-fora")
    resp = fb_post(client)
    assert resp.status_code == 400 and "@epfundao.edu.pt" in resp.get_json()["error"]
    with app.app_context():
        assert get_db().execute("SELECT 1 FROM users WHERE email = 'fora@gmail.com'").fetchone() is None
    fb_setup(monkeypatch, email="aluno@epfundao.edu.pt", raw="g-aluno")
    resp = fb_post(client)
    assert resp.status_code == 200 and resp.get_json()["redirect"]
