from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import SessionLocal
import models
from pydantic import BaseModel, EmailStr
import bcrypt
import jwt
from datetime import datetime, timedelta
from typing import Optional

router = APIRouter(prefix="/api/auth", tags=["Auth"])

# Configuration JWT
SECRET_KEY = "votre-secret-key-changez-en-production"  # ⚠️ CHANGEZ EN PRODUCTION !
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

# -------- SCHEMAS --------
class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str
    village: Optional[str] = None
    phone: Optional[str] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    village: Optional[str] = None
    phone: Optional[str] = None

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "Bearer"
    user: UserResponse

# -------- DB SESSION --------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# -------- JWT TOKEN --------
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# -------- REGISTER --------
@router.post("/register", response_model=TokenResponse)
def register(data: RegisterRequest, db: Session = Depends(get_db)):
    """
    Inscription d'un nouvel utilisateur
    """
    # Vérifier si l'utilisateur existe déjà
    existing_user = db.query(models.User).filter(
        models.User.email == data.email
    ).first()
    
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Un utilisateur avec cet email existe déjà"
        )
    
    # Valider le rôle
    try:
        role_enum = models.UserRole(data.role)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Rôle invalide. Rôles acceptés: {', '.join([r.value for r in models.UserRole])}"
        )
    
    # Hasher le mot de passe avec bcrypt
    try:
        hashed_password = bcrypt.hashpw(
            data.password.encode('utf-8'),
            bcrypt.gensalt()
        )
        hashed_password_str = hashed_password.decode('utf-8')
    except Exception as e:
        print(f"Erreur lors du hashage du mot de passe: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Erreur lors du traitement du mot de passe"
        )
    
    # Créer le nouvel utilisateur
    new_user = models.User(
        email=data.email,
        name=data.name,
        hashed_password=hashed_password_str,
        role=role_enum,
        village=data.village or "Bureau National",
        phone=data.phone,
        is_active=True
    )
    
    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        print(f"✅ Nouvel utilisateur créé: {new_user.email} (ID: {new_user.id}, Rôle: {new_user.role})")
    except Exception as e:
        db.rollback()
        print(f"Erreur lors de la création de l'utilisateur: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Erreur lors de la création du compte"
        )
    
    # Créer le token JWT
    access_token = create_access_token({"sub": str(new_user.id)})
    
    # Retourner la réponse avec le token et les infos utilisateur
    return TokenResponse(
        access_token=access_token,
        token_type="Bearer",
        user=UserResponse(
            id=new_user.id,
            name=new_user.name,
            email=new_user.email,
            role=new_user.role.value,
            village=new_user.village,
            phone=new_user.phone
        )
    )

# -------- LOGIN --------
@router.post("/login", response_model=TokenResponse)
def login(data: LoginRequest, db: Session = Depends(get_db)):
    """
    Connexion d'un utilisateur
    """
    print(f"🔐 Tentative de connexion pour: {data.email}")
    
    # Chercher l'utilisateur par email
    user = db.query(models.User).filter(
        models.User.email == data.email
    ).first()
    
    if not user:
        print(f"❌ Utilisateur non trouvé: {data.email}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou mot de passe incorrect"
        )
    
    # Vérifier que l'utilisateur est actif
    if not user.is_active:
        print(f"❌ Compte désactivé: {data.email}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Ce compte a été désactivé"
        )
    
    # Vérifier le mot de passe hashé avec bcrypt
    try:
        password_valid = bcrypt.checkpw(
            data.password.encode('utf-8'),
            user.hashed_password.encode('utf-8')
        )
    except Exception as e:
        print(f"❌ Erreur de vérification du mot de passe: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou mot de passe incorrect"
        )
    
    if not password_valid:
        print(f"❌ Mot de passe incorrect pour: {data.email}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou mot de passe incorrect"
        )
    
    print(f"✅ Connexion réussie pour: {user.email} (Rôle: {user.role})")
    
    # Mettre à jour last_login
    user.last_login = datetime.utcnow()
    try:
        db.commit()
    except Exception as e:
        print(f"⚠️ Erreur lors de la mise à jour de last_login: {e}")
        # Ne pas bloquer la connexion pour cette erreur
        db.rollback()
    
    # Créer le token JWT
    access_token = create_access_token({"sub": str(user.id)})
    
    # Retourner la réponse avec le token et les infos utilisateur
    return TokenResponse(
        access_token=access_token,
        token_type="Bearer",
        user=UserResponse(
            id=user.id,
            name=user.name,
            email=user.email,
            role=user.role.value,  # Convertir l'enum en string
            village=user.village,
            phone=user.phone
        )
    )

# -------- CURRENT USER --------
@router.get("/me", response_model=UserResponse)
def get_me(
    db: Session = Depends(get_db),
    # TODO: Ajouter une dépendance pour extraire l'utilisateur du token JWT
):
    """
    Récupérer les informations de l'utilisateur connecté
    (Nécessite d'implémenter la vérification du token JWT)
    """
    # Pour l'instant, retourne un message d'erreur
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Endpoint non implémenté. Ajoutez la vérification JWT."
    )

# -------- LOGOUT --------
@router.post("/logout")
def logout():
    """
    Déconnexion (côté serveur, pas vraiment nécessaire avec JWT)
    """
    return {"message": "Déconnexion réussie"}