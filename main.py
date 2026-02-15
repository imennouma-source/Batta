"""
Backend FastAPI adapté à votre schéma de base de données sos_protection
"""

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, timedelta
import jwt
import bcrypt
import mysql.connector
from mysql.connector import Error

# ==================== CONFIGURATION ====================

app = FastAPI(title="SOS Protection API", version="2.0.0")

# ==================== CORS CONFIGURATION (CORRIGÉ) ====================
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        "*"  # Pour le développement (à retirer en production)
    ],
    allow_credentials=True,
    allow_methods=["*"],  # Permet GET, POST, PUT, DELETE, OPTIONS
    allow_headers=["*"],  # Permet tous les headers
)

# JWT
SECRET_KEY = "votre-secret-key-changez-en-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

# MySQL - ADAPTÉ À VOTRE BASE DE DONNÉES
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': 'root',  # ← CHANGEZ ICI
    'database': 'sos_protection',  # ← VOTRE BASE DE DONNÉES
    'charset': 'utf8mb4',
    'collation': 'utf8mb4_unicode_ci'
}

security = HTTPBearer()

# ==================== MODÈLES PYDANTIC ====================

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str
    village: Optional[str] = None
    phone: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    name: str
    role: str
    village: Optional[str]
    phone: Optional[str]

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "Bearer"
    user: UserResponse

class IncidentCreate(BaseModel):
    incident_type: str
    urgency_level: str
    child_name: str
    child_age: Optional[int] = None
    alleged_person: Optional[str] = None
    village: str
    description: str
    is_anonymous: bool = False

class IncidentResponse(BaseModel):
    id: int
    incident_id: str
    incident_type: str
    urgency_level: str
    status: str
    child_name: str
    child_age: Optional[int]
    alleged_person: Optional[str]
    village: str
    description: str
    declarant_id: Optional[int]
    declarant_name: str
    is_anonymous: bool
    classification: str
    analyst_notes: Optional[str]
    created_at: datetime
    updated_at: datetime

# ==================== CONNEXION DB ====================

def get_db_connection():
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        return connection
    except Error as e:
        print(f"Erreur MySQL: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Erreur de connexion à la base de données"
        )

# ==================== JWT ====================

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def verify_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token expiré"
        )
    except jwt.JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token invalide"
        )

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = verify_token(token)
    user_id = payload.get("sub")
    
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token invalide"
        )
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        cursor.execute("SELECT * FROM users WHERE id = %s", (user_id,))
        user = cursor.fetchone()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Utilisateur introuvable"
            )
        
        return user
    finally:
        cursor.close()
        conn.close()

# ==================== ROUTES AUTH ====================

@app.post("/api/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        # Vérifier email existant
        cursor.execute("SELECT id FROM users WHERE email = %s", (user_data.email,))
        if cursor.fetchone():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Un compte avec cet email existe déjà"
            )
        
        # Hasher le mot de passe
        password_hash = bcrypt.hashpw(
            user_data.password.encode('utf-8'),
            bcrypt.gensalt()
        ).decode('utf-8')
        
        # Insérer l'utilisateur
        cursor.execute("""
            INSERT INTO users (email, name, hashed_password, role, village, phone)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (
            user_data.email,
            user_data.name,
            password_hash,
            user_data.role,
            user_data.village,
            user_data.phone
        ))
        
        conn.commit()
        user_id = cursor.lastrowid
        
        # Créer token
        access_token = create_access_token({"sub": str(user_id)})
        
        user_response = UserResponse(
            id=user_id,
            email=user_data.email,
            name=user_data.name,
            role=user_data.role,
            village=user_data.village,
            phone=user_data.phone
        )
        
        return TokenResponse(
            access_token=access_token,
            user=user_response
        )
        
    except Error as e:
        conn.rollback()
        print(f"Erreur MySQL: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Erreur lors de la création du compte"
        )
    finally:
        cursor.close()
        conn.close()

@app.post("/api/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        cursor.execute("SELECT * FROM users WHERE email = %s", (credentials.email,))
        user = cursor.fetchone()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Email ou mot de passe incorrect"
            )
        
        # Vérifier mot de passe
        if not bcrypt.checkpw(
            credentials.password.encode('utf-8'),
            user['hashed_password'].encode('utf-8')
        ):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Email ou mot de passe incorrect"
            )
        
        # Mettre à jour last_login
        cursor.execute("UPDATE users SET last_login = NOW() WHERE id = %s", (user['id'],))
        conn.commit()
        
        # Créer token
        access_token = create_access_token({"sub": str(user['id'])})
        
        user_response = UserResponse(
            id=user['id'],
            email=user['email'],
            name=user['name'],
            role=user['role'],
            village=user['village'],
            phone=user['phone']
        )
        
        return TokenResponse(
            access_token=access_token,
            user=user_response
        )
        
    finally:
        cursor.close()
        conn.close()

@app.get("/api/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(
        id=current_user['id'],
        email=current_user['email'],
        name=current_user['name'],
        role=current_user['role'],
        village=current_user['village'],
        phone=current_user['phone']
    )

@app.post("/api/auth/logout")
async def logout(current_user: dict = Depends(get_current_user)):
    return {"message": "Déconnexion réussie"}

# ==================== ROUTES INCIDENTS ====================

@app.get("/api/incidents")
async def get_incidents(
    village: Optional[str] = None,
    status: Optional[str] = None,
    declarant_id: Optional[int] = None,
    current_user: dict = Depends(get_current_user)
):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        query = "SELECT * FROM incidents WHERE 1=1"
        params = []
        
        # Filtres selon le rôle
        if current_user['role'] == 'declarant':
            query += " AND declarant_id = %s"
            params.append(current_user['id'])
        elif current_user['role'] == 'psychologist':
            query += " AND village = %s"
            params.append(current_user['village'])
        
        if village:
            query += " AND village = %s"
            params.append(village)
        
        if status:
            query += " AND status = %s"
            params.append(status)
        
        if declarant_id:
            query += " AND declarant_id = %s"
            params.append(declarant_id)
        
        query += " ORDER BY created_at DESC"
        
        cursor.execute(query, params)
        incidents = cursor.fetchall()
        
        return {"incidents": incidents, "total": len(incidents)}
        
    finally:
        cursor.close()
        conn.close()

@app.post("/api/incidents", response_model=IncidentResponse)
async def create_incident(
    incident: IncidentCreate,
    current_user: dict = Depends(get_current_user)
):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        # Insérer l'incident (le trigger générera incident_id automatiquement)
        cursor.execute("""
            INSERT INTO incidents (
                incident_type, urgency_level, status, child_name, child_age,
                alleged_person, village, description, declarant_id, 
                declarant_name, is_anonymous
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, (
            incident.incident_type,
            incident.urgency_level,
            'pending',
            incident.child_name,
            incident.child_age,
            incident.alleged_person,
            incident.village,
            incident.description,
            current_user['id'],
            None if incident.is_anonymous else current_user['name'],
            incident.is_anonymous
        ))
        
        conn.commit()
        incident_id = cursor.lastrowid
        
        # Récupérer l'incident créé
        cursor.execute("SELECT * FROM incidents WHERE id = %s", (incident_id,))
        new_incident = cursor.fetchone()
        
        # Créer événement timeline
        cursor.execute("""
            INSERT INTO timeline_events (incident_id, title, description, author, user_id)
            VALUES (%s, %s, %s, %s, %s)
        """, (
            incident_id,
            'Signalement créé',
            'Signalement initial soumis',
            current_user['name'] if not incident.is_anonymous else 'Anonyme',
            current_user['id'] if not incident.is_anonymous else None
        ))
        
        conn.commit()
        
        return new_incident
        
    except Error as e:
        conn.rollback()
        print(f"Erreur MySQL: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Erreur lors de la création de l'incident"
        )
    finally:
        cursor.close()
        conn.close()

@app.get("/api/incidents/{incident_id}")
async def get_incident(
    incident_id: int,
    current_user: dict = Depends(get_current_user)
):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        cursor.execute("SELECT * FROM incidents WHERE id = %s", (incident_id,))
        incident = cursor.fetchone()
        
        if not incident:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Incident introuvable"
            )
        
        # Vérifier permissions
        if current_user['role'] == 'declarant' and incident['declarant_id'] != current_user['id']:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Accès non autorisé"
            )
        
        # Récupérer timeline
        cursor.execute("""
            SELECT * FROM timeline_events 
            WHERE incident_id = %s 
            ORDER BY created_at ASC
        """, (incident_id,))
        timeline = cursor.fetchall()
        
        incident['timeline'] = timeline
        
        return incident
        
    finally:
        cursor.close()
        conn.close()

@app.post("/api/incidents/{incident_id}/classify")
async def classify_incident(
    incident_id: int,
    classification: str,
    notes: str = "",
    current_user: dict = Depends(get_current_user)
):
    if current_user['role'] != 'psychologist':
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Action réservée aux psychologues"
        )
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        cursor.execute("""
            UPDATE incidents 
            SET classification = %s, analyst_notes = %s, status = 'in-review'
            WHERE id = %s
        """, (classification, notes, incident_id))
        
        conn.commit()
        
        # Ajouter timeline
        cursor.execute("""
            INSERT INTO timeline_events (incident_id, title, description, author, user_id)
            VALUES (%s, %s, %s, %s, %s)
        """, (
            incident_id,
            'Classification effectuée',
            f'Classifié comme: {classification}',
            current_user['name'],
            current_user['id']
        ))
        
        conn.commit()
        
        return {"message": "Classification effectuée"}
        
    except Error as e:
        conn.rollback()
        print(f"Erreur MySQL: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Erreur lors de la classification"
        )
    finally:
        cursor.close()
        conn.close()

@app.post("/api/incidents/{incident_id}/escalate")
async def escalate_incident(
    incident_id: int,
    notes: str = "",
    current_user: dict = Depends(get_current_user)
):
    if current_user['role'] != 'psychologist':
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Action réservée aux psychologues"
        )
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        cursor.execute("""
            UPDATE incidents 
            SET status = 'in-review', analyst_notes = %s
            WHERE id = %s
        """, (notes, incident_id))
        
        conn.commit()
        
        # Ajouter timeline
        cursor.execute("""
            INSERT INTO timeline_events (incident_id, title, description, author, user_id)
            VALUES (%s, %s, %s, %s, %s)
        """, (
            incident_id,
            'Escaladé à la direction',
            'Cas transmis à la gouvernance',
            current_user['name'],
            current_user['id']
        ))
        
        conn.commit()
        
        return {"message": "Incident escaladé"}
        
    except Error as e:
        conn.rollback()
        print(f"Erreur MySQL: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Erreur lors de l'escalade"
        )
    finally:
        cursor.close()
        conn.close()

# ==================== ROUTES STATS ====================

@app.get("/api/stats/dashboard")
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    try:
        if current_user['role'] == 'declarant':
            cursor.execute("""
                SELECT 
                    COUNT(*) as total,
                    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                    SUM(CASE WHEN status = 'in-review' THEN 1 ELSE 0 END) as in_review,
                    SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed
                FROM incidents
                WHERE declarant_id = %s
            """, (current_user['id'],))
        elif current_user['role'] == 'psychologist':
            cursor.execute("""
                SELECT 
                    COUNT(*) as total,
                    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                    SUM(CASE WHEN status = 'in-review' THEN 1 ELSE 0 END) as in_review,
                    SUM(CASE WHEN urgency_level = 'critical' THEN 1 ELSE 0 END) as critical
                FROM incidents
                WHERE village = %s AND status IN ('pending', 'in-review')
            """, (current_user['village'],))
        else:
            cursor.execute("SELECT * FROM incident_stats")
        
        stats = cursor.fetchone()
        return stats
        
    finally:
        cursor.close()
        conn.close()

# ==================== ROUTE ROOT ====================

@app.get("/")
def read_root():
    return {"message": "SOS Protection API - Version 2.0 - CORS Configuré", "status": "running"}

# ==================== DÉMARRAGE ====================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8001, reload=True)