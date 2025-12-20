from fastapi import FastAPI, BackgroundTasks
from pydantic import BaseModel
from utils.git_manager import GitManager
from fastapi.middleware.cors import CORSMiddleware
import uuid

app = FastAPI()
git_manager = GitManager()

class TestRequest(BaseModel):
    repo_url: str

# CORS Ayarı: Next.js'in Python'a ulaşmasına izin verir
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Geliştirme aşamasında her yerden gelen isteğe izin ver
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "Tester is online"}

@app.post("/test")
async def start_test(request: TestRequest):
    # Senin istediğin karmaşıklığı önlemek için benzersiz ID oluşturuyoruz
    test_id = str(uuid.uuid4())[:8]
    
    # Şimdilik senkron çalıştırıyoruz, ileride BackgroundTasks ekleyeceğiz
    result = git_manager.clone_repo(request.repo_url)
    
    return {
        "test_id": test_id,
        "result": result
    }