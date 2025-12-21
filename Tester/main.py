import uuid
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from utils.git_manager import GitManager
from utils.compiler import Compiler
from strategies.push_swap.logic import PushSwapLogicTester
from utils.number_generator import NumberGenerator
from strategies.push_swap.integration import PushSwapIntegrationTester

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

class LogicTestRequest(BaseModel):
    repo_path: str
    test_type: str = "full"  # 'quick', 'full', 'performance'
    seed: Optional[int] = None

class CustomTestRequest(BaseModel):
    repo_path: str
    numbers: str
    test_name: str = "custom"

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

@app.post("/test/logic")
async def run_logic_test(request: LogicTestRequest):
    """
    Run comprehensive logic tests on push_swap executable.
    Tests include: execution, validation with checker, memory leaks, and performance.
    """
    try:
        tester = PushSwapLogicTester(request.repo_path)
        number_gen = NumberGenerator(seed=request.seed)
        
        test_cases = {}
        
        if request.test_type == "quick":
            # Quick test with small cases
            test_cases = {
                "small_3": number_gen.generate_random_numbers(3),
                "small_5": number_gen.generate_random_numbers(5),
                "edge_limits": number_gen.generate_edge_case_numbers("limits"),
            }
        
        elif request.test_type == "full":
            # Full test suite
            test_cases = {
                "small_3": number_gen.generate_random_numbers(3),
                "small_5": number_gen.generate_random_numbers(5),
                "medium_100": number_gen.generate_random_numbers(100),
                "large_500": number_gen.generate_random_numbers(500),
                "edge_negative": number_gen.generate_edge_case_numbers("negative"),
                "edge_positive": number_gen.generate_edge_case_numbers("positive"),
                "edge_limits": number_gen.generate_edge_case_numbers("limits"),
                "edge_mixed": number_gen.generate_edge_case_numbers("mixed"),
            }
        
        elif request.test_type == "performance":
            # Performance-focused tests
            test_cases = {
                "perf_100": number_gen.generate_random_numbers(100),
                "perf_500": number_gen.generate_random_numbers(500),
            }
        
        results = tester.run_test_suite(test_cases)
        
        # Calculate summary
        total_tests = len(results)
        passed_tests = sum(1 for r in results if r["status"] == "OK")
        no_leaks = sum(1 for r in results if r["leak"] is True)
        
        summary = {
            "total_tests": total_tests,
            "passed_tests": passed_tests,
            "failed_tests": total_tests - passed_tests,
            "memory_safe": no_leaks,
            "pass_rate": (passed_tests / total_tests * 100) if total_tests > 0 else 0,
        }
        
        return {
            "test_type": request.test_type,
            "summary": summary,
            "results": results
        }
    
    except Exception as e:
        return {
            "error": str(e),
            "test_type": request.test_type,
            "summary": None,
            "results": []
        }

@app.post("/test/custom")
async def run_custom_test(request: CustomTestRequest):
    """
    Run a custom test with specific numbers.
    """
    try:
        tester = PushSwapLogicTester(request.repo_path)
        result = tester.run_single_test(request.numbers, request.test_name)
        
        return {
            "test_name": request.test_name,
            "result": result,
            "success": result["status"] == "OK"
        }
    
    except Exception as e:
        return {
            "error": str(e),
            "test_name": request.test_name,
            "result": None,
            "success": False
        }

@app.get("/test/generate/{count}")
async def generate_test_numbers(count: int, edge_case: Optional[str] = None):
    """
    Generate test numbers.
    
    Args:
        count: Number of integers to generate (3, 5, 100, 500)
        edge_case: Optional edge case type (negative, positive, limits, mixed, duplicates)
    """
    try:
        gen = NumberGenerator()
        
        if edge_case:
            numbers = gen.generate_edge_case_numbers(edge_case)
            test_type = f"edge_{edge_case}"
        else:
            numbers = gen.generate_random_numbers(count)
            test_type = f"random_{count}"
        
        return {
            "test_type": test_type,
            "numbers": numbers,
            "count": len(numbers.split()),
        }
    
    except Exception as e:
        return {
            "error": str(e),
            "numbers": "",
            "count": 0
        }

@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok", "service": "push_swap-tester"}

@app.post("/test/integration")
async def run_integration_test(request: LogicTestRequest):
    """
    Run complete integration test: compilation + logic tests + grading.
    """
    try:
        tester = PushSwapIntegrationTester(request.repo_path)
        results = tester.run_complete_test(
            test_type=request.test_type,
            seed=request.seed
        )
        
        # Calculate grade
        grade = tester.get_grade(results)
        results["grade"] = grade
        
        return results
    
    except Exception as e:
        return {
            "error": str(e),
            "compilation": None,
            "logic_tests": None,
            "grade": {"grade": "F", "reason": f"Error: {str(e)}"},
            "summary": {"overall_status": "ERROR"}
        }