from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, Request, Response, Cookie
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext
import httpx

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = "HS256"
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer(auto_error=False)

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str = Field(default_factory=lambda: f"user_{uuid.uuid4().hex[:12]}")
    email: EmailStr
    name: str
    picture: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserSession(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SessionDataRequest(BaseModel):
    session_id: str

# Helper function to get current user from session_token or JWT
async def get_current_user_flexible(request: Request, credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)):
    # Try session_token from cookie first
    session_token = request.cookies.get('session_token')
    
    if session_token:
        session_doc = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
        if not session_doc:
            raise HTTPException(status_code=401, detail="Invalid session")
        
        expires_at = session_doc["expires_at"]
        if isinstance(expires_at, str):
            expires_at = datetime.fromisoformat(expires_at)
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if expires_at < datetime.now(timezone.utc):
            await db.user_sessions.delete_one({"session_token": session_token})
            raise HTTPException(status_code=401, detail="Session expired")
        
        user_doc = await db.users.find_one({"user_id": session_doc["user_id"]}, {"_id": 0})
        if not user_doc:
            raise HTTPException(status_code=401, detail="User not found")
        return user_doc
    
    # Fall back to JWT token
    if credentials:
        try:
            token = credentials.credentials
            payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
            user_doc = await db.users.find_one({"user_id": payload.get("user_id")}, {"_id": 0})
            if not user_doc:
                raise HTTPException(status_code=401, detail="User not found")
            return user_doc
        except jwt.ExpiredSignatureError:
            raise HTTPException(status_code=401, detail="Token expired")
        except jwt.InvalidTokenError:
            raise HTTPException(status_code=401, detail="Invalid token")
    
    raise HTTPException(status_code=401, detail="Not authenticated")

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Task(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    description: Optional[str] = ""
    status: str = "pending"  # pending, in_progress, completed
    priority: str = "medium"  # low, medium, high
    due_date: Optional[datetime] = None
    reminder_time: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    status: Optional[str] = "pending"
    priority: Optional[str] = "medium"
    due_date: Optional[str] = None
    reminder_time: Optional[str] = None

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[str] = None
    reminder_time: Optional[str] = None

class Note(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    content_html: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class NoteCreate(BaseModel):
    title: str
    content_html: str

class NoteUpdate(BaseModel):
    title: Optional[str] = None
    content_html: Optional[str] = None

def create_token(user_id: str, email: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(request: Request):
    try:
        # Try Authorization header first
        auth_header = request.headers.get("authorization")
        if not auth_header:
            # Try custom header as fallback for testing
            auth_header = request.headers.get("x-auth-token")
            if auth_header:
                token = auth_header
            else:
                logger.error("No authorization header found")
                raise HTTPException(status_code=401, detail="No credentials provided")
        else:
            # Extract token from Bearer format
            if not auth_header.startswith("Bearer "):
                logger.error("Invalid authorization header format")
                raise HTTPException(status_code=401, detail="Invalid authorization header")
            token = auth_header.split(" ")[1]
        
        logger.info(f"Received token: {token[:20]}...")
        
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        logger.info(f"Token decoded successfully for user: {payload.get('email')}")
        return payload
    except jwt.ExpiredSignatureError:
        logger.error("Token expired")
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError as e:
        logger.error(f"Invalid token: {e}")
        raise HTTPException(status_code=401, detail="Invalid token")
    except Exception as e:
        logger.error(f"Unexpected error in get_current_user: {e}")
        raise HTTPException(status_code=401, detail="Authentication failed")

@api_router.post("/auth/session")
async def create_session(data: SessionDataRequest, response: Response):
    """Exchange session_id for user data and set session cookie"""
    try:
        async with httpx.AsyncClient() as client:
            emergent_response = await client.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": data.session_id},
                timeout=10.0
            )
            
            if emergent_response.status_code != 200:
                error_detail = emergent_response.text
                logger.error(f"Emergent Auth API error: {emergent_response.status_code} - {error_detail}")
                raise HTTPException(status_code=401, detail=f"Invalid session ID: {error_detail}")
            
            session_data = emergent_response.json()
            logger.info(f"Session data received for email: {session_data.get('email')}")
        
        # Create or update user
        user_doc = await db.users.find_one({"email": session_data["email"]}, {"_id": 0})
        
        if user_doc:
            # Update existing user
            await db.users.update_one(
                {"email": session_data["email"]},
                {"$set": {
                    "name": session_data["name"],
                    "picture": session_data.get("picture")
                }}
            )
            user_id = user_doc["user_id"]
        else:
            # Create new user
            user = User(
                email=session_data["email"],
                name=session_data["name"],
                picture=session_data.get("picture")
            )
            user_doc = user.model_dump()
            user_doc['created_at'] = user_doc['created_at'].isoformat()
            await db.users.insert_one(user_doc)
            user_id = user.user_id
        
        # Store session in database
        session_token = session_data["session_token"]
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)
        
        session = UserSession(
            user_id=user_id,
            session_token=session_token,
            expires_at=expires_at
        )
        session_doc = session.model_dump()
        session_doc['created_at'] = session_doc['created_at'].isoformat()
        session_doc['expires_at'] = session_doc['expires_at'].isoformat()
        
        await db.user_sessions.insert_one(session_doc)
        
        # Set httpOnly cookie
        response.set_cookie(
            key="session_token",
            value=session_token,
            httponly=True,
            secure=True,
            samesite="none",
            path="/",
            max_age=7 * 24 * 60 * 60
        )
        
        # Return user data
        user_data = await db.users.find_one({"user_id": user_id}, {"_id": 0})
        return {"user": user_data}
        
    except httpx.RequestError as e:
        raise HTTPException(status_code=500, detail="Failed to verify session")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user_flexible)):
    """Get current user from session token or JWT"""
    return current_user

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    """Logout user and clear session"""
    session_token = request.cookies.get('session_token')
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out successfully"}

@api_router.post("/auth/register")
async def register(data: UserRegister):
    existing = await db.users.find_one({"email": data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(email=data.email, name=data.name)
    user_doc = user.model_dump()
    user_doc['password_hash'] = pwd_context.hash(data.password)
    user_doc['created_at'] = user_doc['created_at'].isoformat()
    
    await db.users.insert_one(user_doc)
    token = create_token(user.user_id, user.email)
    return {"token": token, "user": {"user_id": user.user_id, "email": user.email, "name": user.name}}

@api_router.post("/auth/login")
async def login(data: UserLogin):
    user_doc = await db.users.find_one({"email": data.email}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not pwd_context.verify(data.password, user_doc['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user_doc['user_id'], user_doc['email'])
    return {"token": token, "user": {"user_id": user_doc['user_id'], "email": user_doc['email'], "name": user_doc['name']}}

@api_router.get("/debug/headers")
async def debug_headers(request: Request):
    headers = dict(request.headers)
    return {"headers": headers}

@api_router.get("/tasks", response_model=List[Task])
async def get_tasks(request: Request, current_user: dict = Depends(get_current_user)):
    tasks = await db.tasks.find({"user_id": current_user['user_id']}, {"_id": 0}).to_list(1000)
    for task in tasks:
        for field in ['created_at', 'updated_at', 'due_date', 'reminder_time']:
            if field in task and task[field] and isinstance(task[field], str):
                task[field] = datetime.fromisoformat(task[field])
    return tasks

@api_router.post("/tasks", response_model=Task)
async def create_task(request: Request, data: TaskCreate, current_user: dict = Depends(get_current_user)):
    task = Task(user_id=current_user['user_id'], **data.model_dump(exclude_unset=True))
    if data.due_date:
        task.due_date = datetime.fromisoformat(data.due_date)
    if data.reminder_time:
        task.reminder_time = datetime.fromisoformat(data.reminder_time)
    
    task_doc = task.model_dump()
    for field in ['created_at', 'updated_at', 'due_date', 'reminder_time']:
        if task_doc.get(field):
            task_doc[field] = task_doc[field].isoformat()
    
    await db.tasks.insert_one(task_doc)
    return task

@api_router.put("/tasks/{task_id}", response_model=Task)
async def update_task(request: Request, task_id: str, data: TaskUpdate, current_user: dict = Depends(get_current_user)):
    task_doc = await db.tasks.find_one({"id": task_id, "user_id": current_user['user_id']}, {"_id": 0})
    if not task_doc:
        raise HTTPException(status_code=404, detail="Task not found")
    
    update_data = data.model_dump(exclude_unset=True)
    if 'due_date' in update_data and update_data['due_date']:
        update_data['due_date'] = datetime.fromisoformat(update_data['due_date']).isoformat()
    if 'reminder_time' in update_data and update_data['reminder_time']:
        update_data['reminder_time'] = datetime.fromisoformat(update_data['reminder_time']).isoformat()
    
    update_data['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.tasks.update_one({"id": task_id}, {"$set": update_data})
    updated_task = await db.tasks.find_one({"id": task_id}, {"_id": 0})
    
    for field in ['created_at', 'updated_at', 'due_date', 'reminder_time']:
        if field in updated_task and updated_task[field] and isinstance(updated_task[field], str):
            updated_task[field] = datetime.fromisoformat(updated_task[field])
    
    return Task(**updated_task)

@api_router.delete("/tasks/{task_id}")
async def delete_task(task_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.tasks.delete_one({"id": task_id, "user_id": current_user['user_id']})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted"}

@api_router.get("/notes", response_model=List[Note])
async def get_notes(current_user: dict = Depends(get_current_user)):
    notes = await db.notes.find({"user_id": current_user['user_id']}, {"_id": 0}).to_list(1000)
    for note in notes:
        for field in ['created_at', 'updated_at']:
            if field in note and note[field] and isinstance(note[field], str):
                note[field] = datetime.fromisoformat(note[field])
    return notes

@api_router.post("/notes", response_model=Note)
async def create_note(data: NoteCreate, current_user: dict = Depends(get_current_user)):
    note = Note(user_id=current_user['user_id'], **data.model_dump())
    note_doc = note.model_dump()
    note_doc['created_at'] = note_doc['created_at'].isoformat()
    note_doc['updated_at'] = note_doc['updated_at'].isoformat()
    
    await db.notes.insert_one(note_doc)
    return note

@api_router.put("/notes/{note_id}", response_model=Note)
async def update_note(note_id: str, data: NoteUpdate, current_user: dict = Depends(get_current_user)):
    note_doc = await db.notes.find_one({"id": note_id, "user_id": current_user['user_id']}, {"_id": 0})
    if not note_doc:
        raise HTTPException(status_code=404, detail="Note not found")
    
    update_data = data.model_dump(exclude_unset=True)
    update_data['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.notes.update_one({"id": note_id}, {"$set": update_data})
    updated_note = await db.notes.find_one({"id": note_id}, {"_id": 0})
    
    for field in ['created_at', 'updated_at']:
        if field in updated_note and updated_note[field] and isinstance(updated_note[field], str):
            updated_note[field] = datetime.fromisoformat(updated_note[field])
    
    return Note(**updated_note)

@api_router.delete("/notes/{note_id}")
async def delete_note(note_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.notes.delete_one({"id": note_id, "user_id": current_user['user_id']})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Note not found")
    return {"message": "Note deleted"}

@api_router.get("/reminders/upcoming")
async def get_upcoming_reminders(current_user: dict = Depends(get_current_user)):
    now = datetime.now(timezone.utc)
    upcoming_time = now + timedelta(hours=24)
    
    tasks = await db.tasks.find({
        "user_id": current_user['user_id'],
        "reminder_time": {"$gte": now.isoformat(), "$lte": upcoming_time.isoformat()}
    }, {"_id": 0}).to_list(100)
    
    return tasks

cors_origins = os.environ.get('CORS_ORIGINS', '*')
if cors_origins == '*':
    cors_origins_list = ['*']
else:
    cors_origins_list = [origin.strip() for origin in cors_origins.split(',')]

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=cors_origins_list,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"]
)

app.include_router(api_router)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()