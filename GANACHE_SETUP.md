# MetaMask + Ganache Setup Guide

## ⚠️ If Balance Shows 0.0000 ETH

Follow these steps to properly connect MetaMask to Ganache:

### Step 1: Start Ganache
```bash
# Make sure Ganache is running
ganache-cli
# or if installed globally
ganache
```
**Expected output:** Shows `Listening on 127.0.0.1:8545`

### Step 2: Add Ganache Network to MetaMask

1. **Open MetaMask** in your browser
2. Click the **Network selector** (top-left dropdown)
3. Click **"Add a custom network"** or **"Add Network"**
4. Fill in these details:

   | Field | Value |
   |-------|-------|
   | Network Name | `Ganache` |
   | RPC URL | `http://127.0.0.1:8545` |
   | Chain ID | `1337` |
   | Currency Symbol | `ETH` |
   | Block Explorer URL | (Leave empty) |

5. Click **"Save"**

### Step 3: Switch to Ganache Network
1. Click the **Network selector** again
2. Select **"Ganache"** from the list

### Step 4: Import Account with Funds
1. In Ganache, copy the **first account's private key** (it has 100 ETH)
2. In MetaMask:
   - Click **Account icon** (top-right)
   - Select **"Import Account"**
   - Paste the private key
   - Click **"Import"**

### Step 5: Verify Connection
1. The balance should now display correctly
2. Check **Browser Console** (F12 or Ctrl+Shift+I)
3. Look for messages like:
   ```
   ✅ Connected to account: 0x...
   💰 Fetched balance: 100 ETH
   ```

## 🔍 Troubleshooting

### Balance Still Shows 0.0000?

**Check the Browser Console (F12):**
- Look for red error messages
- Common issues:
  - "Network unreachable" → Ganache not running
  - "Invalid JSON-RPC response" → Wrong RPC URL
  - Chain ID mismatch → Check network settings

**Verify Ganache is running:**
```bash
# Check if port 8545 is listening
netstat -an | findstr 8545  # Windows
lsof -i :8545               # Mac/Linux
```

**Reset MetaMask Account:**
1. MetaMask Settings → Advanced
2. Click "Reset Account"
3. Reconnect wallet

**Common Ganache RPC URLs:**
- Local: `http://127.0.0.1:8545`
- Alternative: `http://localhost:8545`
- Do NOT use: `http://0.0.0.0:8545`

## ✅ Testing Purchase Flow

Once balance shows correctly:
1. Navigate to a content card in Marketplace
2. Click **"Purchase"** button
3. Confirm transaction in MetaMask
4. Balance should update automatically
5. Check **Browser Console** for transaction details

## 📝 Debug Tips

Open **Browser Developer Tools** (F12) → Console tab:
- Look for messages with 💰 (balance information)
- Look for ⚠️ (warnings about connection)
- Look for ✅ (successful connections)
- Copy-paste console messages if reporting issues

---

**If issues persist**: Make sure Ganache is running and MetaMask is on the correct network (Ganache with Chain ID 1337).
