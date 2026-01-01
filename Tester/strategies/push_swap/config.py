"""
Push_swap specific configuration.
Contains settings, thresholds, and constants specific to push_swap project testing.
"""

import os
from pathlib import Path

STRATEGY_DIR = Path(__file__).parent

PUSH_SWAP_EXECUTABLE = "push_swap"

CHECKER_NAMES = ["checker_linux", "checker_darwin", "checker_OS", "checker"]

PERFORMANCE_THRESHOLDS = {
    100: {
        "excellent": 700,
        "good": 1500,
    },
    500: {
        "excellent": 5500,
        "good": 11500,
    }
}

TEST_CONFIG = {
    "quick": {
        "test_cases": [3, 5, "edge_limits"],
        "timeout": 10,
    },
    "full": {
        "test_cases": [3, 5, 100, 500, "edge_negative", "edge_positive", "edge_limits", "edge_mixed"],
        "timeout": 60,
    },
    "performance": {
        "test_cases": [100, 500],
        "timeout": 30,
    }
}

VALGRIND_SETTINGS = {
    "enabled": True,
    "leak_check": "full",
    "show_leak_kinds": "all",
    "track_origins": "yes",
    "verbose": False
}

GRADING_SCALE = {
    "A": {"pass_rate": 100, "memory_safe_rate": 100},
    "B": {"pass_rate": 90, "memory_safe_rate": 90},
    "C": {"pass_rate": 80, "memory_safe_rate": 80},
    "D": {"pass_rate": 70, "memory_safe_rate": 50},
    "F": {"pass_rate": 0, "memory_safe_rate": 0}
}

VALID_MOVES = [
    "sa", "sb", "ss",
    "pa", "pb",
    "ra", "rb", "rr",
    "rra", "rrb", "rrr"
]
