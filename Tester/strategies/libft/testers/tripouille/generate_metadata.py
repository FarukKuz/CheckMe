#!/usr/bin/env python3
"""Script to generate test metadata JSON from libftTester C++ files."""
import os
import re
import json

def parse_test_file(filepath: str) -> list:
    """Extract test cases from a C++ test file."""
    cases = []
    with open(filepath, 'r') as f:
        content = f.read()
    
    pattern = re.compile(r'/\*\s*(\d+)\s*\*/\s*check\(([^)]+)\);')
    for match in pattern.finditer(content):
        test_id = match.group(1)
        expression = match.group(2).strip()
        cases.append({
            "id": int(test_id),
            "expression": expression,
            "description": f"check({expression})"
        })
    
    return cases

def generate_metadata(tests_dir: str) -> dict:
    """Generate metadata for all test files."""
    metadata = {}
    
    for filename in os.listdir(tests_dir):
        if filename.endswith('_test.cpp'):
            func_name = filename.replace('_test.cpp', '')
            filepath = os.path.join(tests_dir, filename)
            cases = parse_test_file(filepath)
            if cases:
                metadata[func_name] = cases
    
    return metadata

if __name__ == "__main__":
    import sys
    
    tests_dir = sys.argv[1] if len(sys.argv) > 1 else "/opt/libftTester/tests"
    output_file = sys.argv[2] if len(sys.argv) > 2 else "libft_test_metadata.json"
    
    if os.path.exists(tests_dir):
        metadata = generate_metadata(tests_dir)
        with open(output_file, 'w') as f:
            json.dump(metadata, f, indent=2)
        print(f"Generated {output_file} with {len(metadata)} functions")
    else:
        print(f"Tests directory not found: {tests_dir}")
