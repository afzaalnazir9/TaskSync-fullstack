from fastapi import APIRouter, Depends
import httpx
from fastapi import HTTPException

from app.core.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/api/v1/api", tags=["external-api"])


@router.get("/posts")
async def get_external_posts(current_user: User = Depends(get_current_user)):
    """Fetch posts from JSONPlaceholder API"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get("https://jsonplaceholder.typicode.com/posts?_limit=10")
            response.raise_for_status()
            return response.json()
    except httpx.RequestError as e:
        raise HTTPException(status_code=503, detail=f"External API error: {str(e)}")

