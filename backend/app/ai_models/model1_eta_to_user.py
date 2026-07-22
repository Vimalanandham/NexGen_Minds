import pandas as pd
import numpy as np
from xgboost import XGBRegressor
import joblib, os

os.makedirs("saved_models", exist_ok=True)

MODEL1_PATH = "../saved_models/model1_eta.pkl"

def train_model1():
    data = {
        'bus_lat': [12.970, 12.971, 12.975],
        'bus_lon': [77.590, 77.592, 77.594],
        'speed': [25, 22, 20],
        'distance_to_user': [1.2, 1.0, 0.8],
        'time_of_day': [15, 14, 16],
        'traffic_level': [3, 4, 2],
        'eta_to_user': [5, 6, 4]
    }
    df = pd.DataFrame(data)
    X = df[['bus_lat','bus_lon','speed','distance_to_user','time_of_day','traffic_level']]
    y = df['eta_to_user']
    model = XGBRegressor()
    model.fit(X, y)
    joblib.dump(model, MODEL1_PATH)
    print("✅ AI-1 trained and saved!")
    return model

def predict_eta_to_user(bus_gps, speed, distance_to_user, time_of_day, traffic_level):
    if os.path.exists(MODEL1_PATH):
        model = joblib.load(MODEL1_PATH)
    else:
        model = train_model1()
    features = np.array([[bus_gps[0], bus_gps[1], speed, distance_to_user, time_of_day, traffic_level]])
    return model.predict(features)[0]
