"""Ponto de entrada na Vercel: a app Flask inteira corre como uma função (Python).

A Vercel publica sozinha cada envio para o GitHub (cada push = nova versão com o seu próprio link).
Configuração (Vercel › Project › Settings › Environment Variables):
  DATABASE_URL    — criada sozinha ao ligar a base de dados Neon (separador «Storage»)
  SECRET_KEY      — texto aleatório e comprido (assina as sessões)
  ADMIN_EMAIL / ADMIN_PASSWORD — conta principal da Câmara, criada no 1.º arranque se não existir
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import create_app  # noqa: E402

app = create_app()
