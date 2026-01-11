"""
Test description parser for libftTester C++ files.
Extracts test case descriptions from comments like /* N */ check(...)
"""

import re
import os
from typing import Dict, List


def parse_test_file(filepath: str) -> Dict[str, str]:
    """Parse a libftTester C++ file and extract test descriptions."""
    descriptions = {}
    
    if not os.path.exists(filepath):
        return descriptions
    
    with open(filepath, 'r') as f:
        content = f.read()
    
    pattern = r'/\*\s*(\d+)\s*\*/\s*([^;]+;)'
    matches = re.findall(pattern, content)
    
    for num, code in matches:
        code = code.strip()
        code = re.sub(r'\s+', ' ', code)
        descriptions[f"test_{num}"] = code
    
    return descriptions


def get_function_test_descriptions(tester_path: str, func_name: str) -> Dict[str, str]:
    """Get test descriptions for a specific function."""
    clean_name = func_name.replace("ft_", "")
    test_file = os.path.join(tester_path, "tests", f"ft_{clean_name}_test.cpp")
    return parse_test_file(test_file)


def enrich_test_cases(cases: List[Dict], descriptions: Dict[str, str]) -> List[Dict]:
    """Add description field to each test case."""
    for case in cases:
        name = case.get("name", "")
        if name in descriptions:
            case["description"] = descriptions[name]
        else:
            case["description"] = ""
    return cases
