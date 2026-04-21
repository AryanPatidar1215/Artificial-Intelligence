# Quick Start Guide - Enhanced Chat System

## ⚡ 5-Minute Setup

### Step 1: Verify MongoDB is Running
```powershell
# Check if MongoDB is running (Windows)
Get-Service MongoDB | Select-Object Status
# Should show: Running

# If not running, start it:
Start-Service MongoDB
```

### Step 2: Start ML Service (Terminal 1)
```powershell
cd d:\IntelliAI\ml-service
python main.py
# Expected output:
# Uvicorn running on http://127.0.0.1:8000
```

### Step 3: Start Backend Server (Terminal 2)
```powershell
cd d:\IntelliAI\server
npm start
# Expected output:
# 🚀 Server running on port 5000
# ✅ MongoDB connected
```

### Step 4: Start Frontend (Terminal 3)
```powershell
cd d:\IntelliAI\client
npm run dev
# Expected output:
# VITE v... ready in ... ms
# ➜  Local: http://localhost:5173
```

### Step 5: Test Chat
1. Open browser to `http://localhost:5173`
2. Go to **Chat** page
3. Upload a dataset (if not already uploaded)
4. Try queries:
   - "What is the average salary?"
   - "How many rows?"
   - "Show me the median age"
5. Refresh page - chat should still be there ✅

---

## 🧪 Testing Checklist

- [ ] ML Service starts without errors
- [ ] Server says "✅ MongoDB connected"
- [ ] Frontend loads on localhost:5173
- [ ] Chat page loads
- [ ] Can send a query
- [ ] Get response from AI
- [ ] Refresh page - chat persists
- [ ] "Clear Chat" button works
- [ ] Confidence score shows (e.g., "Confidence: 85%")
- [ ] Error handling works (try disconnecting ML service)

---

## 🐛 Troubleshooting

### "ML Service not available"
```
Problem: ML service won't start
Solution:
1. Check Python installed: python --version
2. Check in ml-service folder
3. Run: pip install fastapi uvicorn pandas scikit-learn transformers torch
4. Try: python main.py
```

### "MongoDB connection failed"
```
Problem: Server says "❌ MongoDB connection failed"
Solution:
1. Start MongoDB: net start MongoDB
2. Or install: https://www.mongodb.com/try/download/community
3. Server will work without DB (no chat persistence)
```

### "Cannot find module ChatMessage"
```
Problem: ChatRoute.js error about ChatMessage
Solution:
1. Verify file exists: server/models/ChatMessage.js
2. Restart server: npm start
```

### "Port already in use"
```
Problem: Port 5000 or 8000 in use
Solution:
# Find process on port
netstat -ano | findstr :5000

# Kill it
taskkill /PID <PID> /F
```

---

## 📊 Testing Different Queries

Try these in the chat:

```
Statistics:
"What is the average salary?"
"Show me the maximum value"
"Median of the age column"

Data Info:
"How many rows?"
"What columns do we have?"
"Describe the dataset"

Quality:
"How many missing values?"
"Show correlation"

Grouped:
"Average salary by department"
"Count by category"
```

---

## 🔍 Verifying Changes

### Check ChatMessage Model Created
```bash
# File should exist and have this structure:
server/models/ChatMessage.js

# Look for:
- sessionId (required, indexed)
- role (enum: user, bot)
- text (required)
- confidence (0-1)
- queryType (classification)
```

### Check ChatRoute Updated
```bash
# server/routes/chatRoute.js should have:
- classifyQuery() function
- estimateConfidence() function
- callMLServiceWithRetry() function
- POST /chat endpoint with validation
- GET /chat/history/:sessionId endpoint
- DELETE /chat/session/:sessionId endpoint
```

### Check Chat.jsx Updated
```bash
# client/src/pages/Chat.jsx should have:
- sessionId state
- isLoadingHistory state
- useEffect for initializeSession()
- clearSession() function
- retryLastMessage() function
- localStorage operations
- "Clear Chat" button
- Confidence display
```

### Check ML Service Enhanced
```bash
# ml-service/main.py should have:
- median support ("What's the median?")
- std deviation support ("Show standard deviation")
- missing values support ("Missing values?")
- correlation support ("Show correlation")
```

---

## 📱 Browser Developer Tools

If chat not working, check console:

1. Open Chrome DevTools (F12)
2. Go to **Console** tab
3. Look for errors starting with `[Chat Error]`
4. Check **Network** tab for:
   - `POST /chat` - should return 200
   - `GET /chat/history/:sessionId` - should return 200

---

## 💾 Sample Chat Flow

```
USER INPUT: "What is the average salary?"
        ↓
SENT TO SERVER: POST /chat
{
  "query": "What is the average salary?",
  "sessionId": "session_1704067200000"
}
        ↓
SERVER VALIDATES: ✓ Not empty, ✓ < 1000 chars, ✓ Is string
        ↓
SAVES TO DB: ChatMessage { role: "user", text: "...", sessionId: "..." }
        ↓
CALLS ML SERVICE: (with retry logic)
        ↓
ML SERVICE PROCESSES: Finds "salary" column, calculates average
        ↓
ML RETURNS: { response: "Average salary: 45000" }
        ↓
CONFIDENCE SCORE: 0.9 (has numeric data)
        ↓
SAVES TO DB: ChatMessage { role: "bot", text: "...", confidence: 0.9 }
        ↓
RETURNS TO FRONTEND:
{
  "response": "Average salary: 45000",
  "sessionId": "session_1704067200000",
  "confidence": 0.9,
  "queryType": "statistics"
}
        ↓
DISPLAYS IN UI: Bot bubble + "Confidence: 90%"
```

---

## 📚 Documentation

See `CHAT_IMPROVEMENTS.md` for:
- Complete feature overview
- Detailed API documentation
- Configuration options
- Error handling guide
- Future enhancement ideas

---

## ✅ You're Ready!

If all tests pass, your enhanced chat system is working. Users can now:
- Have persistent chat conversations
- Retry failed messages
- See AI confidence scores
- Clear chat history
- Upload dataset once and ask many questions
- All within the same environment

Enjoy! 🎉
