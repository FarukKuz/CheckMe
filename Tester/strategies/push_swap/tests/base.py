from abc import ABC, abstractmethod
from typing import Dict, Any, List

class BaseTest(ABC):
    """
    Abstract Base Class for all PushSwap tests.
    """
    
    def __init__(self, name: str):
        self.name = name

    @abstractmethod
    def generate_args(self) -> List[str]:
        """
        Generates the list of arguments (numbers) for this test.
        """
        pass

    @abstractmethod
    def validate(self, return_code: int, stdout: str, stderr: str, moves: int) -> Dict[str, Any]:
        """
        Validates the test result.
        
        Args:
            return_code: Exit code of the push_swap program.
            stdout: Standard output (moves).
            stderr: Standard error.
            moves: Number of moves counted.
            
        Returns:
            Dict with status ('OK', 'KO'), message, and other details.
        """
        pass

    def get_name(self) -> str:
        return self.name

    def get_expected(self) -> str:
        """
        Returns the expected output from checker_linux.
        For sorting tests: 'OK' if sorted correctly.
        """
        return "OK"
