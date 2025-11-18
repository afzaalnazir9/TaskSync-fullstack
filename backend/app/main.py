from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import traceback

from app.core.database import init_db
from app.routers import auth, users, items, api_integration

init_db()

app = FastAPI(
    title="FastAPI API",
    version="1.0.0",
    description="FastAPI"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Handle unhandled exceptions and ensure CORS headers are present"""
    from fastapi import HTTPException

    if isinstance(exc, HTTPException):
        raise exc
    
    print(f"Unhandled exception: {exc}")
    print(traceback.format_exc())
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"},
        headers={
            "Access-Control-Allow-Origin": "http://localhost:5173",
            "Access-Control-Allow-Credentials": "true",
        }
    )

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(items.router)
app.include_router(api_integration.router)


@app.get("/")
def root():
    """Root endpoint"""
    return {"message": "Welcome to the SaaS API"}


@app.get("/health")
def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}

