import random
from .base import BaseTest
from typing import List, Dict, Any

class SortingTest(BaseTest):
    """
    Tests for sorting correctness.
    Uses an external validator (checker) in integration, 
    but here we define the inputs and simple self-validation if needed.
    """
    
    def __init__(self, name: str, count: int, seed: int = None, already_sorted: bool = False, reverse: bool = False):
        super().__init__(name)
        self.count = count
        self.seed = seed
        self.already_sorted = already_sorted
        self.reverse = reverse
        self._generated_args = []

    def generate_args(self) -> List[str]:
        if self.seed is not None:
            random.seed(self.seed)
        
        nums = random.sample(range(-10000, 10000), self.count)
        
        if self.already_sorted:
            nums.sort()
        elif self.reverse:
            nums.sort(reverse=True)
            
        self._generated_args = [str(n) for n in nums]
        return self._generated_args

    def validate(self, return_code: int, stdout: str, stderr: str, moves: int) -> Dict[str, Any]:
        # Basic validation: ensure no errors on stderr
        if "Error" in stderr:
             return {"status": "KO", "message": f"Unexpected Error output: {stderr.strip()}"}
        
        if return_code != 0:
             return {"status": "KO", "message": f"Non-zero exit code: {return_code}"}

        # Actual sorting verification is typically done by the checker tool in logic.py
        # This validate method acts as a first pass sanity check.
        return {"status": "OK", "message": "Execution successful (needs checker verification)"}

class IdentityTest(SortingTest):
    def __init__(self, count: int):
        super().__init__(f"Identity (Sorted) {count}", count, already_sorted=True)

    def get_expected(self) -> str:
        return ""  # Sorted input = no moves needed

    def validate(self, return_code: int, stdout: str, stderr: str, moves: int) -> Dict[str, Any]:
        res = super().validate(return_code, stdout, stderr, moves)
        if res["status"] != "OK": return res
        
        # Identity test should ideally have 0 moves
        if moves > 0:
             return {"status": "KO", "message": f"Expected 0 moves for sorted input, got {moves}"}
        
        return {"status": "OK", "message": "Correctly detected sorted input"}

class ReverseTest(SortingTest):
    def __init__(self, count: int):
        super().__init__(f"Reverse Sorted {count}", count, reverse=True)

class RandomSortingTest(SortingTest):
    def __init__(self, count: int, seed: int = None):
        super().__init__(f"Random {count}", count, seed)
