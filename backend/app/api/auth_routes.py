from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordBearer
from app.schemas.auth_schema import SignupRequest, LoginRequest, AuthResponse, UserMeResponse
from app.services.auth_service import AuthService
from app.utils.auth_utils import decode_access_token

router = APIRouter(tags=["Authentication"])

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

async def get_current_user_id(token: str = Depends(oauth2_scheme)) -> str:
    payload = decode_access_token(token)
    if not payload:
        from fastapi import HTTPException
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return payload.get("sub")

@router.post("/signup", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def signup(request: SignupRequest):
    return await AuthService.signup(request.email, request.password)

@router.post("/login", response_model=AuthResponse)
async def login(request: LoginRequest):
    return await AuthService.login(request.email, request.password)

@router.get("/me", response_model=UserMeResponse)
async def get_me(user_id: str = Depends(get_current_user_id)):
    return await AuthService.get_current_user_info(user_id)
