#!/usr/bin/env python3
"""
Extract real test inputs from Tripouille C++ files and compute expected values
by running the actual C standard library functions.

Run in Docker: python3 generate_tripouille_inputs.py /opt/libftTester/tests
"""
import os
import re
import json
import sys
import subprocess
import tempfile
from typing import Dict, List, Any, Optional


def compile_and_run_c(c_code: str) -> Optional[str]:
    """Compile and run C code, return stdout."""
    with tempfile.NamedTemporaryFile(mode='w', suffix='.c', delete=False) as f:
        f.write(c_code)
        c_file = f.name
    
    exe_file = c_file.replace('.c', '')
    
    try:
        compile_result = subprocess.run(
            ['gcc', '-o', exe_file, c_file],
            capture_output=True,
            text=True,
            timeout=5
        )
        
        if compile_result.returncode != 0:
            return None
        
        run_result = subprocess.run(
            [exe_file],
            capture_output=True,
            text=True,
            timeout=5
        )
        
        return run_result.stdout.strip() if run_result.returncode == 0 else None
    except Exception:
        return None
    finally:
        if os.path.exists(c_file):
            os.remove(c_file)
        if os.path.exists(exe_file):
            os.remove(exe_file)


def get_strlen_expected(input_str: str) -> str:
    """Get expected value for strlen using actual C function."""
    c_code = f'''
#include <stdio.h>
#include <string.h>
int main() {{
    printf("%zu", strlen({input_str}));
    return 0;
}}
'''
    result = compile_and_run_c(c_code)
    return result if result else str(len(input_str.strip('"')))


def get_ischar_expected(func: str, input_val: str) -> str:
    """Get expected value for isalpha/isdigit/etc using actual C function."""
    c_code = f'''
#include <stdio.h>
#include <ctype.h>
int main() {{
    int result = {func}({input_val});
    printf("%s", result ? "non-zero" : "0");
    return 0;
}}
'''
    result = compile_and_run_c(c_code)
    return result if result else "unknown"


def get_atoi_expected(input_str: str) -> str:
    """Get expected value for atoi using actual C function."""
    c_code = f'''
#include <stdio.h>
#include <stdlib.h>
int main() {{
    printf("%d", atoi({input_str}));
    return 0;
}}
'''
    result = compile_and_run_c(c_code)
    return result if result else "0"


def get_toupper_expected(input_val: str) -> str:
    """Get expected value for toupper using actual C function."""
    c_code = f'''
#include <stdio.h>
#include <ctype.h>
int main() {{
    int c = {input_val};
    int result = toupper(c);
    if (result >= 32 && result <= 126)
        printf("'%c' (%d)", result, result);
    else
        printf("%d", result);
    return 0;
}}
'''
    result = compile_and_run_c(c_code)
    return result if result else "unknown"


def get_tolower_expected(input_val: str) -> str:
    """Get expected value for tolower using actual C function."""
    c_code = f'''
#include <stdio.h>
#include <ctype.h>
int main() {{
    int c = {input_val};
    int result = tolower(c);
    if (result >= 32 && result <= 126)
        printf("'%c' (%d)", result, result);
    else
        printf("%d", result);
    return 0;
}}
'''
    result = compile_and_run_c(c_code)
    return result if result else "unknown"


def extract_test_ids(content: str) -> List[int]:
    """Extract all test IDs from content."""
    test_ids = re.findall(r'/\*\s*(\d+)\s*\*/', content)
    return sorted(set(int(tid) for tid in test_ids))


def extract_test_block(content: str, test_id: int) -> str:
    """Extract the code block for a specific test ID."""
    pattern = rf'/\*\s*{test_id}\s*\*/\s*([^/]*?)(?=/\*|\Z)'
    match = re.search(pattern, content, re.DOTALL)
    if match:
        return match.group(1).strip()
    return ""


def parse_strlen_tests(content: str) -> List[Dict]:
    """Parse ft_strlen tests with real expected values."""
    tests = []
    for test_id in extract_test_ids(content):
        block = extract_test_block(content, test_id)
        match = re.search(r'ft_strlen\s*\(\s*("(?:[^"\\]|\\.)*")\s*\)', block)
        if match:
            input_str = match.group(1)
            expected = get_strlen_expected(input_str)
            tests.append({
                "id": test_id,
                "input": input_str,
                "expected": expected
            })
    return tests


def parse_ischar_tests(content: str, func_name: str) -> List[Dict]:
    """Parse ft_isalpha/isdigit/etc tests with real expected values."""
    tests = []
    stdlib_func = func_name.replace('ft_', '')
    
    for test_id in extract_test_ids(content):
        block = extract_test_block(content, test_id)
        
        patterns = [
            rf'{func_name}\s*\(\s*(\'[^\']+\')\s*\)',
            rf'{func_name}\s*\(\s*(\d+)\s*\)',
            rf'{func_name}\s*\(\s*(-\d+)\s*\)',
        ]
        
        for pattern in patterns:
            match = re.search(pattern, block)
            if match:
                input_val = match.group(1)
                expected = get_ischar_expected(stdlib_func, input_val)
                
                if input_val.startswith("'"):
                    char = input_val.strip("'")
                    if len(char) == 1:
                        display_input = f"{input_val} ({ord(char)})"
                    else:
                        display_input = input_val
                else:
                    display_input = input_val
                
                tests.append({
                    "id": test_id,
                    "input": display_input,
                    "expected": expected
                })
                break
    
    return tests


def parse_atoi_tests(content: str) -> List[Dict]:
    """Parse ft_atoi tests with real expected values."""
    tests = []
    for test_id in extract_test_ids(content):
        block = extract_test_block(content, test_id)
        match = re.search(r'ft_atoi\s*\(\s*("(?:[^"\\]|\\.)*")\s*\)', block)
        if match:
            input_str = match.group(1)
            expected = get_atoi_expected(input_str)
            tests.append({
                "id": test_id,
                "input": input_str,
                "expected": expected
            })
    return tests


def parse_toupper_tests(content: str) -> List[Dict]:
    """Parse ft_toupper tests with real expected values."""
    tests = []
    for test_id in extract_test_ids(content):
        block = extract_test_block(content, test_id)
        match = re.search(r'ft_toupper\s*\(\s*(\'[^\']+\'|\d+)\s*\)', block)
        if match:
            input_val = match.group(1)
            expected = get_toupper_expected(input_val)
            
            if input_val.startswith("'"):
                char = input_val.strip("'")
                display_input = f"{input_val} ({ord(char)})" if len(char) == 1 else input_val
            else:
                display_input = input_val
            
            tests.append({
                "id": test_id,
                "input": display_input,
                "expected": expected
            })
    return tests


def parse_tolower_tests(content: str) -> List[Dict]:
    """Parse ft_tolower tests with real expected values."""
    tests = []
    for test_id in extract_test_ids(content):
        block = extract_test_block(content, test_id)
        match = re.search(r'ft_tolower\s*\(\s*(\'[^\']+\'|\d+)\s*\)', block)
        if match:
            input_val = match.group(1)
            expected = get_tolower_expected(input_val)
            
            if input_val.startswith("'"):
                char = input_val.strip("'")
                display_input = f"{input_val} ({ord(char)})" if len(char) == 1 else input_val
            else:
                display_input = input_val
            
            tests.append({
                "id": test_id,
                "input": display_input,
                "expected": expected
            })
    return tests


def parse_generic_tests(content: str, func_name: str) -> List[Dict]:
    """Parse other function tests - extract check expression as input."""
    tests = []
    for test_id in extract_test_ids(content):
        block = extract_test_block(content, test_id)
        check_match = re.search(r'check\s*\(\s*([^)]+)\s*\)', block)
        if check_match:
            expression = check_match.group(1).strip()
            expression = re.sub(r'\s+', ' ', expression)
            tests.append({
                "id": test_id,
                "input": expression[:80] + "..." if len(expression) > 80 else expression,
                "expected": "true"
            })
    return tests


def parse_test_file(filepath: str, func_name: str) -> List[Dict]:
    """Parse a single test file."""
    if not os.path.exists(filepath):
        return []
    
    with open(filepath, 'r') as f:
        content = f.read()
    
    clean_name = func_name.replace('ft_', '')
    
    if clean_name == 'strlen':
        return parse_strlen_tests(content)
    elif clean_name in ['isalpha', 'isdigit', 'isalnum', 'isascii', 'isprint']:
        return parse_ischar_tests(content, func_name)
    elif clean_name == 'atoi':
        return parse_atoi_tests(content)
    elif clean_name == 'toupper':
        return parse_toupper_tests(content)
    elif clean_name == 'tolower':
        return parse_tolower_tests(content)
    else:
        return parse_generic_tests(content, func_name)


def generate_all_test_inputs(tests_dir: str) -> Dict[str, Dict]:
    """Generate test inputs for all libft functions."""
    result = {}
    
    for filename in sorted(os.listdir(tests_dir)):
        if filename.endswith('_test.cpp'):
            func_name = filename.replace('_test.cpp', '')
            filepath = os.path.join(tests_dir, filename)
            tests = parse_test_file(filepath, func_name)
            
            if tests:
                result[func_name] = {"tests": tests}
                print(f"  {func_name}: {len(tests)} tests")
    
    return result


if __name__ == "__main__":
    tests_dir = sys.argv[1] if len(sys.argv) > 1 else "/opt/libftTester/tests"
    output_file = sys.argv[2] if len(sys.argv) > 2 else "tripouille_test_inputs.json"
    
    print(f"Parsing test files from: {tests_dir}")
    print("Computing expected values using C standard library functions...\n")
    
    if os.path.exists(tests_dir):
        result = generate_all_test_inputs(tests_dir)
        
        with open(output_file, 'w') as f:
            json.dump(result, f, indent=2)
        
        print(f"\nGenerated {output_file} with {len(result)} functions")
    else:
        print(f"Error: Tests directory not found: {tests_dir}")
        sys.exit(1)
