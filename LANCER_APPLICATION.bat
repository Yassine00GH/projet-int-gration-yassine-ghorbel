@echo off
TITLE ARTISANAT - Lancement du Systeme
chcp 65001 >nul 2>&1

echo ============================================================
echo   ARTISANAT - Systeme de Gestion des Exportations
echo ============================================================
echo.

:: Verification rapide des dependances uniquement si manquantes
echo [1/3] Verification des dependances...
if not exist "node_modules" (
    echo  > Dependances racines manquantes. Installation en cours...
    call npm install --silent
)
if not exist "backend\node_modules" (
    echo  > Dependances backend manquantes. Installation en cours...
    cd backend
    call npm install --silent
    cd ..
)
if not exist "frontend\node_modules" (
    echo  > Dependances frontend manquantes. Installation en cours...
    cd frontend
    call npm install --silent
    cd ..
)
echo  > Dependances OK

:: Option seed uniquement si parametre --seed passe en argument
echo.
echo [2/3] Base de donnees...
if "%1"=="--seed" (
    echo  > Initialisation de la base de donnees...
    cd backend
    call npm run seed
    cd ..
    echo  > Base de donnees initialisee
) else (
    echo  > Demarrage sans reinitialiser la base
    echo    (utilisez : LANCER_APPLICATION.bat --seed pour reinitialiser)
)

:: Demarrage en fenetres separees pour plus de performances
echo.
echo [3/3] Demarrage des serveurs...
echo  > Backend  : http://localhost:3000
echo  > Frontend : http://localhost:5173
echo  > API Docs : http://localhost:3000/api-docs
echo.

start "ARTISANAT - Backend" cmd /k "cd /d "%~dp0backend" && npm run dev"
timeout /t 2 /nobreak >nul
start "ARTISANAT - Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo  > Les serveurs demarrent dans des fenetres separees.
echo  > Fermez les fenetres pour arreter l'application.
echo.
pause
