from .base import BaseTest
from typing import List, Dict, Any

class ErrorManagementTest(BaseTest):
    """
    Tests for error handling scenarios.
    Expects the program to print "Error" on stderr and exit with error code (usually).
    However, 42 subject often just says "Error" on stderr.
    """

    def __init__(self, name: str, input_args: List[str]):
        super().__init__(name)
        self.input_args = input_args

    def generate_args(self) -> List[str]:
        return self.input_args

    def get_expected(self) -> str:
        return "Error"

    def validate(self, return_code: int, stdout: str, stderr: str, moves: int) -> Dict[str, Any]:
        # Subject requires "Error" followed by a newline on stderr.
        # Strict check: stderr should match "Error\n" or contain it.
        # Some implementations might print more details, but "Error" is mandatory.
        
        err_stripped = stderr.strip()
        
        if "Error" in stderr:
            return {"status": "OK", "message": "Correctly detected error"}
        else:
            return {
                "status": "KO", 
                "message": f"Expected 'Error' in stderr, got: '{err_stripped}'", 
                "details": f"Stdout: {stdout}"
            }

class OverflowTest(ErrorManagementTest):
    def __init__(self):
        super().__init__("Overflow Test", ["2147483648", "1", "2"])

class DuplicateTest(ErrorManagementTest):
    def __init__(self):
        super().__init__("Duplicate Test", ["1", "2", "2", "3"])

class InvalidInputTest(ErrorManagementTest):
    def __init__(self):
        super().__init__("Invalid Input Test", ["1", "two", "3"])

class MaxIntTest(ErrorManagementTest):
    def __init__(self):
         # Just above max int
         super().__init__("Max Int + 1 Test", ["2147483648"])
