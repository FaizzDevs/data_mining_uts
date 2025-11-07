import joblib
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import numpy as np

app = FastAPI(title="API Prediksi Status Mahasiswa")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

try:
    model = joblib.load('joblib/model.joblib')
    scaler = joblib.load('joblib/scaler.joblib')
    features = joblib.load('joblib/features.joblib')
    le = joblib.load('joblib/label_encoder.joblib')

    df_full = pd.read_csv('joblib/dataset.csv')
    
    default_student_index = 21 
    
    df_defaults = df_full.drop(['Course', 'Target'], axis=1).iloc[default_student_index].to_dict()
    
    print("Model (k-NN), scaler, encoder, dan fitur berhasil di-load.")

except FileNotFoundError:
    exit()
except Exception as e:
    print(f"Error saat me-load file: {e}")
    exit()

@app.get("/")
def read_root():
    return {"status": "API prediksi status mahasiswa aktif!"}

@app.post("/predict")
def predict_status(input_data: dict):
    final_data = df_defaults.copy()
    final_data.update(input_data)

    try:
        df_input = pd.DataFrame([final_data], columns=features)
        df_scaled = scaler.transform(df_input)

        prediction_code_array = model.predict(df_scaled)
        prediction_proba = model.predict_proba(df_scaled)

        max_proba = prediction_proba.max()
        prediction_code = int(prediction_code_array[0])
        prediction_label = le.inverse_transform([prediction_code])[0]
        
        return {
            "prediction_code": prediction_code, 
            "prediction_label": prediction_label, 
            "confidence": float(max_proba) 
        }
    
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    print("Menjalankan API di http://127.0.0.1:8000")
    uvicorn.run(app, host="127.0.0.1", port=8000)