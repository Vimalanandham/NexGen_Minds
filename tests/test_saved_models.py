import joblib
import numpy as np

# -------------------------------
# Load AI-1 model
# -------------------------------
model1_path = "saved_models/model1_eta.pkl"
model1 = joblib.load(model1_path)

# Example input for AI-1: bus GPS, speed, distance to user, time, traffic
features_ai1 = np.array([[12.972, 77.593, 23, 1.1, 15, 3]])
eta_to_user = model1.predict(features_ai1)[0]
print(f"🚌 ETA from bus to user (minutes): {round(eta_to_user, 2)}")

# -------------------------------
# Load AI-2 model
# -------------------------------
model2_path = "saved_models/model2_eta_dest.pkl"
model2 = joblib.load(model2_path)

# Example input for AI-2: eta_to_user, distance user to destination, traffic, previous bus time
features_ai2 = np.array([[eta_to_user, 2.0, 3, 5]])
total_eta = model2.predict(features_ai2)[0]
print(f"🚌 Total ETA to destination (minutes): {round(total_eta, 2)}")
