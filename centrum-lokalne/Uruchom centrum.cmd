@echo off
chcp 65001 >nul
title Centrum dowodzenia
where node >nul 2>nul
if errorlevel 1 (
  echo Brakuje programu Node.js. Pobierz wersję LTS ze strony https://nodejs.org
  echo Po instalacji uruchom ten plik ponownie.
  pause
  exit /b 1
)
node "%~dp0serwer.mjs"
if errorlevel 1 pause
