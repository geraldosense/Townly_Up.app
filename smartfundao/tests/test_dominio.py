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


def test_por_defeito_aceita_qualquer_conta_google_mas_so_pelo_google(monkeypatch, tmp_path):
    monkeypatch.delenv("CITIZEN_EMAIL_DOMAIN", raising=False)
    monkeypatch.delenv("CITIZEN_GOOGLE_ONLY", raising=False)
    from app import create_app
    a = create_app({"TESTING": True, "DATABASE": str(tmp_path / "d.db"), "UPLOAD_FOLDER": str(tmp_path / "u")})
    assert a.config["CITIZEN_EMAIL_DOMAIN"] == "" and a.config["CITIZEN_GOOGLE_ONLY"]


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


def so_google(app):
    escola(app)
    app.config["CITIZEN_GOOGLE_ONLY"] = True


def test_so_google_criar_conta_nao_tem_formulario_nem_aceita_post(client, app):
    so_google(app)
    html = client.get("/register").get_data(as_text=True)
    assert "data-firebase-google" in html and "tu-auth-steps" in html and 'name="password"' not in html
    resp = client.post("/register", data=form("aluno@epfundao.edu.pt"))
    assert resp.status_code == 302
    with app.app_context():
        assert get_db().execute("SELECT 1 FROM users WHERE email = 'aluno@epfundao.edu.pt'").fetchone() is None
    html = client.get("/register?acesso=entidade").get_data(as_text=True)
    assert 'name="kind"' in html                                       # o pedido das entidades continua igual


def test_so_google_entrar_sem_palavra_passe_para_cidadaos(client, app):
    so_google(app)
    html = client.get("/login").get_data(as_text=True)
    assert 'name="password"' not in html and "data-firebase-google" in html and "@epfundao.edu.pt" in html
    assert 'name="password"' in client.get("/login?acesso=entidade").get_data(as_text=True)
    with app.app_context():
        import services as sv
        from security import hash_password
        sv.create_user(get_db(), "Aluno", "aluno@epfundao.edu.pt", hash_password(PASSWORD))
    html = client.post("/login", data={"email": "aluno@epfundao.edu.pt", "password": PASSWORD, "access": "cidadao"}).get_data(as_text=True)
    assert "Os cidadãos entram com a conta Google" in html
    assert client.post("/login", data={"email": "rui@teste.pt", "password": PASSWORD, "access": "entidade"}).status_code == 302


def test_so_google_conta_da_escola_entra_com_o_google(client, app, monkeypatch):
    so_google(app)
    client.get("/login")
    fb_setup(monkeypatch, email="aluno@epfundao.edu.pt", raw="g-aluno2")
    resp = fb_post(client)
    assert resp.status_code == 200 and resp.get_json()["redirect"].endswith("/definicoes#concelho")


def test_so_google_qualquer_conta_google_cria_conta(client, app, monkeypatch):
    app.config["CITIZEN_GOOGLE_ONLY"] = True
    app.config["CITIZEN_EMAIL_DOMAIN"] = ""
    html = client.get("/register").get_data(as_text=True)
    assert "Qualquer conta Google serve" in html and 'data-hd=""' in html
    fb_setup(monkeypatch, email="qualquer@gmail.com", raw="g-qualquer")
    resp = fb_post(client)
    assert resp.status_code == 200 and resp.get_json()["redirect"].endswith("/definicoes#concelho")
