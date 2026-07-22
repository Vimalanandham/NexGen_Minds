from fastapi import APIRouter

router = APIRouter()

@router.get("/search")
def search_trip(from_place: str, to_place: str):
    return {
        "from": from_place,
        "to": to_place,
        "message": "Trip search successful"
    }
