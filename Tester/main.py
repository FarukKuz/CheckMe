import uuid
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from utils.git_manager import GitManager

app = FastAPI()
git_manager = GitManager()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class TestRequest(BaseModel):
    repo_url: str

@app.post("/test")
async def start_test(request: TestRequest):
    # 1. Benzersiz bir Test ID oluştur (UUID'nin ilk 8 karakteri yeterli)
    test_id = str(uuid.uuid4())[:8]
    
    # 2. Klonlama işlemini başlat
    result = git_manager.clone_repo(request.repo_url, test_id)
    
    # 3. Sonucu dön
    return {
        "test_id": test_id,
        "result": result
    }