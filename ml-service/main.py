# =========================
# IMPORTS
# =========================
import os
import io
import re
import joblib
import pandas as pd

from fastapi import FastAPI, UploadFile, File, Request
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, accuracy_score

# Models
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor
from sklearn.svm import SVC, SVR

# Transformers
from transformers import pipeline, T5Tokenizer, T5ForConditionalGeneration

# =========================
# PATHS
# =========================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "models")
TEMP_PATH = os.path.join(BASE_DIR, "temp.csv")

app = FastAPI()

# =========================
# GLOBAL CACHE
# =========================
_tokenizer = None
_t5_model = None
_sentiment = None

# =========================
# LOADERS
# =========================
def get_tokenizer():
    global _tokenizer
    if _tokenizer is None:
        _tokenizer = T5Tokenizer.from_pretrained("t5-small")
    return _tokenizer

def get_t5_model():
    global _t5_model
    if _t5_model is None:
        _t5_model = T5ForConditionalGeneration.from_pretrained("t5-small")
    return _t5_model

def get_sentiment():
    global _sentiment
    if _sentiment is None:
        _sentiment = pipeline(
            "sentiment-analysis",
            model="distilbert-base-uncased-finetuned-sst-2-english"
        )
    return _sentiment

# =========================
# 🔥 NEW FEATURES
# =========================

SYNONYMS = {
    "salary": ["income", "pay"],
    "age": ["years"],
    "marks": ["score"]
}

def extract_schema(df):
    return {
        "columns": list(df.columns),
        "types": df.dtypes.astype(str).to_dict(),
        "rows": len(df)
    }

def generate_report(df):
    report = {
        "rows": len(df),
        "columns": list(df.columns),
        "missing_values": int(df.isnull().sum().sum()),
        "summary": {}
    }

    for col in df.select_dtypes(include='number').columns:
        report["summary"][col] = {
            "mean": float(df[col].mean()),
            "max": float(df[col].max()),
            "min": float(df[col].min())
        }

    return report

def get_correlation_insight(df):
    corr = df.corr(numeric_only=True)

    if corr.empty:
        return "No correlation found"

    corr_pairs = corr.unstack().sort_values(ascending=False)

    for (a, b), value in corr_pairs.items():
        if a != b:
            return f"{a} is highly correlated with {b} ({round(value,2)})"

    return "No strong correlation"

def smart_column_match(query, columns):
    query_lower = query.lower()
    
    # Exact match (case insensitive)
    for col in columns:
        if col.lower() == query_lower or col.lower() in query_lower.split():
            return col
    
    # Substring match with word boundaries
    for col in columns:
        col_lower = col.lower()
        # Check if column is a word in the query
        if col_lower in query_lower.split():
            return col
    
    # Synonym matching
    for key, vals in SYNONYMS.items():
        for col in columns:
            if col.lower() == key and any(v in query_lower.split() for v in vals):
                return col
    
    # Fuzzy substring match as last resort
    for col in columns:
        if col.lower() in query_lower:
            return col

    return None

def process_query(query, df):
    """
    Process natural language query on the dataset.
    Enhanced with better error handling and more query types.
    """
    query = query.lower().strip()
    
    # Confidence score for the query
    confidence = 0.5
    
    # Handle columns request
    if "column" in query or "field" in query:
        cols = list(df.columns)
        return f"Your data has {len(cols)} columns: {', '.join(cols)}"
    
    # GROUP BY operations - more robust
    if "by" in query and ("average" in query or "avg" in query or "sum" in query or "count" in query):
        try:
            parts = query.split("by")
            if len(parts) == 2:
                value_part = parts[0]
                group_part = parts[1]

                group_col = smart_column_match(group_part, df.columns)
                value_col = smart_column_match(value_part, df.columns)

                if group_col and value_col:
                    if "average" in query or "avg" in query:
                        result = df.groupby(group_col)[value_col].mean().to_dict()
                        result = {str(k): float(round(v, 2)) for k, v in result.items()}
                        return f"Average {value_col} by {group_col}: {result}"

                    if "sum" in query:
                        result = df.groupby(group_col)[value_col].sum().to_dict()
                        result = {str(k): float(round(v, 2)) for k, v in result.items()}
                        return f"Sum of {value_col} by {group_col}: {result}"
                    
                    if "count" in query:
                        result = df.groupby(group_col).size().to_dict()
                        result = {str(k): float(v) for k, v in result.items()}
                        return f"Count by {group_col}: {result}"
        except Exception as e:
            print(f"Group query error: {e}")
            pass

    # SINGLE COLUMN OPERATIONS
    col = smart_column_match(query, df.columns)

    if col:
        try:
            col_data = df[col].dropna()
            
            if "average" in query or "mean" in query:
                avg = float(round(col_data.mean(), 2))
                return f"Average {col}: {avg}"

            if "max" in query or "maximum" in query:
                max_val = float(col_data.max())
                return f"Maximum {col}: {max_val}"

            if "min" in query or "minimum" in query:
                min_val = float(col_data.min())
                return f"Minimum {col}: {min_val}"

            if "sum" in query or "total" in query:
                sum_val = float(col_data.sum())
                return f"Sum of {col}: {sum_val}"
            
            if "count" in query or "how many" in query:
                count = float(len(col_data))
                return f"Count of {col}: {count}"
            
            if "unique" in query or "distinct" in query:
                unique = float(col_data.nunique())
                return f"Unique values in {col}: {unique}"
            
            if "median" in query or "middle" in query:
                median = float(col_data.median())
                return f"Median of {col}: {median}"
            
            if "std" in query or "deviation" in query:
                std = float(col_data.std())
                return f"Standard deviation of {col}: {std}"
            
            # Default: show summary stats
            if col_data.dtype in ['int64', 'float64']:
                return f"Summary for {col} - Count: {len(col_data)}, Mean: {float(round(col_data.mean(), 2))}, Median: {float(col_data.median())}, Min: {float(col_data.min())}, Max: {float(col_data.max())}"
            else:
                return f"Column '{col}' has {len(col_data)} values with {col_data.nunique()} unique entries. Top values: {col_data.value_counts().head(3).to_dict()}"
        except Exception as e:
            print(f"Column operation error: {e}")
            return f"Error processing column {col}: {str(e)}"

    # Dataset info queries
    if "rows" in query or "records" in query:
        count = float(len(df))
        return f"Your dataset has {count} rows"
    
    if "shape" in query or "size" in query:
        rows = float(len(df))
        cols = float(len(df.columns))
        return f"Dataset shape: {rows} rows, {cols} columns"
    
    if "describe" in query or "info" in query:
        cols = list(df.columns)
        rows = float(len(df))
        num_cols = float(len(df.columns))
        return f"Dataset has {rows} rows and {num_cols} columns: {', '.join(cols)}"
    
    if "missing" in query or "null" in query:
        missing = int(df.isnull().sum().sum())
        return f"Missing values: {missing} cells out of {len(df) * len(df.columns)} total"
    
    if "correlation" in query:
        return get_correlation_insight(df)

    return "I couldn't understand that query. Try asking about: columns, average/max/min/sum/count/unique/median of [column], row count, or data info."

def summarize_text(text):
    tokenizer = get_tokenizer()
    model = get_t5_model()

    inputs = tokenizer.encode("summarize: " + text, return_tensors="pt", truncation=True)
    outputs = model.generate(inputs, max_length=120)

    return tokenizer.decode(outputs[0], skip_special_tokens=True)

# =========================
# ROUTES
# =========================

@app.get("/health")
async def health():
    return {"status": "ok"}

# 🔥 CHAT
@app.post("/chat")
async def chat(request: Request):
    try:
        data = await request.json()
        query = data.get("query", "").strip()

        if not query:
            return {"response": "Please provide a query"}

        if not os.path.exists(TEMP_PATH):
            return {"response": "Upload dataset first"}

        df = pd.read_csv(TEMP_PATH)

        # Prediction
        if "predict" in query.lower():
            try:
                model = joblib.load(os.path.join(MODEL_DIR, "best_model.pkl"))
                columns = joblib.load(os.path.join(MODEL_DIR, "columns.pkl"))

                nums = list(map(float, re.findall(r'\d+', query)))
                input_data = dict(zip(columns, nums))

                input_df = pd.DataFrame([input_data]).fillna(0)

                pred = model.predict(input_df)
                return {"response": f"Prediction: {pred[0]}"}
            except Exception as e:
                print(f"Prediction error: {e}")
                return {"response": "Prediction failed"}

        # Query
        result = process_query(query, df)

        # Ensure result is always a string
        if isinstance(result, str):
            response = result
        elif isinstance(result, (int, float)):
            response = str(result)
        elif isinstance(result, dict):
            response = str(result)
        else:
            response = str(result)

        # Summary
        if "summary" in query.lower() or "explain" in query.lower():
            response = summarize_text(df.head(10).to_string())

        return {"response": response}
    
    except Exception as e:
        print(f"Chat endpoint error: {e}")
        import traceback
        traceback.print_exc()
        return {"response": f"Error: {str(e)}"}

# 🔥 PREVIEW
@app.get("/preview")
async def preview():
    if not os.path.exists(TEMP_PATH):
        return {"error": "No dataset"}

    df = pd.read_csv(TEMP_PATH)
    return df.head(5).to_dict()

# SENTIMENT
@app.post("/sentiment")
async def sentiment(file: UploadFile = File(...)):
    content = await file.read()
    df = pd.read_csv(io.StringIO(content.decode('utf-8')))

    text_cols = df.select_dtypes(include=["object"]).columns

    if len(text_cols) == 0:
        return {"message": "No text data"}

    texts = df[text_cols[0]].astype(str).tolist()[:20]

    return {"sentiment": get_sentiment()(texts)}

# SUMMARY
@app.post("/summary")
async def summary(file: UploadFile = File(...)):
    content = await file.read()
    df = pd.read_csv(io.StringIO(content.decode('utf-8')))

    return {"summary": summarize_text(df.head(10).to_string())}

# 🔥 ANALYZE
@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    content = await file.read()
    df = pd.read_csv(io.StringIO(content.decode('utf-8')))

    df = df.dropna()
    df.to_csv(TEMP_PATH, index=False)

    schema = extract_schema(df)
    report = generate_report(df)
    correlation = get_correlation_insight(df)

    X = df.iloc[:, :-1]
    y = df.iloc[:, -1]

    encoders = {}

    for col in X.columns:
        if X[col].dtype == "object":
            le = LabelEncoder()
            X[col] = le.fit_transform(X[col])
            encoders[col] = le

    problem = "classification" if y.dtype == "object" else "regression"

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

    results = {}
    best_model = None

    if problem == "regression":
        models = {"Linear": LinearRegression(), "Tree": DecisionTreeRegressor(), "SVM": SVR()}
        best_score = float("inf")

        for name, m in models.items():
            m.fit(X_train, y_train)
            mse = mean_squared_error(y_test, m.predict(X_test))
            results[name] = mse

            if mse < best_score:
                best_score = mse
                best_model = m

    else:
        models = {"Logistic": LogisticRegression(max_iter=1000), "Tree": DecisionTreeClassifier(), "SVM": SVC()}
        best_score = 0

        for name, m in models.items():
            m.fit(X_train, y_train)
            acc = accuracy_score(y_test, m.predict(X_test))
            results[name] = acc

            if acc > best_score:
                best_score = acc
                best_model = m

    os.makedirs(MODEL_DIR, exist_ok=True)

    joblib.dump(best_model, os.path.join(MODEL_DIR, "best_model.pkl"))
    joblib.dump(list(X.columns), os.path.join(MODEL_DIR, "columns.pkl"))
    joblib.dump(encoders, os.path.join(MODEL_DIR, "encoders.pkl"))

    return {
        "schema": schema,
        "report": report,
        "correlation": correlation,
        "results": results,
        "problem": problem,
        "best_model": str(best_model.__class__.__name__)
    }