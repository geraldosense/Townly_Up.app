"""Alojamento na Vercel: a app usa /tmp para ficheiros temporários e cria a conta principal no arranque."""
import os

from db import get_db


def test_vercel_usa_tmp_e_cria_conta_principal(tmp_path, monkeypatch):
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("ADMIN_EMAIL", "principal@teste.pt")
    monkeypatch.setenv("ADMIN_PASSWORD", "Principal2026!")
    import app as app_module
    app = app_module.create_app({"TESTING": True, "DATABASE": str(tmp_path / "v.db"), "DATABASE_URL": None})
    assert app.instance_path.startswith("/tmp") and app.config["UPLOAD_FOLDER"].startswith("/tmp")
    assert app.config["SESSION_COOKIE_SECURE"] is True
    with app.app_context():
        row = get_db().execute("SELECT role FROM users WHERE email = 'principal@teste.pt'").fetchone()
        assert row is not None and row["role"] == "admin"
    # 2.º arranque: não duplica
    app2 = app_module.create_app({"TESTING": True, "DATABASE": str(tmp_path / "v.db"), "DATABASE_URL": None})
    with app2.app_context():
        assert get_db().execute("SELECT COUNT(*) FROM users WHERE email = 'principal@teste.pt'").fetchone()[0] == 1


def test_entrada_vercel_existe():
    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    assert os.path.exists(os.path.join(here, "api", "index.py"))
    assert os.path.exists(os.path.join(here, "vercel.json"))
