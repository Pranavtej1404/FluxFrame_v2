from fastapi import HTTPException, status
from app.repositories.user_repository import UserRepository
from app.utils.auth_utils import get_password_hash, verify_password, create_access_token

class AuthService:
    @staticmethod
    async def signup(email: str, password: str):
        # Check if user already exists
        existing_user = await UserRepository.get_user_by_email(email)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        
        # Create user
        password_hash = get_password_hash(password)
        user_id = await UserRepository.create_user(email, password_hash)
        
        # Generate token
        token = create_access_token({"sub": user_id})
        
        return {"user_id": user_id, "token": token}

    @staticmethod
    async def login(email: str, password: str):
        # Verify user
        user = await UserRepository.get_user_by_email(email)
        if not user or not verify_password(password, user["password_hash"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # Generate token
        token = create_access_token({"sub": user["_id"]})
        
        return {"user_id": user["_id"], "token": token}

    @staticmethod
    async def get_current_user_info(user_id: str):
        user = await UserRepository.get_user_by_id(user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        return {"user_id": user["_id"], "email": user["email"]}
