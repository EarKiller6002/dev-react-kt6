from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field

class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=4)

class UserOut(BaseModel):
    id: int
    username: str
    role: str

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut

class PostCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=5000)

class PostOut(BaseModel):
    id: int
    content: str
    created_at: datetime
    author: UserOut

    class Config:
        from_attributes = True

class ThreadCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    content: str = Field(..., min_length=5)
    category: str = Field(default="Общее")

class ThreadSummaryOut(BaseModel):
    id: int
    title: str
    category: str
    created_at: datetime
    author: UserOut
    posts_count: int

    class Config:
        from_attributes = True

class ThreadDetailOut(BaseModel):
    id: int
    title: str
    content: str
    category: str
    created_at: datetime
    author: UserOut
    posts: List[PostOut]

    class Config:
        from_attributes = True
