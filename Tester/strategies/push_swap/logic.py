import os
import subprocess
import logging
import stat
from typing import Dict, List, Tuple, Optional

# Configure logger if not already configured, though main.py usually handles it.
# We will rely on the root logger which main.py sets up.
logger = logging.getLogger(__name__)

class PushSwapLogicTester:
    """
    Test strategy for push_swap logic (sorting correctness and performance).
    Standalone class since base strategy is not available.
    """
    
    def __init__(self, repo_path: str):
        self.repo_path = repo_path
        self.push_swap_path = self._locate_executable("push_swap", repo_path)
        self.checker_path = self._locate_checker()
        self.valgrind_suppressions = os.path.join(os.path.dirname(__file__), "valgrind.supp")

    def _locate_executable(self, name: str, path: str) -> str:
        """Helper to locate executable since we don't have base class"""
        target = os.path.join(path, name)
        # Fix: Ensure logic matches compiler check and be robust
        if os.path.isfile(target):
            # Try to ensure executable permissions
            try:
                st = os.stat(target)
                os.chmod(target, st.st_mode | stat.S_IEXEC)
                return target
            except Exception as e:
                logging.warning(f"Failed to chmod {target}: {e}")
                # Return it anyway if it enters here, maybe it works
                return target
        
        logging.warning(f"_locate_executable failed: {target} not found")
        return ""

    def _locate_checker(self) -> str:
        """Locate the checker execution logic."""
        # Check standard locations or use the provided one in tester/bin
        common_paths = [
            "/usr/local/bin/checker_linux",
            os.path.join(self.repo_path, "checker_linux"),
            os.path.join(self.repo_path, "checker"),
        ]
        
        for path in common_paths:
            if os.path.isfile(path):
                # Ensure executable
                try:
                    st = os.stat(path)
                    os.chmod(path, st.st_mode | stat.S_IEXEC)
                    return path
                except:
                    pass
            
        return ""

    def _run_command(self, command: List[str], timeout: int = 15) -> Tuple[int, str, str]:
        """
        Run a shell command with timeout.
        
        Args:
            command: Command list
            timeout: Timeout in seconds (increased for safety)
            
        Returns:
            Tuple of (returncode, stdout, stderr)
        """
        try:
            # LOGGING: Log the exact command for user visibility
            cmd_str = " ".join(command)
            logging.info(f"Executing: {cmd_str}")
            
            result = subprocess.run(
                command,
                capture_output=True,
                text=True,
                timeout=timeout,
                cwd=self.repo_path
            )
            
            # LOGGING: Log output for debugging (essential for Moves: 0 diagnosis)
            if result.stdout:
                # Log only first 500 chars to avoid blowing up log file on huge output
                preview = result.stdout.strip()[:1000]
                if len(result.stdout) > 1000: preview += "..."
                logging.info(f"STDOUT ({len(result.stdout)} chars):\n{preview}")
            if result.stderr:
                logging.info(f"STDERR ({len(result.stderr)} chars):\n{result.stderr.strip()}")
                
            return result.returncode, result.stdout, result.stderr
        except subprocess.TimeoutExpired:
            logging.error(f"Command timed out: {cmd_str}")
            return -1, "", "Timeout"
        except Exception as e:
            logging.error(f"Command failed: {cmd_str} -> {str(e)}")
            return -1, "", str(e)

    def _count_moves(self, output: str) -> int:
        if not output:
            return 0
        lines = [line.strip() for line in output.strip().split('\n') if line.strip()]
        valid_moves = ['sa', 'sb', 'ss', 'pa', 'pb', 'ra', 'rb', 'rr', 'rra', 'rrb', 'rrr']
        return sum(1 for line in lines if line in valid_moves)
    
    def _check_error(self, output: str) -> bool:
        # Strict error check
        error_indicators = ["Error", "error", "ERROR", "invalid", "Invalid"]
        return any(indicator in output for indicator in error_indicators)
    
    def execute_push_swap(self, numbers: str) -> Dict:
        if not self.push_swap_path:
            logging.error(f"push_swap executable not found at {self.repo_path}")
            return {
                "success": False,
                "error": "push_swap executable not found",
                "moves": 0,
                "output": "",
                "stderr": "push_swap executable not found"
            }
        
        returncode, stdout, stderr = self._run_command([self.push_swap_path] + numbers.split())
        
        result = {
            "success": returncode == 0 and not self._check_error(stdout + stderr),
            "returncode": returncode,
            "output": stdout,
            "stderr": stderr,
            "moves": self._count_moves(stdout),
            "error": self._check_error(stdout + stderr)
        }
        return result
    
    def validate_with_checker(self, numbers: str, output: str) -> Dict:
        if not self.checker_path:
            return {
                "validated": False,
                "status": "SKIP",
                "message": "Checker not found",
                "result": None
            }
        
        try:
            logging.info(f"Running checker validation on output ({len(output)} chars)")
            
            # Re-run piping logic safely
            push_swap_proc = subprocess.Popen(
                [self.push_swap_path] + numbers.split(),
                stdout=subprocess.PIPE,
                cwd=self.repo_path,
                text=True
            )
            
            checker_proc = subprocess.Popen(
                [self.checker_path] + numbers.split(),
                stdin=push_swap_proc.stdout,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                cwd=self.repo_path,
                text=True
            )
            
            if push_swap_proc.stdout:
                push_swap_proc.stdout.close()
                
            stdout, stderr = checker_proc.communicate(timeout=10)
            result = stdout.strip()
            
            logging.info(f"Checker Output: {result}")
            if stderr:
                logging.info(f"Checker Stderr: {stderr}")

            if "rosetta" in stderr.lower() or "exec format error" in stderr.lower():
                return {"validated": False, "status": "CRIT", "message": "Rosetta/Arch Error", "result": stderr}

            if not result:
                if checker_proc.returncode != 0:
                     return {"validated": False, "status": "ERR", "message": f"Checker Failed (Exit: {checker_proc.returncode})", "result": stderr}
                return {"validated": False, "status": "KO", "message": "Result: KO", "result": stderr}

            return {"validated": True, "status": "OK" if result == "OK" else "KO", "message": result, "result": result}
            
        except subprocess.TimeoutExpired:
            return {"validated": False, "status": "TIMEOUT", "message": "Checker timed out", "result": None}
        except Exception as e:
            return {"validated": False, "status": "ERROR", "message": str(e), "result": None}

    def check_memory_leaks(self, numbers: str) -> Dict:
        """
        Check for memory leaks using valgrind.
        """
        valgrind_check = self._run_command(["which", "valgrind"])
        if valgrind_check[0] != 0:
            return {"checked": False, "has_leaks": None, "message": "Valgrind not available"}
        
        cmd = ["valgrind", "--leak-check=full", "--show-leak-kinds=all", self.push_swap_path] + numbers.split()
        returncode, stdout, stderr = self._run_command(cmd)
        leak_summary = stderr if stderr else stdout
        no_leaks = "All heap blocks were freed -- no leaks are possible" in leak_summary
        return {"checked": True, "has_leaks": not no_leaks, "message": "No leaks detected" if no_leaks else "Potential leaks detected", "details": leak_summary}

    def evaluate_performance(self, moves: int, number_count: int) -> Dict:
        if number_count == 100:
            if moves < 700: return {"status": "Excellent", "points": 5}
            elif moves < 1500: return {"status": "Good", "points": 1}
            else: return {"status": "Fail", "points": 0}
        elif number_count == 500:
            if moves < 5500: return {"status": "Excellent", "points": 5}
            elif moves < 11500: return {"status": "Good", "points": 1}
            else: return {"status": "Fail", "points": 0}
        return {"status": "N/A", "points": 0}

    def run_single_test(self, numbers: str, test_name: str = "custom") -> Dict:
        logging.info(f"--- Running Test: {test_name} ---")
        logging.info(f"Input Numbers: {numbers}")
        
        exec_res = self.execute_push_swap(numbers)
        val_res = self.validate_with_checker(numbers, exec_res["output"])
        
        failed = False
        fail_reason = ""
        
        if not exec_res["success"] and not exec_res["output"]:
            failed = True
            fail_reason = exec_res.get("error", "Execution Failed")
        elif val_res["status"] != "OK":
            failed = True
            fail_reason = f"Checker: {val_res['status']}"
        
        # Check memory leaks
        memory_result = self.check_memory_leaks(numbers)
        
        final_res = {
            "test_name": test_name,
            "status": "KO" if failed else "OK",
            "number_count": len(numbers.split()),
            "moves": exec_res["moves"],
            "output": exec_res["output"],
            "stderr": exec_res["stderr"], 
            "validation": val_res,
            "error": fail_reason if failed else None,
            "leak": not memory_result.get("has_leaks", True), 
            "memory_details": memory_result
        }
        
        logging.info(f"Test Finished. Status: {final_res['status']}, Moves: {final_res['moves']}")
        return final_res

    def run_virtualizator_test(self, numbers: str) -> Dict:
        """
        Special method for Virtualizator. 
        Only runs push_swap and returns output/moves. No checker, no leak check (unless optional).
        """
        logging.info(f"--- Running Virtualizator Execution ---")
        logging.info(f"Input Numbers: {numbers}")
        
        exec_res = self.execute_push_swap(numbers)
        
        # Even if 'success' is False (e.g. non-zero exit code), we return what we have.
        # Virtualizator frontend handles the display.
        
        return {
            "status": "OK" if exec_res["output"] else "FAILURE", # Status is 'OK' if we got ANY output to visualize
            "moves": exec_res["moves"],
            "output": exec_res["output"],
            "stderr": exec_res["stderr"],
            "valid_moves": True # Trusted for visualization
        }

    def run_test_suite(self, test_cases: Dict[str, str]) -> List[Dict]:
        """
        Run multiple test cases.
        """
        results = []
        for test_name, numbers in test_cases.items():
            result = self.run_single_test(numbers, test_name)
            results.append(result)
        return results
