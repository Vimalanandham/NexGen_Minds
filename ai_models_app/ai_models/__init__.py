# Backend/app/ai_models/__init__.py

"""
AI-Powered Urban Commute Intelligence System
============================================
Real-time ML models integrated with live bus data:
- ETA prediction using live GPS and traffic (XGBoost)
- Journey time optimization (XGBoost Multi-stage)
- Intelligent bus ranking (XGBRanker)
- Dynamic route recommendation (Graph AI)
"""

# AI Models package - functions available for import
from .model1_eta_to_user import predict_eta_to_user
from .model2_eta_to_dest import predict_eta_to_destination
from .model3_rank import rank_buses_xgb
from .model4_route_recommend import recommend_routes

__all__ = [
    'predict_eta_to_user',
    'predict_eta_to_destination',
    'rank_buses_xgb',
    'recommend_routes'
]

__version__ = '1.0.0'
__author__ = 'Urban Commute AI Team'