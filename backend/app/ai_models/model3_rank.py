# ai_models/model3_rank.py
import os
import joblib
import pandas as pd
import numpy as np
from xgboost import XGBRanker

os.makedirs("saved_models", exist_ok=True)
MODEL3_PATH = "../saved_models/model3_rank.pkl"

def train_ranker(dummy=True):
    """
    Train a small XGBRanker on dummy data (or replace with real ranking dataset).
    dummy=True -> trains on built-in tiny dataset so file exists.
    """
    # Dummy data: queries 1 & 2 each with 3 candidate buses and a relevance score
    data = {
        'query_id': [1,1,1,2,2,2],
        'eta_total': [12,7,9,10,6,8],
        'bus_speed': [25,30,28,22,26,24],
        'traffic_level': [3,2,4,3,2,1],
        'relevance': [1,3,2,2,3,1]   # higher -> more relevant
    }
    df = pd.DataFrame(data)
    X = df[['eta_total','bus_speed','traffic_level']]
    y = df['relevance']
    group = df.groupby('query_id').size().to_list()

    ranker = XGBRanker(objective='rank:pairwise', learning_rate=0.1, n_estimators=50, verbosity=0)
    ranker.fit(X, y, group=group)
    joblib.dump(ranker, MODEL3_PATH)
    print("✅ AI-3: XGBRanker trained and saved to", MODEL3_PATH)
    return ranker

def load_ranker():
    if os.path.exists(MODEL3_PATH):
        return joblib.load(MODEL3_PATH)
    else:
        return train_ranker()

def rank_buses_xgb(bus_features):
    """
    Input:
      bus_features: list of dicts with keys:
        - 'bus_id', 'eta_total', 'bus_speed', 'traffic_level'
    Returns:
      list of dicts sorted by rank_score descending (best first)
    """
    model = load_ranker()
    df = pd.DataFrame(bus_features)
    # ensure columns exist
    for col in ['eta_total','bus_speed','traffic_level']:
        if col not in df.columns:
            df[col] = 0
    X_input = df[['eta_total','bus_speed','traffic_level']].fillna(0)
    preds = model.predict(X_input)
    out = []
    for i, row in df.reset_index().iterrows():
        item = row.to_dict()
        item['rank_score'] = float(preds[i])
        out.append(item)
    # sort by rank_score descending (higher = better)
    out_sorted = sorted(out, key=lambda x: -x['rank_score'])
    return out_sorted

# Quick local test
if __name__ == "__main__":
    sample = [
        {'bus_id':'45C','eta_total':12,'bus_speed':25,'traffic_level':3},
        {'bus_id':'23A','eta_total':7,'bus_speed':30,'traffic_level':2},
        {'bus_id':'12B','eta_total':9,'bus_speed':28,'traffic_level':4}
    ]
    print(rank_buses_xgb(sample))
