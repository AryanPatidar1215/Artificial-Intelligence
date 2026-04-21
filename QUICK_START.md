# 🚀 Quick Start Guide - IntelliAI Chat System

## Service Architecture

```
Frontend (React)     →     Backend (Express)     →     ML Service (Python/FastAPI)
Port 5173                  Port 5000                    Port 8000
├─ Chat.jsx              ├─ chatRoute.js              ├─ main.py (FastAPI)
├─ Session mgmt          ├─ Query validation         ├─ Query processing
└─ Message display       └─ MongoDB save             └─ CSV analysis
                              ↓
                         MongoDB (27017)
                         Database: "analyst"
                         Collection: ChatMessages
```

---

## 🏃 Running All Services

### Required Ports
- **5173**: Frontend (Vite dev server)
- **5000**: Backend (Express)
- **8000**: ML Service (Uvicorn)
- **27017**: MongoDB (local instance)

### One-Command Setup (PowerShell)

**Option 1: Run each service in separate terminals**

```bash
# Terminal 1: ML Service
cd d:\IntelliAI\ml-service
venv\Scripts\activate
python main.py

# Terminal 2: Backend
cd d:\IntelliAI\server
npm start

# Terminal 3: Frontend
cd d:\IntelliAI\client
npm start

# Terminal 4: MongoDB (if not running as service)
mongod --dbpath "C:\data\db"
```

---

## ✅ Verification Checklist

After starting all services, verify they're running:

```bash
# Check ports (PowerShell)
netstat -ano | findstr /R ":5173 :5000 :8000"

# Expected output:
# TCP ... 127.0.0.1:5000 ... LISTENING
# TCP ... 127.0.0.1:8000 ... LISTENING
# TCP ... 127.0.0.1:5173 ... LISTENING
```

---

## 🧪 Test Chat Flow

### 1. **Upload Dataset**
```
Go to: http://localhost:5173/upload
Action: Select a CSV file and upload
Expected: "✅ Analysis complete"
```

### 2. **Send Chat Query**
```
Go to: http://localhost:5173/chat
Input: "What is the average salary?"
Expected: 
  - User message appears with "You" avatar
  - "AI is thinking..." indicator
  - Bot response with confidence score
  - Message saved to database
```

### 3. **Test Session Persistence**
```
Refresh page (Ctrl+R)
Expected: Previous chat history loads
```

### 4. **Test Error Handling**
```
Stop ML Service
Send new message
Expected: Error message with "Retry" button
Restart ML Service
Click "Retry"
Expected: Query processed successfully
```

---

## 📋 Chat Endpoint Flow

### Request
```javascript
POST /chat
Content-Type: application/json

{
  "query": "What is the average salary?",
  "sessionId": "session_1775590228198"
}
```

### Response (Success)
```javascript
{
  "response": "Average salary: 65000",
  "sessionId": "session_1775590228198",
  "confidence": 0.9,
  "queryType": "statistics"
}
```

### Response (Error)
```javascript
{
  "error": "ML Service is not running. Please ensure the ML service is running on port 8000.",
  "retry": true
}
```

---

## 🗄️ Database Queries

### View Chat Messages
```javascript
// MongoDB Shell
use analyst
db.chatmessages.find({ "sessionId": "session_1775590228198" }).pretty()
```

### Clear All Chat Sessions
```javascript
db.chatmessages.deleteMany({})
```

### Get Chat Statistics
```javascript
db.chatmessages.aggregate([
  {
    $group: {
      _id: "$sessionId",
      messageCount: { $sum: 1 },
      lastMessage: { $max: "$createdAt" }
    }
  }
])
```

---

## 🔍 Debugging

### Check ML Service Status
```bash
curl http://localhost:8000/health
# Expected: {"status":"ok"}
```

### View Server Logs
```bash
# Terminal where backend is running
# Look for: 
# ✅ MongoDB connected
# [CHAT] logs for request details
```

### View ML Service Logs
```bash
# Terminal where ML service is running
# Look for:
# INFO: Uvicorn running on http://127.0.0.1:8000
# Chat endpoint requests
```

### Check Browser Console
```javascript
// Open Developer Tools (F12)
// Console tab
// Look for API requests and responses
// [API] prefix logs show all requests
```

---

## 🛠️ Common Issues

| Issue | Solution |
|-------|----------|
| Port 5000 in use | Kill process: `netstat -ano \| findstr :5000` → `taskkill /PID {PID} /F` |
| Port 8000 in use | Kill Python: `taskkill /IM python.exe /F` |
| MongoDB connection fails | Start MongoDB: `net start MongoDB` or `mongod` |
| "ML Service unavailable" | Ensure ML service is running on port 8000 |
| No chat history loads | Check MongoDB is connected |
| Chat response is generic | Check that dataset was uploaded first |

---

## 📊 Supported Queries

### Statistics
- "What is the average salary?"
- "Show me the maximum age"
- "Count of records"
- "Median of the salary column"

### Grouped Aggregations
- "Average salary by department"
- "Sum of sales by region"
- "Count of employees by office"

### Data Info
- "How many columns?"
- "Describe the data"
- "Show missing values"
- "Correlation analysis"

### General
- "What are the columns?"
- "How many rows?"
- "Dataset shape"

---

## 📞 Help & Support

- **Chat system not responding?** → Check ML service on port 8000
- **Messages not saving?** → Check MongoDB connection
- **Session not persisting?** → Check localStorage and browser storage limits
- **Queries returning generic responses?** → Upload a dataset first

---

## 🎯 Next Steps

1. ✅ Start all three services
2. ✅ Upload a test dataset
3. ✅ Send a test query
4. ✅ Verify response appears with confidence score
5. ✅ Refresh page and verify history loads
6. ✅ Test error handling by stopping ML service

**You're ready to test the chat system!** 🚀
