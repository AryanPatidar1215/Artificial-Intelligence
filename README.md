## 📚 Project Documentation

- **[CHAT_IMPROVEMENTS.md](CHAT_IMPROVEMENTS.md)** - Complete overview of chat system enhancements
- **[CHAT_QUICK_START.md](CHAT_QUICK_START.md)** - Quick setup guide (5 minutes)

---

## ✨ Chat System (ENHANCED)

### Latest Features
- ✅ **Chat Persistence**: Messages saved to MongoDB, survive page refresh
- ✅ **Session Management**: Each user has unique session ID
- ✅ **Automatic Retry**: Retries ML service 3 times on failure
- ✅ **Confidence Scoring**: AI rates how reliable each response is (0-100%)
- ✅ **Query Classification**: Identifies if query is statistics, prediction, etc.
- ✅ **Chat History**: View previous conversations
- ✅ **Enhanced ML**: New query types - median, std dev, missing values, correlations
- ✅ **Better Errors**: Helpful error messages with retry option

### Quick Example
```
User: "What is the average salary?"
AI: "Average salary: 45000" (Confidence: 90%)
→ Persists in DB, can refresh page and see it again
```

---

## SERVER
    1. npm init -y 
    2. npm install express mongoose multer cors axios dotenv
    3. npm install form-data fs
    4. server/  {folder structure in server}
            │
            ├── controllers/
            ├── routes/
            │   ├── chatRoute.js (UPDATED - persistence, validation, retry)
            │   ├── uploadRoute.js
            │   ├── dataRoutes.js
            │   └── llmRoute.js
            ├── models/
            │   ├── ChatMessage.js (NEW - MongoDB schema)
            │   ├── Dataset.js
            │   └── Analysis.js
            ├── uploads/
            ├── config/
            └── app.js

## ML SERVICES

    1. python -m venv venv {make virtual env}
        - venv\Scripts\activate {activate windows}
        - pip install fastapi uvicorn pandas scikit-learn transformers torch faiss-cpu
        - pip install python-multipart joblib
    2. Enhanced query processing in main.py:
        - Median, standard deviation support
        - Missing value analysis
        - Correlation detection
        - Better error messages

---

## 🚀 Getting Started

1. **Start MongoDB**: `net start MongoDB`
2. **Start ML Service**: `cd ml-service && python main.py`
3. **Start Backend**: `cd server && npm start`
4. **Start Frontend**: `cd client && npm run dev`

See **CHAT_QUICK_START.md** for detailed setup and troubleshooting.

---

## 📋 API Endpoints

### Chat Endpoints (NEW/UPDATED)
- `POST /chat` - Send query and get response
- `GET /chat/history/:sessionId` - Retrieve chat history
- `DELETE /chat/session/:sessionId` - Clear chat session

### Response Format
```json
{
  "response": "Average salary: 45000",
  "sessionId": "session_1704067200000",
  "confidence": 0.9,
  "queryType": "statistics"
}
```

---

## 🔧 Features

### Chat System Features
1. **Message Persistence** - Save/load from MongoDB
2. **Session Management** - Group messages by conversation
3. **Automatic Retry** - Handle service failures gracefully
4. **Confidence Scoring** - Know how reliable responses are
5. **Query Classification** - Understand query intent
6. **Chat History** - Review previous conversations
7. **Clear Chat** - Delete conversation history

### ML Query Support
- Statistics: average, max, min, sum, count, unique, median, std deviation
- Grouped: by department/category with aggregation
- Data Quality: missing values, null count
- Correlations: find related columns
- Categorical: top values in text columns

---