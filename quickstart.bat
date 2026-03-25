@echo off
REM 🚀 CreatorChain Quick Start Script for Windows
REM This script helps you set up and test the license flow

cls
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║      🚀 CreatorChain License System Quick Start (Windows)  ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

echo 📋 PREREQUISITES CHECK:
echo ────────────────────────

REM Check Node.js
where node >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo ✅ Node.js: !NODE_VERSION!
) else (
    echo ❌ Node.js not found! Install from https://nodejs.org/
    pause
    exit /b 1
)

REM Check npm
where npm >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
    echo ✅ npm: !NPM_VERSION!
) else (
    echo ❌ npm not found!
    pause
    exit /b 1
)

echo.
echo 📦 INSTALLING DEPENDENCIES:
echo ────────────────────────────
echo.
echo Installing backend dependencies...
cd backend
call npm install
cd ..

echo.
echo Installing frontend dependencies...
cd frontend
call npm install
cd ..

echo.
echo ✅ Dependencies installed
echo.

echo ⛓️  GANACHE SETUP:
echo ────────────────
echo.
echo 1. Open Ganache app (Download from https://trufflesuite.com/ganache/)
echo.
echo 2. Create new workspace:
echo    - Name: CreatorChain
echo    - RPC: http://127.0.0.1:8545
echo    - Chain ID: 5777
echo.
echo 3. Open Ganache and go to "Accounts" tab
echo    Copy Account 1:
echo    - Address: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
echo    - Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb476c6b8d8d3eb50007040b6cd48
echo.
echo 4. In MetaMask:
echo    - Click Network → Add Network
echo    - Network name: Ganache
echo    - RPC URL: http://127.0.0.1:8545
echo    - Chain ID: 5777
echo    - Save
echo.
echo 5. Import account:
echo    - Account Icon → Import Account
echo    - Paste private key above
echo    - Verify balance shows ~99.9 ETH
echo.

echo 🔧 DEPLOYING SMART CONTRACT:
echo ────────────────────────────
echo.

set /p start="✋ Have you started Ganache and completed MetaMask setup? (y/n) "

if /i "%start%"=="y" (
    echo.
    echo 🚀 Deploying ContentLicense contract...
    echo.
    
    cd backend
    call npx hardhat run scripts/deploy.js --network ganache
    
    if %ERRORLEVEL% EQU 0 (
        echo.
        echo ✅ Contract deployed successfully!
    ) else (
        echo.
        echo ❌ Deployment failed. Make sure Ganache is running on http://127.0.0.1:8545
        echo    and hardhat.config.js has ganache network configured
        pause
        cd ..
        exit /b 1
    )
    cd ..
) else (
    echo.
    echo ⏸️  Skipping contract deployment. Start Ganache first!
    echo.
)

echo.
echo 🎬 STARTING SERVERS:
echo ───────────────────
echo.
echo 📌 Open TWO new terminal windows:
echo.
echo Terminal 1 (Backend):
echo   cd backend
echo   npm start
echo.
echo Terminal 2 (Frontend):
echo   cd frontend
echo   npm run dev
echo.
echo Your app will open at: http://localhost:5173
echo.

echo 🧪 TESTING THE SYSTEM:
echo ──────────────────────
echo.
echo 1️⃣  Balance Diagnostic:
echo    - Go to Dashboard
echo    - Click 'Diagnostics' button (bottom-right)
echo    - Click 'Scan'
echo    - All checks should show ✅
echo.
echo 2️⃣  Purchase Request (No Blockchain):
echo    - Go to Marketplace
echo    - Click any content
echo    - Click 'Checkout'
echo    - Select 'Purchase Request'
echo    - Click 'Send Purchase Request'
echo    - See: 'Request sent!' message
echo.
echo 3️⃣  License Purchase (Blockchain) 🎉:
echo    - Go to Marketplace
echo    - Click any content
echo    - Click 'Checkout'
echo    - Select 'License (Blockchain)'
echo    - Choose license type
echo    - Click 'Complete License Purchase'
echo    - MetaMask popup appears → Click 'Confirm'
echo    - Watch console for step-by-step execution
echo    - Balance updates in real-time!
echo.

echo ═══════════════════════════════════════════════════════════
echo ✨ Ready to demo the license system!
echo ═══════════════════════════════════════════════════════════
echo.

pause
