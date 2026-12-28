@echo off
cd /d "%~dp0"
npm run build
node start-db.ts
pause
