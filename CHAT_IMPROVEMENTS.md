# Chat System Refinements & Improvements

## Overview
The chat system has been significantly refined to work more reliably within the same environment with persistent storage, better error handling, and improved query processing capabilities.

---

## 🔄 Key Improvements Made

### 1. **Chat Message Persistence (MongoDB)**
- **File**: `server/models/ChatMessage.js` (NEW)
- **What changed**: Chat messages are now saved to MongoDB instead of only existing in browser memory
- **Benefits**:
  - Chat history survives page refreshes
  - Users can review previous conversations
  - Analytics and debugging data available
- **Schema includes**:
  - `sessionId`: Groups messages by conversation
  - `role`: "user" or "bot"
  - `text`: Message content
  - `confidence`: AI confidence score (0-1)
  - `queryType`: Classification (statistics, prediction, comparison, general)
  - `metadata`: Additional context
  - `createdAt`, `updatedAt`: Timestamps

### 2. **Enhanced Chat Route (Backend)**
- **File**: `server/routes/chatRoute.js` (UPDATED)
- **New features**:
  - **Retry Logic**: Automatically retries ML service calls up to 3 times if connection fails
  - **Input Validation**: Checks query format, length (max 1000 chars), and emptiness
  - **Query Classification**: Automatically detects query type (statistics, prediction, comparison, general)
  - **Confidence Scoring**: Estimates how reliable each response is
  - **Better Error Handling**: Distinguishes between connection errors and processing errors
  - **Chat History Endpoints**:
    - `GET /chat/history/:sessionId` - Retrieve chat history
    - `DELETE /chat/session/:sessionId` - Clear chat session
- **Response includes**:
  ```javascript
  {
    response: "...",           // AI response
    sessionId: "session_123",  // For grouping messages
    confidence: 0.85,          // 0-1 score
    queryType: "statistics"    // Query classification
  }
  ```

### 3. **Improved Chat UI (Frontend)**
- **File**: `client/src/pages/Chat.jsx` (UPDATED)
- **New features**:
  - **Session Management**: Auto-generates unique session ID, persisted in localStorage
  - **History Loading**: Loads previous chat messages on page load
  - **Retry Button**: Users can retry failed messages
  - **Clear Chat Button**: Clear entire conversation history
  - **Loading State**: Shows "Loading chat history..." on mount
  - **Confidence Display**: Shows "Confidence: 85%" for bot responses
  - **Better Error Messages**: More helpful error feedback with retry option
  - **Helper Text**: Suggests query types when chat is empty
- **Key functions**:
  - `initializeSession()` - Load/create session and history
  - `sendMessage()` - Send query with sessionId
  - `clearSession()` - Delete chat from DB and storage
  - `retryLastMessage()` - Re-send failed query

### 4. **Enhanced ML Query Processing**
- **File**: `ml-service/main.py` (UPDATED)
- **New query types supported**:
  - **Median, Standard Deviation**: "What's the median?" "Show std dev"
  - **Missing Values**: "How many missing values?" "Show nulls"
  - **Correlation Analysis**: "What correlates with X?"
  - **Categorical Data**: Better handling of text columns with top values
  - **Improved Error Messages**: More helpful suggestions when query not understood
  - **Better Type Conversion**: Proper float/int handling for JSON serialization
  - **Data Cleaning**: Auto-drops NaN values for calculations
- **Enhanced functions**:
  - `smart_column_match()` - Better synonym detection
  - `process_query()` - More query types, better error handling
  - `estimateConfidence()` - Scores response reliability
  - `classifyQuery()` - Identifies query intent

---

## 🚀 How It Works (Complete Flow)

### User sends query:
```
User types: "What is the average salary?"
        ↓
Chat.jsx calls: api.post("/chat", { query: "...", sessionId: "session_123" })
        ↓
chatRoute.js receives request
        ↓
Validates input (format, length, not empty)
        ↓
Saves user message to MongoDB
        ↓
Calls ML service with retry logic (3 attempts max)
        ↓
ML service processes query on temp.csv
        ↓
Returns response: { response: "Average salary: 45000" }
        ↓
chatRoute.js calculates confidence score
        ↓
Saves bot message to MongoDB
        ↓
Returns to Chat.jsx: { response: "...", sessionId, confidence, queryType }
        ↓
Chat UI displays message with confidence indicator
        ↓
User can refresh page - history loads from DB
```

---

## 📝 Usage Examples

### Basic Queries
```
"What is the average salary?"
→ Average salary: 45000.50

"How many rows are in the dataset?"
→ Your dataset has 1000 rows

"What are the columns?"
→ Your data has 5 columns: name, salary, age, department, experience
```

### Statistics
```
"Maximum salary"
→ Maximum salary: 95000

"Minimum age"
→ Minimum age: 18

"Median salary"
→ Median salary: 47500

"Standard deviation of salary"
→ Standard deviation of salary: 12345.67
```

### Grouped Queries
```
"Average salary by department"
→ Average salary by department: {'Sales': 42000, 'Engineering': 55000, ...}

"Count of employees by department"
→ Count by department: {'Sales': 150, 'Engineering': 200, ...}
```

### Data Quality
```
"How many missing values?"
→ Missing values: 5 cells out of 5000 total

"Show correlation"
→ Experience is highly correlated with salary (0.87)
```

---

## 🔧 Configuration & Setup

### 1. Start MongoDB (if not running)
```bash
# On Windows
mongod

# Or ensure MongoDB service is running
```

### 2. Start ML Service (Port 8000)
```bash
cd ml-service
python main.py
# FastAPI running on http://127.0.0.1:8000
```

### 3. Start Backend Server (Port 5000)
```bash
cd server
npm start
# Express running on http://127.0.0.1:5000
```

### 4. Start Frontend (Port 5173/Vite)
```bash
cd client
npm run dev
# Vite running on http://localhost:5173
```

---

## ⚙️ Environment Requirements

### Backend Dependencies
- `mongoose` - MongoDB ORM (for chat persistence)
- `express` - Web framework
- `axios` - HTTP client
- Other existing dependencies

### ML Service Dependencies
- `pandas`, `scikit-learn`, `transformers`
- All existing dependencies from main.py

---

## 🐛 Error Handling & Debugging

### Common Errors & Solutions

1. **"ML Service unavailable"**
   - ML service (port 8000) is not running
   - Solution: Start ML service with `python main.py`

2. **"Query too long (max 1000 chars)"**
   - Query exceeds maximum length
   - Solution: Shorten your query

3. **"Chat history not loading"**
   - MongoDB not running or connection failed
   - Solution: Start MongoDB, system still works without DB

4. **"Retry button appears"**
   - Last request failed
   - Solution: Click retry or check ML service status

### Enabling Debug Logs
In `server/routes/chatRoute.js`:
```javascript
console.log("[CHAT] Query:", trimmedQuery);
console.log("[CHAT] Response:", mlResponse);
```

In `ml-service/main.py`:
```python
print(f"[ML] Processing query: {query}")
print(f"[ML] Query type: {query_type}")
```

---

## 📊 Chat Message Schema (MongoDB)

```javascript
{
  _id: ObjectId,
  sessionId: "session_1704067200000",
  datasetId: null,
  role: "user" | "bot",
  text: "What is the average salary?",
  confidence: 0.85,  // Only for bot messages
  queryType: "statistics" | "prediction" | "comparison" | "general",
  metadata: {
    mlServiceVersion: "1.0"
  },
  createdAt: 2024-01-01T12:00:00Z,
  updatedAt: 2024-01-01T12:00:00Z
}
```

---

## 🎯 Future Enhancements

1. **Multi-Dataset Support**: Switch between uploaded files in chat
2. **Visualization in Chat**: Display charts directly in messages
3. **Context Awareness**: Remember previous answers in follow-up questions
4. **User Authentication**: Save chat by user account
5. **Advanced Predictions**: ML model predictions with confidence intervals
6. **Export Chat**: Download conversation as PDF/CSV
7. **Feedback Loop**: Users rate response quality for ML improvement

---

## 📚 Files Modified/Created

| File | Type | Changes |
|------|------|---------|
| `server/models/ChatMessage.js` | NEW | MongoDB schema for chat messages |
| `server/routes/chatRoute.js` | UPDATED | Added persistence, validation, retry logic |
| `client/src/pages/Chat.jsx` | UPDATED | Session management, history loading, improved UI |
| `ml-service/main.py` | UPDATED | Enhanced query processing, more metrics |

---

## ✅ Testing Checklist

- [ ] Start all services (MongoDB, ML, Server, Client)
- [ ] Send a query: "What is the average salary?"
- [ ] Verify response appears in chat
- [ ] Refresh page - chat history should persist
- [ ] Try "Clear Chat" button
- [ ] Verify ML service unavailable error with retry
- [ ] Test various query types (statistics, data info, missing values)
- [ ] Check console logs for [CHAT] debug messages

---

## 🔗 API Endpoints Summary

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/chat` | Send query and get response |
| GET | `/chat/history/:sessionId` | Retrieve chat history |
| DELETE | `/chat/session/:sessionId` | Clear entire chat session |

---

