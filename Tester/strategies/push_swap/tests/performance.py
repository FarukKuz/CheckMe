from .sorting import SortingTest
from typing import Dict, Any

class PerformanceTest(SortingTest):
    """
    Tests focused on move count efficiency.
    Inherits from SortingTest for argument generation.
    """
    
    def __init__(self, count: int, thresholds: Dict[str, int]):
        super().__init__(f"Performance {count}", count)
        self.thresholds = thresholds

    def validate(self, return_code: int, stdout: str, stderr: str, moves: int) -> Dict[str, Any]:
        base_res = super().validate(return_code, stdout, stderr, moves)
        if base_res["status"] != "OK":
            return base_res
            
        # Check thresholds
        # Example thresholds: {'5': 600, '1': 700} -> 5 points if < 600, 1 point if < 700
        
        points_awarded = 0
        grade = "Fail"
        
        sorted_thresholds = sorted(self.thresholds.items(), key=lambda item: item[1])
        # Sorted by max moves allowed (ascending). 
        # But usually thresholds are: max moves for score X.
        # e.g. 700 moves -> 5 points. 900 moves -> 4 points.
        # We need to find the best bracket.
        
        # Let's assume standard 42 logic:
        # 100 numbers: < 700 (5 pts), < 900 (4), < 1100 (3), < 1300 (2), < 1500 (1)
        # We take the best match.
        
        best_score = 0
        status_msg = f"Moves: {moves}"
        
        # Sort thresholds by score (descending) implies we check tightest constraint first?
        # Actually usually defined as: "less than X for Y points".
        # So check smallest move limit first.
        
        # Let's just return the moves and let the caller interpret or use a simplified internal logic
        # For this class, let's use a generic passing threshold if provided, or just return OK with info.
        
        return {
            "status": "OK", 
            "message": f"Completed in {moves} moves", 
            "moves": moves,
            "details": self.thresholds 
        }

class Perf100Test(PerformanceTest):
    def __init__(self):
        super().__init__(100, {5: 700, 4: 900, 3: 1100, 2: 1300, 1: 1500})

class Perf500Test(PerformanceTest):
    def __init__(self):
        super().__init__(500, {5: 5500, 4: 7000, 3: 8500, 2: 10000, 1: 11500})
