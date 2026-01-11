"""
Libft Integration Tester - combines compilation and logic tests.
"""

from typing import Dict
from utils.compiler import Compiler
from .logic import LibftLogicTester
from .config import LIBFT_STATIC_LIB, MAKEFILE_RULES


class LibftIntegrationTester:
    """Runs complete test pipeline for libft: compilation -> logic tests."""
    
    def __init__(self, repo_path: str):
        self.repo_path = repo_path
        self.compiler = Compiler()
        self.logic_tester = None
    
    def run_complete_test(self, include_bonus: bool = False) -> Dict:
        """Run complete libft test pipeline."""
        results = {
            "compilation": None,
            "logic_tests": None,
            "summary": {
                "overall_status": "PENDING"
            }
        }
        
        compilation_result = self.compiler.check_all(
            self.repo_path, 
            expected_name=LIBFT_STATIC_LIB
        )
        
        results["compilation"] = {
            "status": "OK" if all(s["status"] == "OK" for s in compilation_result) else "KO",
            "details": compilation_result
        }
        
        if results["compilation"]["status"] == "KO":
            results["summary"]["overall_status"] = "COMPILATION_FAILED"
            return results
        
        self.logic_tester = LibftLogicTester(self.repo_path)
        logic_results = self.logic_tester.run_complete_test(include_bonus=include_bonus)
        
        results["logic_tests"] = logic_results
        results["summary"]["overall_status"] = logic_results.get("status", "UNKNOWN")
        
        if "mandatory" in logic_results:
            results["summary"]["pass_rate"] = logic_results["mandatory"]["passed"] / logic_results["mandatory"]["total"] * 100
        
        return results
