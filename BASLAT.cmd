@echo off
title Hava Teli
cd /d "%~dp0"
python sunucu.py
if errorlevel 1 pause
