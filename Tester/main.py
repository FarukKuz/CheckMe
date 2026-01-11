import uuid
import json
from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from utils.git_manager import GitManager
from utils.compiler import Compiler
from strategies.push_swap.logic import PushSwapLogicTester
from strategies.push_swap.utils.number_generator import NumberGenerator
from strategies.push_swap.integration import PushSwapIntegrationTester
from strategies.libft.integration import LibftIntegrationTester
from strategies.libft.logic import LibftLogicTester

import logging
import time
from starlette.requests import Request
import os

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[
        logging.StreamHandler()
    ]
)
logger = logging.getLogger("tester")

app = FastAPI()
git_manager = GitManager()
compiler = Compiler()

@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    logger.info(f"{request.method} {request.url.path} - Status: {response.status_code} - Time: {process_time:.4f}s")
    return response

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

class LibftTestRequest(BaseModel):
    repo_url: str
    include_bonus: bool = False

@app.post("/test")
async def start_test(request: TestRequest):
    test_id = str(uuid.uuid4())[:8]
    
    # SETUP PER-TEST LOGGING
    # Create test directory explicitly to hose the log file
    test_dir = f"/app/storage/{test_id}"
    os.makedirs(test_dir, exist_ok=True)
    
    log_file = os.path.join(test_dir, "test.log")
    file_handler = logging.FileHandler(log_file)
    file_handler.setFormatter(logging.Formatter("%(asctime)s [%(levelname)s] %(name)s: %(message)s"))
    logger.addHandler(file_handler)
    
    try:
        logger.info(f"Starting test {test_id} for repo: {request.repo_url}")
        
        # Adım 1: Clone
        clone_res = git_manager.clone_repo(request.repo_url, test_id)
        if clone_res["status"] == "FAILURE":
            logger.error(f"Clone failed for {test_id}")
            return {"test_id": test_id, "result": {"status": "FAILURE"}, "steps": [{"id": 1, "status": "KO", "msg": "Clone Failed"}]}
        
        # Adım 2-6: Makefile ve Derleme Testleri
        repo_path = clone_res["path"]
        
        # Use IntegrationTester to run everything (compilation + logic)
        tester = PushSwapIntegrationTester(repo_path)
        # Run in "quick" mode by default for the main test endpoint to keep it responsive
        results = tester.run_complete_test(test_type="quick")
        
        # Extract steps from results for frontend compatibility
        test_steps = [{"id": 1, "status": "OK", "msg": "Clone Successful"}] # Clone successful
        
        # Add compilation steps
        if results.get("compilation", {}).get("details"):
            test_steps.extend(results["compilation"]["details"])
        
        # Add logic test summary as a step
        logic_summary = results.get("summary", {})
        logic_status = logic_summary.get("overall_status", "UNKNOWN")
        
        # Detailed Steps for each random test case
        logic_tests_data = results.get("logic_tests") or {}
        logic_results = logic_tests_data.get("results", [])
        
        # Sort results to have small tests first
        # This assumes test_name is sortable or fixed list
        
        step_id_counter = 7
        for res in logic_results:
            test_name = res.get("test_name", "Unknown")
            status = res.get("status", "KO")
            input_count = res.get("number_count", 0)
            
            # Format message
            msg = f"Logic Test: {test_name}"
            if status != "OK":
                if res.get("error"):
                    msg += " (Output Error)"
                elif res.get("validation", {}).get("status") != "OK":
                    msg += f" (Checker: {res.get('validation', {}).get('status')})"
                else:
                    msg += f" (Moves: {res.get('moves')})"
            else:
                 msg += f" (Passed, {res.get('moves')} moves)"
                 
            test_steps.append({
                "id": step_id_counter,
                "status": status,
                "msg": msg
            })
            step_id_counter += 1
    
        if results.get("compilation", {}).get("status") != "OK":
             comp_res = results.get("compilation", {})
             logger.error(f"Test {test_id} compilation failed.")
             # Extract error details from the specific failed step if available & log it
             details = comp_res.get("details", [])
             for step in details:
                 if step.get("status") != "OK" and step.get("errors"):
                     logger.error(f"Step {step['id']} Details:\n{step['errors']}")
        
        # LOG ALL RESULTS (SUCCESS OR FAILURE)
        for res in logic_results:
             # Determine "Actual" reason
             actual = "Unknown"
             if res.get("status") == "OK":
                 actual = f"OK (Moves: {res.get('moves')})"
             elif res.get("error"):
                 actual = f"Error in output (stderr: {res.get('stderr', '')})"
             elif res.get("validation", {}).get("status") != "OK":
                 actual = f"Checker: {res.get('validation', {}).get('message', 'KO')}"
             elif res.get("leak") is False:
                 actual = "Memory Leak Detected"
             elif res.get("status") == "KO":
                 actual = f"KO (Moves: {res.get('moves')})"
             
             log_level = logging.INFO if res.get("status") == "OK" else logging.WARNING
             
             logger.log(
                 log_level,
                 f"\n[TEST DETAIL] Test {test_id}\n"
                 f"  Case:     {res.get('test_name')}\n"
                 f"  Input:    {res.get('input')}\n"
                 f"  Expected: OK (Sorted & Valid Moves)\n"
                 f"  Actual:   {actual}\n"
                 f"  Status:   {res['status']}\n"
             )
        
        final_status = "SUCCESS" if logic_status == "SUCCESS" else "FAILURE"
        
        logger.info(f"Test {test_id} completed with status: {final_status}")
        
        # Separate standard checks (steps 1-6) from logic test steps (7+)
        standard_checks = [step for step in test_steps if step["id"] <= 6]
        
        # Build logicTests array for the table with INPUT, EXPECTED, OUTPUT, RESULT
        logic_tests_for_table = []
        for res in logic_results:
            logic_tests_for_table.append({
                "input": res.get("input", ""),
                "expected": res.get("expected", "OK (Sorted & Valid)"),
                "output": res.get("output", res.get("stderr", "")),
                "status": res.get("status", "KO")
            })
        
        return {
            "test_id": test_id,
            "result": {
                "project": clone_res["project"], 
                "status": final_status,
                "logic_summary": logic_summary,
                "grade": results.get("grade")
            },
            "steps": standard_checks,
            "logicTests": logic_tests_for_table
        }
    finally:
        # Cleanup logger handler
        logger.removeHandler(file_handler)
        file_handler.close()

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
        # Setup Visualizer Logging
        log_file = os.path.join(request.repo_path, "visualizer.log")
        file_handler = logging.FileHandler(log_file)
        file_handler.setFormatter(logging.Formatter("%(asctime)s [%(levelname)s] Visualizer: %(message)s"))
        logger.addHandler(file_handler)

        logger.info(f"Running Visualizer test: {request.test_name}")
        
        tester = PushSwapLogicTester(request.repo_path)
        result = tester.run_single_test(request.numbers, request.test_name)
        
        logger.info(f"Result: {result['status']}, Moves: {result.get('moves')}")
        logger.removeHandler(file_handler)
        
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
    return {"status": "ok", "service": "checkme-tester", "projects": ["push_swap", "libft"]}

@app.post("/test/integration")
async def run_integration_test(request: LogicTestRequest):
    """
    Run complete integration test: compilation + logic tests + grading.
    """
    try:
        # Run the test
        tester = PushSwapIntegrationTester(request.repo_path)
        
        # Use new Visualizer-specific method
        # Assuming request.numbers is available for custom execution,
        # but LogicTestRequest does not have 'numbers'.
        # This part of the instruction seems to be for a different request type or context.
        # For now, we'll keep the original run_complete_test logic,
        # but if the intent was to use run_custom_execution, the request type needs adjustment.
        results = tester.run_complete_test(
            test_type=request.test_type,
            seed=request.seed
        )
        
        # Calculate grade
        grade = tester.get_grade(results)
        results["grade"] = grade
        
        # Log to visualizer specific file if possible, or main logger
        # The logic.py logging already handles logging to file if configured, 
        # but here we can add a high level log
        # This log line was part of the instruction's provided code block,
        # but 'result' is not defined here, 'results' is.
        # logger.info(f"Visualizer Result: Status={result['status']}, Moves={result.get('moves', 0)}")
        
        return results
    
    except Exception as e:
        return {
            "error": str(e),
            "compilation": None,
            "logic_tests": None,
            "grade": {"grade": "F", "reason": f"Error: {str(e)}"},
            "summary": {"overall_status": "ERROR"}
        }

@app.post("/test/libft")
async def start_libft_test(request: LibftTestRequest):
    """
    Run complete libft test using Tripouille/libftTester.
    """
    test_id = str(uuid.uuid4())[:8]
    
    test_dir = f"/app/storage/{test_id}"
    os.makedirs(test_dir, exist_ok=True)
    
    log_file = os.path.join(test_dir, "test.log")
    file_handler = logging.FileHandler(log_file)
    file_handler.setFormatter(logging.Formatter("%(asctime)s [%(levelname)s] %(name)s: %(message)s"))
    logger.addHandler(file_handler)
    
    try:
        logger.info(f"Starting libft test {test_id} for repo: {request.repo_url}")
        
        clone_res = git_manager.clone_repo(request.repo_url, test_id)
        if clone_res["status"] == "FAILURE":
            logger.error(f"Clone failed for {test_id}")
            return {
                "test_id": test_id,
                "result": {"status": "FAILURE"},
                "steps": [{"id": 1, "status": "KO", "msg": "Clone Failed"}]
            }
        
        repo_path = clone_res["path"]
        tester = LibftIntegrationTester(repo_path)
        results = tester.run_complete_test(include_bonus=request.include_bonus)
        
        test_steps = [{"id": 1, "status": "OK", "msg": "Clone Successful"}]
        
        if results.get("compilation", {}).get("details"):
            test_steps.extend(results["compilation"]["details"])
        
        logic_tests = []
        if results.get("logic_tests", {}).get("mandatory", {}).get("results"):
            for func_result in results["logic_tests"]["mandatory"]["results"]:
                logic_tests.append({
                    "test_name": func_result["function"],
                    "expected": f"{func_result.get('total', 0)} tests pass",
                    "output": f"{func_result.get('passed', 0)}/{func_result.get('total', 0)} passed",
                    "status": func_result["status"],
                    "cases": func_result.get("cases", [])
                })
        
        final_status = "SUCCESS" if results.get("summary", {}).get("overall_status") == "SUCCESS" else "FAILURE"
        
        logger.info(f"Libft test {test_id} completed with status: {final_status}")
        
        return {
            "test_id": test_id,
            "result": {
                "project": "libft",
                "status": final_status,
                "summary": results.get("summary", {})
            },
            "steps": test_steps,
            "logicTests": logic_tests
        }
    
    finally:
        logger.removeHandler(file_handler)
        file_handler.close()


@app.post("/test/libft/stream")
async def stream_libft_test(request: LibftTestRequest):
    """
    Stream libft test results using Server-Sent Events.
    Each function result is sent as it completes.
    """
    import asyncio
    import queue
    import threading
    
    test_id = str(uuid.uuid4())[:8]
    result_queue = queue.Queue()
    
    def run_tests():
        try:
            clone_res = git_manager.clone_repo(request.repo_url, test_id)
            result_queue.put({"type": "start", "test_id": test_id})
            
            if clone_res["status"] == "FAILURE":
                result_queue.put({"type": "error", "message": "Clone failed"})
                result_queue.put(None)
                return
            
            result_queue.put({"type": "step", "id": 1, "status": "OK", "msg": "Clone Successful"})
            
            repo_path = clone_res["path"]
            comp = Compiler()
            compilation_result = comp.check_all(repo_path, expected_name="libft.a")
            
            for step in compilation_result:
                result_queue.put({"type": "step", **step})
            
            if not all(s["status"] == "OK" for s in compilation_result):
                result_queue.put({"type": "error", "message": "Compilation failed"})
                result_queue.put(None)
                return
            
            tester = LibftLogicTester(repo_path)
            setup_result = tester.setup_tester()
            
            if setup_result["status"] != "OK":
                result_queue.put({"type": "error", "message": setup_result["message"]})
                result_queue.put(None)
                return
            
            result_queue.put({"type": "info", "message": "libftTester ready"})
            
            passed = 0
            total = 0
            
            for result in tester.stream_mandatory_tests():
                total += 1
                if result["status"] == "OK":
                    passed += 1
                result_queue.put({"type": "test", **result})
            
            if request.include_bonus:
                for result in tester.stream_bonus_tests():
                    total += 1
                    if result["status"] == "OK":
                        passed += 1
                    result_queue.put({"type": "test", "bonus": True, **result})
            
            result_queue.put({
                "type": "complete",
                "passed": passed,
                "total": total,
                "pass_rate": (passed / total * 100) if total > 0 else 0
            })
        except Exception as e:
            result_queue.put({"type": "error", "message": str(e)})
        finally:
            result_queue.put(None)
    
    thread = threading.Thread(target=run_tests)
    thread.start()
    
    async def generate_events():
        while True:
            try:
                result = await asyncio.get_event_loop().run_in_executor(
                    None, result_queue.get, True, 1.0
                )
                if result is None:
                    break
                yield f"data: {json.dumps(result)}\n\n"
            except queue.Empty:
                continue
    
    return StreamingResponse(
        generate_events(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )