#!/bin/bash
# Townly Up — ligar o «Continuar com o Google» através do Firebase.
# Pede os 3 valores da «firebaseConfig» da app Web (Firebase › Definições do projeto › As suas apps)
# e guarda-os no ficheiro .env desta pasta (o .env nunca vai para o GitHub).
cd "$(dirname "$0")" || exit 1
clear
echo "=============================================================="
echo " Townly Up · Continuar com o Google (Firebase)"
echo "=============================================================="
echo
echo " Copie os valores da «firebaseConfig» da sua app Web no Firebase:"
echo "   apiKey · authDomain · projectId"
echo
read -r -p " apiKey (começa por AIza): " KEY
KEY="$(echo "$KEY" | tr -d '[:space:]\"\x27,')"
read -r -p " authDomain (ex.: townly-up.firebaseapp.com): " DOMAIN
DOMAIN="$(echo "$DOMAIN" | tr -d '[:space:]\"\x27,')"
read -r -p " projectId (ex.: townly-up): " PROJECT
PROJECT="$(echo "$PROJECT" | tr -d '[:space:]\"\x27,')"
case "$KEY" in AIza*) ;; *) echo; echo " A apiKey não parece certa (deve começar por AIza). Nada foi alterado."; read -n 1 -s -r -p " Carregue numa tecla para fechar..."; exit 1;; esac
if [ -z "$DOMAIN" ] || [ -z "$PROJECT" ]; then echo; echo " Falta o authDomain ou o projectId. Nada foi alterado."; read -n 1 -s -r -p " Carregue numa tecla para fechar..."; exit 1; fi

touch .env && chmod 600 .env
grep -v -E '^(FIREBASE_API_KEY|FIREBASE_AUTH_DOMAIN|FIREBASE_PROJECT_ID)=' .env > .env.tmp 2>/dev/null || true
printf 'FIREBASE_API_KEY=%s\nFIREBASE_AUTH_DOMAIN=%s\nFIREBASE_PROJECT_ID=%s\n' "$KEY" "$DOMAIN" "$PROJECT" >> .env.tmp
mv .env.tmp .env && chmod 600 .env
grep -q '^\.env$' .gitignore 2>/dev/null || echo ".env" >> .gitignore
echo
echo " ✓ Guardado no ficheiro .env."
echo
echo " Agora feche a janela do servidor (iniciar.command) e abra-o outra vez."
echo " Depois, em http://localhost:8000/login, carregue em «Continuar com o Google»."
echo
read -n 1 -s -r -p " Carregue numa tecla para fechar..."
