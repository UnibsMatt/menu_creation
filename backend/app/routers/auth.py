from fastapi import APIRouter, Depends, HTTPException, status

from app.auth import create_access_token, get_current_username
from app.config import settings
from app.schemas.auth import LoginRequest, MeResponse, TokenResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest):
    if payload.username != settings.admin_username or payload.password != settings.admin_password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password.",
        )
    token = create_access_token(payload.username)
    return TokenResponse(access_token=token)


@router.post("/logout")
def logout(username: str = Depends(get_current_username)):
    # Stateless JWT session: the frontend discards the token. Nothing to invalidate server-side.
    return {"detail": "Logged out."}


@router.get("/me", response_model=MeResponse)
def me(username: str = Depends(get_current_username)):
    return MeResponse(username=username)
