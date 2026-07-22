import pandas as pd
import numpy as np
from xgboost import XGBRegressor
import joblib, os
from .model1_eta_to_user import predict_eta_to_user

os.makedirs("saved_models", exist_ok=True)

MODEL2_PATH = "../saved_models/model2_eta_dest.pkl"

def train_model2():
    data = {
        'eta_to_user': [5, 6, 4],
        'distance_user_to_dest': [2.5, 3.0, 2.0],
        'traffic_level': [3, 4, 2],
        'prev_bus_time': [5, 6, 4],
        'eta_user_to_dest': [12, 14, 10]
    }
    df = pd.DataFrame(data)
    X = df[['eta_to_user','distance_user_to_dest','traffic_level','prev_bus_time']]
    y = df['eta_user_to_dest']
    model = XGBRegressor()
    model.fit(X, y)
    joblib.dump(model, MODEL2_PATH)
    print("✅ AI-2 trained and saved!")
    return model

def predict_eta_to_destination(bus_gps, speed, user_location, destination, traffic_level, prev_bus_time):
    distance_to_user = np.linalg.norm(np.array(bus_gps)-np.array(user_location))
    eta_to_user = predict_eta_to_user(bus_gps, speed, distance_to_user, 15, traffic_level)
    
    distance_user_to_dest = np.linalg.norm(np.array(user_location)-np.array(destination))
    if os.path.exists(MODEL2_PATH):
        model = joblib.load(MODEL2_PATH)
    else:
        model = train_model2()
    
    features = np.array([[eta_to_user, distance_user_to_dest, traffic_level, prev_bus_time]])
    total_eta = model.predict(features)[0]
    return total_eta
