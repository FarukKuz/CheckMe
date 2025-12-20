import uuid
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from utils.git_manager import GitManager
from utils.compiler import Compiler

app = FastAPI()
git_manager = GitManager()

compiler = Compiler()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TestRequest(BaseModel):
    repo_url: str

@app.post("/test")
async def start_test(request: TestRequest):
    test_id = str(uuid.uuid4())[:8]
    
    # Adım 1: Clone
    clone_res = git_manager.clone_repo(request.repo_url, test_id)
    if clone_res["status"] == "FAILURE":
        return {"test_id": test_id, "result": {"status": "FAILURE"}, "steps": [{"id": 1, "status": "KO"}]}
    
    # Adım 2-6: Makefile ve Derleme Testleri
    repo_path = clone_res["path"]
    test_steps = [{"id": 1, "status": "OK"}] # Clone başarılı
    
    compiler_results = compiler.check_all(repo_path, "push_swap")
    test_steps.extend(compiler_results)
    
    # Genel durum: Eğer herhangi bir adım KO ise final FAILURE
    final_status = "SUCCESS" if all(s["status"] == "OK" for s in test_steps) else "FAILURE"
    
    return {
        "test_id": test_id,
        "result": {"project": clone_res["project"], "status": final_status},
        "steps": test_steps
    }