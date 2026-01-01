import os
import subprocess
import logging
import stat
from typing import Dict, List, Tuple

# New Modular Test Imports
from .tests.base import BaseTest
from .tests.errors import OverflowTest, DuplicateTest, InvalidInputTest, MaxIntTest
from .tests.sorting import IdentityTest, ReverseTest, RandomSortingTest
from .tests.performance import Perf100Test, Perf500Test

logger = logging.getLogger(__name__)

class PushSwapLogicTester:
    """
    Test strategy for push_swap logic (sorting correctness and performance).
    Refactored to use modular test classes while maintaining backward compatibility.
    """
    
    def __init__(self, repo_path: str):
        self.repo_path = repo_path
        self.push_swap_path = self._locate_executable("push_swap", repo_path)
        self.checker_path = self._locate_checker()
        self.valgrind_suppressions = os.path.join(os.path.dirname(__file__), "valgrind.supp")
        
        
        # Initialize Test Registry for new modular tests - Initially Empty
        self.tests: List[BaseTest] = []

    def _locate_executable(self, name: str, path: str) -> str:
        target = os.path.join(path, name)
        if os.path.isfile(target):
            try:
                st = os.stat(target)
                os.chmod(target, st.st_mode | stat.S_IEXEC)
                return target
            except Exception as e:
                logging.warning(f"Failed to chmod {target}: {e}")
                return target
        logging.warning(f"_locate_executable failed: {target} not found")
        return ""

    def _locate_checker(self) -> str:
        strategy_bin = os.path.join(os.path.dirname(__file__), "bin", "checker_linux")
        common_paths = [
            strategy_bin,
            "/usr/local/bin/checker_linux",
            os.path.join(self.repo_path, "checker_linux"),
            os.path.join(self.repo_path, "checker"),
        ]
        for path in common_paths:
            if os.path.isfile(path):
                try:
                    st = os.stat(path)
                    os.chmod(path, st.st_mode | stat.S_IEXEC)
                    return path
                except:
                    pass
        return ""

    def _run_command(self, command: List[str], timeout: int = 15) -> Tuple[int, str, str]:
        try:
            cmd_str = " ".join(command)
            logging.info(f"Executing: {cmd_str}")
            
            result = subprocess.run(
                command,
                capture_output=True,
                text=True,
                timeout=timeout,
                cwd=self.repo_path
            )
            
            if result.stdout:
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
        error_indicators = ["Error", "error", "ERROR", "invalid", "Invalid"]
        return any(indicator in output for indicator in error_indicators)

    def prepare_tests(self, test_type: str = "full", seed: int = None):
        """
        Prepare the list of tests to run based on the test type.
        """
        self.tests = []
        
        # Always run error tests for full or verification
        if test_type in ["full", "quick"]:
            self.tests.extend([
                OverflowTest(),
                DuplicateTest(),
                InvalidInputTest(),
                MaxIntTest(),
            ])

        # Correctness Tests
        if test_type == "quick":
            self.tests.extend([
                IdentityTest(5),
                RandomSortingTest(3, seed),
                RandomSortingTest(5, seed),
            ])
        elif test_type == "full":
            self.tests.extend([
                IdentityTest(5),
                ReverseTest(5),
                RandomSortingTest(3, seed),
                RandomSortingTest(5, seed),
                RandomSortingTest(100, seed),
                RandomSortingTest(500, seed),
            ])
        elif test_type == "performance":
            self.tests.extend([
                Perf100Test(),
                Perf500Test(),
            ])

    # ========== LEGACY METHODS FOR BACKWARD COMPATIBILITY ==========

    def execute_push_swap(self, numbers: str) -> Dict:
        """Legacy method for executing push_swap with a string of numbers."""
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

    def validate_with_checker_legacy(self, numbers: str, output: str) -> Dict:
        """Legacy checker validation using string numbers."""
        if not self.checker_path:
            return {
                "validated": False,
                "status": "SKIP",
                "message": "Checker not found",
                "result": None
            }
        
        try:
            logging.info(f"Running checker validation on output ({len(output)} chars)")
            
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

    def check_memory_leaks_legacy(self, numbers: str) -> Dict:
        """Legacy memory leak check using string numbers."""
        valgrind_check = self._run_command(["which", "valgrind"])
        if valgrind_check[0] != 0:
            return {"checked": False, "has_leaks": None, "message": "Valgrind not available"}
        
        cmd = ["valgrind", "--leak-check=full", "--show-leak-kinds=all", self.push_swap_path] + numbers.split()
        returncode, stdout, stderr = self._run_command(cmd)
        leak_summary = stderr if stderr else stdout
        no_leaks = "All heap blocks were freed -- no leaks are possible" in leak_summary
        return {"checked": True, "has_leaks": not no_leaks, "message": "No leaks detected" if no_leaks else "Potential leaks detected", "details": leak_summary}

    def run_single_test(self, numbers: str, test_name: str = "custom") -> Dict:
        """Legacy method for running a single test with string numbers."""
        logging.info(f"--- Running Test: {test_name} ---")
        logging.info(f"Input Numbers: {numbers}")
        
        exec_res = self.execute_push_swap(numbers)
        val_res = self.validate_with_checker_legacy(numbers, exec_res["output"])
        
        failed = False
        fail_reason = ""
        
        if not exec_res["success"] and not exec_res["output"]:
            failed = True
            fail_reason = exec_res.get("error", "Execution Failed")
        elif val_res["status"] != "OK":
            failed = True
            fail_reason = f"Checker: {val_res['status']}"
        
        memory_result = self.check_memory_leaks_legacy(numbers)
        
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

    # ========== NEW MODULAR TEST METHODS ==========

    def execute_test(self, test: BaseTest) -> Dict:
        """Execute a modular test object."""
        logging.info(f"--- Running Test: {test.get_name()} ---")
        
        args = test.generate_args()
        if not self.push_swap_path:
             return {"status": "CRIT", "message": "push_swap executable not found", "test_name": test.get_name(), "moves": 0, "leak": False}
            
        cmd = [self.push_swap_path] + args
        returncode, stdout, stderr = self._run_command(cmd)
        
        moves = self._count_moves(stdout)
        
        validation_result = test.validate(returncode, stdout, stderr, moves)
        
        if validation_result["status"] == "OK" and hasattr(test, "name") and ("Random" in test.name or "Identity" in test.name or "Reverse" in test.name):
             checker_res = self.validate_with_checker(args, stdout)
             if checker_res["status"] != "OK":
                 validation_result = checker_res
        
        
        leak_res = self.check_memory_leaks(args)
        
        # Determine display output based on test type
        # Error tests: show stderr (should contain "Error")
        # Identity/Sorted tests: show empty or moves
        # Sorting tests: show checker result (OK/KO)
        expected = test.get_expected()
        
        if expected == "Error":
            # Error management tests - show stderr
            display_output = stderr.strip() if "Error" in stderr else stdout.strip()
        elif expected == "":
            # Identity/Sorted tests - show empty or actual moves
            display_output = "" if moves == 0 else f"{moves} hamle"
        else:
            # Sorting tests - show checker result
            checker_result = validation_result.get("message", validation_result["status"])
            if validation_result["status"] == "OK":
                display_output = "OK"
            else:
                display_output = checker_result if checker_result else "KO"

        return {
            "test_name": test.get_name(),
            "status": validation_result["status"],
            "input": " ".join(args),
            "expected": test.get_expected(),
            # Use 'output' field for the main result string to show in table
            "output": display_output, 
            "number_count": len(args),
            "moves": moves,
            "raw_output": stdout, # Keep raw stdout if needed
            "stderr": stderr,
            "validation": validation_result,
            "leak": not leak_res.get("has_leaks", True),
            "memory_details": leak_res
        }

    def validate_with_checker(self, args: List[str], output_str: str) -> Dict:
        """Validate with checker using list of args."""
        if not self.checker_path:
             return {"status": "SKIP", "message": "Checker not available"}
        
        try:
            checker_proc = subprocess.Popen(
                [self.checker_path] + args,
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                cwd=self.repo_path,
                text=True
            )
            stdout, stderr = checker_proc.communicate(input=output_str, timeout=10)
            
            result = stdout.strip()
            if result == "OK":
                return {"status": "OK", "message": "Checker OK"}
            else:
                return {"status": "KO", "message": f"Checker KO: {result} {stderr}"}
                
        except Exception as e:
            return {"status": "ERR", "message": str(e)}

    def check_memory_leaks(self, args: List[str]) -> Dict:
        """Check memory leaks using list of args."""
        valgrind_check = self._run_command(["which", "valgrind"])
        if valgrind_check[0] != 0:
            return {"checked": False, "has_leaks": None, "message": "Valgrind not available"}
        
        cmd = ["valgrind", "--leak-check=full", "--show-leak-kinds=all", "--error-exitcode=42", self.push_swap_path] + args
        returncode, stdout, stderr = self._run_command(cmd)
        
        if returncode == 42:
             return {"checked": True, "has_leaks": True, "message": "Leaks detected", "details": stderr}
        
        return {"checked": True, "has_leaks": False, "message": "No leaks detected"}

    def run_test_suite(self, test_cases: Dict[str, str] = None) -> List[Dict]:
        """
        Run test suite.
        If test_cases dict is provided, use legacy mode (backward compatible).
        Otherwise, run the new modular test registry.
        """
        results = []
        
        if test_cases:
            # Legacy mode: use provided test cases
            for test_name, numbers in test_cases.items():
                result = self.run_single_test(numbers, test_name)
                results.append(result)
        else:
            # New mode: use modular test registry
            for test in self.tests:
                result = self.execute_test(test)
                results.append(result)
        
        return results

    def run_visualizer_test(self, numbers: str) -> Dict:
        """Special method for Visualizer."""
        if not self.push_swap_path:
             return {"status": "FAILURE", "moves": 0, "output": "", "stderr": "No executable"}
        
        cmd = [self.push_swap_path] + numbers.split()
        rc, out, err = self._run_command(cmd)
        moves = self._count_moves(out)
        return {
            "status": "OK" if out else "FAILURE",
            "moves": moves,
            "output": out,
            "stderr": err,
            "valid_moves": True
        }
