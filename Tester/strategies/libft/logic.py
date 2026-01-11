"""
Libft Logic Tester - runs Tripouille/libftTester against student's libft.
"""

import os
import subprocess
import logging
import stat
import json
from typing import Dict, List, Tuple
from .config import MANDATORY_FUNCTIONS, BONUS_FUNCTIONS, LIBFT_STATIC_LIB

logger = logging.getLogger(__name__)

LIBFT_TESTER_REPO = "https://github.com/Tripouille/libftTester.git"
LIBFT_TESTER_DIR = "libftTester"
TRIPOUILLE_DIR = os.path.join(os.path.dirname(__file__), "testers", "tripouille")
METADATA_FILE = os.path.join(TRIPOUILLE_DIR, "test_metadata.json")
TEST_INPUTS_FILE = os.path.join(TRIPOUILLE_DIR, "test_inputs.json")

_test_metadata = None
_test_inputs = None

def load_test_metadata() -> Dict:
    """Load pre-parsed test metadata from JSON."""
    global _test_metadata
    if _test_metadata is None:
        if os.path.exists(METADATA_FILE):
            with open(METADATA_FILE, 'r') as f:
                _test_metadata = json.load(f)
        else:
            _test_metadata = {}
    return _test_metadata

def load_test_inputs() -> Dict:
    """Load test inputs/expected values for Tripouille tests."""
    global _test_inputs
    if _test_inputs is None:
        if os.path.exists(TEST_INPUTS_FILE):
            with open(TEST_INPUTS_FILE, 'r') as f:
                _test_inputs = json.load(f)
        else:
            _test_inputs = {}
    return _test_inputs


class LibftLogicTester:
    """Test strategy for libft project using Tripouille tester."""
    
    def __init__(self, repo_path: str):
        self.repo_path = repo_path
        self.tester_path = os.path.join(repo_path, LIBFT_TESTER_DIR)
        self.libft_path = os.path.join(repo_path, LIBFT_STATIC_LIB)
    
    def _run_command(self, command: List[str], cwd: str = None, timeout: int = 30, env: dict = None) -> Tuple[int, str, str]:
        try:
            cwd = cwd or self.repo_path
            run_env = os.environ.copy()
            run_env["TERM"] = "xterm"
            if env:
                run_env.update(env)
            result = subprocess.run(
                command,
                capture_output=True,
                text=True,
                timeout=timeout,
                cwd=cwd,
                env=run_env
            )
            return result.returncode, result.stdout, result.stderr
        except subprocess.TimeoutExpired:
            return -1, "", "Timeout"
        except Exception as e:
            return -1, "", str(e)
    
    def setup_tester(self) -> Dict:
        """Copy libftTester from pre-installed location."""
        if os.path.exists(self.tester_path):
            logger.info("libftTester already exists")
            return {"status": "OK", "message": "libftTester ready"}
        
        source_path = "/opt/libftTester"
        if os.path.exists(source_path):
            import shutil
            logger.info(f"Copying libftTester from {source_path}")
            shutil.copytree(source_path, self.tester_path)
            return {"status": "OK", "message": "libftTester copied"}
        
        logger.info(f"Falling back to git clone")
        rc, out, err = self._run_command(["git", "clone", LIBFT_TESTER_REPO, LIBFT_TESTER_DIR])
        if rc != 0:
            return {"status": "KO", "message": f"Clone failed: {err}"}
        return {"status": "OK", "message": "libftTester cloned"}
    
    def run_function_test(self, func_name: str) -> Dict:
        """Run test for a single function."""
        logger.info(f"Testing function: {func_name}")
        
        make_target = func_name.replace("ft_", "")
        
        rc, stdout, stderr = self._run_command(
            ["make", make_target],
            cwd=self.tester_path,
            timeout=60
        )
        
        output = stdout + stderr
        
        test_results = self._parse_tester_output(output, func_name)
        
        metadata = load_test_metadata()
        func_meta = metadata.get(func_name, [])
        
        for case in test_results.get("cases", []):
            test_id = int(case["name"].replace("test_", ""))
            for meta in func_meta:
                if meta["id"] == test_id:
                    case["description"] = meta["description"]
                    case["expression"] = meta.get("expression", "")
                    break
        
        passed = test_results.get("passed", 0)
        total = test_results.get("total", 0)
        
        return {
            "function": func_name,
            "status": "OK" if passed == total and total > 0 else "KO",
            "passed": passed,
            "total": total,
            "cases": test_results.get("cases", []),
            "raw_output": output[:500]
        }
    
    def _parse_tester_output(self, output: str, func_name: str) -> Dict:
        """Parse libftTester output to extract test case results.
        
        Format: ft_strlen       : 1.OK 2.MOK 3.KO
        MOK = Memory OK (memory leak check passed)
        """
        import re
        cases = []
        passed = 0
        total = 0
        
        test_inputs = load_test_inputs()
        func_inputs = test_inputs.get(func_name, {}).get("tests", [])
        
        ok_pattern = re.compile(r'(\d+)\.OK')
        mok_pattern = re.compile(r'(\d+)\.MOK')
        ko_pattern = re.compile(r'(\d+)\.KO')
        
        for line in output.split('\n'):
            ok_matches = ok_pattern.findall(line)
            mok_matches = mok_pattern.findall(line)
            ko_matches = ko_pattern.findall(line)
            
            for num in ok_matches:
                passed += 1
                total += 1
                test_id = int(num)
                input_data = self._get_test_input(func_inputs, test_id)
                cases.append({
                    "name": f"test_{num}",
                    "status": "OK",
                    "input": input_data.get("input", ""),
                    "expected": input_data.get("expected", "OK"),
                    "output": input_data.get("expected", "OK")
                })
            
            for num in mok_matches:
                passed += 1
                total += 1
                test_id = int(num)
                input_data = self._get_test_input(func_inputs, test_id)
                cases.append({
                    "name": f"test_{num}",
                    "status": "MOK",
                    "input": input_data.get("input", ""),
                    "expected": input_data.get("expected", "OK"),
                    "output": input_data.get("expected", "OK (mem)")
                })
            
            for num in ko_matches:
                total += 1
                test_id = int(num)
                input_data = self._get_test_input(func_inputs, test_id)
                cases.append({
                    "name": f"test_{num}",
                    "status": "KO",
                    "input": input_data.get("input", ""),
                    "expected": input_data.get("expected", "OK"),
                    "output": f"FAIL"
                })
        
        cases.sort(key=lambda x: int(x["name"].replace("test_", "")))
        
        return {"passed": passed, "total": total, "cases": cases}
    
    def _get_test_input(self, func_inputs: List[Dict], test_id: int) -> Dict:
        """Get input data for a specific test ID."""
        for test in func_inputs:
            if test.get("id") == test_id:
                return test
        return {}
    
    def run_mandatory_tests(self) -> List[Dict]:
        """Run all mandatory function tests."""
        results = []
        for func in MANDATORY_FUNCTIONS:
            result = self.run_function_test(func)
            results.append(result)
        return results
    
    def stream_mandatory_tests(self):
        """Generator: yield each mandatory function test result as it completes."""
        for func in MANDATORY_FUNCTIONS:
            result = self.run_function_test(func)
            yield result
    
    def stream_bonus_tests(self):
        """Generator: yield each bonus function test result as it completes."""
        for func in BONUS_FUNCTIONS:
            result = self.run_function_test(func)
            yield result
    
    def run_bonus_tests(self) -> List[Dict]:
        """Run all bonus function tests."""
        results = []
        for func in BONUS_FUNCTIONS:
            result = self.run_function_test(func)
            results.append(result)
        return results
    
    def run_complete_test(self, include_bonus: bool = False) -> Dict:
        """Run complete libft test suite."""
        setup_result = self.setup_tester()
        if setup_result["status"] != "OK":
            return {
                "status": "SETUP_FAILED",
                "message": setup_result["message"],
                "results": []
            }
        
        mandatory_results = self.run_mandatory_tests()
        
        total_passed = sum(1 for r in mandatory_results if r["status"] == "OK")
        total_funcs = len(mandatory_results)
        
        response = {
            "status": "SUCCESS" if total_passed == total_funcs else "PARTIAL",
            "mandatory": {
                "passed": total_passed,
                "total": total_funcs,
                "results": mandatory_results
            },
            "summary": {
                "overall_status": "SUCCESS" if total_passed == total_funcs else "PARTIAL",
                "pass_rate": (total_passed / total_funcs * 100) if total_funcs > 0 else 0
            }
        }
        
        if include_bonus:
            bonus_results = self.run_bonus_tests()
            bonus_passed = sum(1 for r in bonus_results if r["status"] == "OK")
            response["bonus"] = {
                "passed": bonus_passed,
                "total": len(bonus_results),
                "results": bonus_results
            }
        
        return response
