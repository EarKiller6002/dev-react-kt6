from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session

from models import Base, User, Thread, Post
from schemas import (
    UserCreate, UserOut, Token,
    ThreadCreate, ThreadSummaryOut, ThreadDetailOut,
    PostCreate, PostOut
)
from auth import (
    get_password_hash, verify_password,
    create_access_token, get_current_user_factory
)

SQLALCHEMY_DATABASE_URL = "sqlite:///./forum.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

get_current_user = get_current_user_factory(get_db)

app = FastAPI(title="NexusForum API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def seed_data():
    db = SessionLocal()
    if not db.query(User).first():
        admin = User(username="admin", hashed_password=get_password_hash("admin123"), role="admin")
        db.add(admin)
        db.commit()
        db.refresh(admin)

        t1 = Thread(
            title="Добро пожаловать в шаблон Indie-Talkie Forum Engine!",
            content="Этот форум-движок спроектирован как чистый фундамент для будущих сообществ. Здесь настроены JWT, Zustand и строгая типизация.",
            category="Объявления",
            author_id=admin.id
        )
        t2 = Thread(
            title="Архитектура React + FastAPI в 2026 году",
            content="Обсуждаем лучшие практики разделения слоев, работу с дискриминированными union-типами и кеширование.",
            category="Разработка",
            author_id=admin.id
        )
        db.add_all([t1, t2])
        db.commit()
        db.refresh(t1)

        p1 = Post(content="Отличная база для старта!", thread_id=t1.id, author_id=admin.id)
        db.add(p1)
        db.commit()
    db.close()

@app.post("/api/auth/register", response_model=Token)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.username == user_in.username).first():
        raise HTTPException(status_code=400, detail="Пользователь с таким именем уже существует")
    user = User(username=user_in.username, hashed_password=get_password_hash(user_in.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token({"sub": user.username})
    return {"access_token": token, "token_type": "bearer", "user": user}

@app.post("/api/auth/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Неверный логин или пароль")
    token = create_access_token({"sub": user.username})
    return {"access_token": token, "token_type": "bearer", "user": user}

@app.get("/api/auth/me", response_model=UserOut)
def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user

@app.get("/api/threads", response_model=List[ThreadSummaryOut])
def get_threads(category: Optional[str] = None, search: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Thread)
    if category and category != "Все":
        query = query.filter(Thread.category == category)
    if search:
        query = query.filter(Thread.title.ilike(f"%{search}%"))
    
    threads = query.order_by(Thread.created_at.desc()).all()
    return [
        ThreadSummaryOut(
            id=t.id,
            title=t.title,
            category=t.category,
            created_at=t.created_at,
            author=t.author,
            posts_count=len(t.posts)
        )
        for t in threads
    ]

@app.get("/api/threads/{thread_id}", response_model=ThreadDetailOut)
def get_thread(thread_id: int, db: Session = Depends(get_db)):
    thread = db.query(Thread).filter(Thread.id == thread_id).first()
    if not thread:
        raise HTTPException(status_code=404, detail="Тема не найдена")
    return thread

@app.post("/api/threads", response_model=ThreadDetailOut, status_code=status.HTTP_201_CREATED)
def create_thread(
    thread_in: ThreadCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    thread = Thread(
        title=thread_in.title,
        content=thread_in.content,
        category=thread_in.category,
        author_id=current_user.id
    )
    db.add(thread)
    db.commit()
    db.refresh(thread)
    return thread

@app.post("/api/threads/{thread_id}/posts", response_model=PostOut, status_code=status.HTTP_201_CREATED)
def create_post(
    thread_id: int,
    post_in: PostCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    thread = db.query(Thread).filter(Thread.id == thread_id).first()
    if not thread:
        raise HTTPException(status_code=404, detail="Тема не найдена")
    
    post = Post(
        content=post_in.content,
        thread_id=thread_id,
        author_id=current_user.id
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    return post
