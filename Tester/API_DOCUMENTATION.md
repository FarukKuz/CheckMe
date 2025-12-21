# Push_Swap Logic Tester - API Documentation 

## Overview

The Push_Swap Logic Tester is a FastAPI-based testing service that provides comprehensive testing of the push_swap project including:
- Compilation and build validation
- Execution with various input sizes
- Output validation using the official checker
- Memory leak detection with valgrind
- Performance evaluation against set criteria
- Error handling and edge case testing

## Base URL

```
http://localhost:8000
```

## Endpoints

### 1. Clone & Compile Test
**POST** `/test`

Clone a repository and run compilation tests.

**Request:**
```json
{
  "repo_url": "https://github.com/user/push_swap.git"
}
```

**Response:**
```json
{
  "test_id": "abc12345",
  "result": {
    "project": "push_swap",
    "status": "SUCCESS"
  },
  "steps": [
    {
      "id": 1,
      "status": "OK",
      "msg": "Clone successful"
    },
    {
      "id": 2,
      "status": "OK",
      "msg": "Makefile found"
    },
    {
      "id": 3,
      "status": "OK",
      "msg": "Required rules present"
    },
    {
      "id": 4,
      "status": "OK",
      "msg": "Required flags present"
    },
    {
      "id": 5,
      "status": "OK",
      "msg": "Build successful"
    },
    {
      "id": 6,
      "status": "OK",
      "msg": "Relink check passed"
    }
  ]
}
```

---

### 2. Logic Test Suite
**POST** `/test/logic`

Run comprehensive logic tests on the push_swap executable.

**Request:**
```json
{
  "repo_path": "/app/storage/test_abc12345",
  "test_type": "full",
  "seed": null
}
```

**Parameters:**
- `repo_path`: Path to cloned repository
- `test_type`: `"quick"` | `"full"` | `"performance"`
- `seed`: Optional integer for reproducible random number generation

**Response:**
```json
{
  "test_type": "full",
  "summary": {
    "total_tests": 8,
    "passed_tests": 8,
    "failed_tests": 0,
    "memory_safe": 8,
    "pass_rate": 100.0
  },
  "results": [
    {
      "input": "3 2 1 4 5",
      "test_name": "small_5",
      "number_count": 5,
      "expected": "OK",
      "output": "sa\nrra\npb\nrb\npa\n",
      "stderr": "",
      "moves": 5,
      "error": false,
      "status": "OK",
      "leak": true,
      "validation": {
        "validated": true,
        "status": "OK",
        "message": "OK",
        "result": "OK"
      },
      "memory_details": {
        "checked": true,
        "has_leaks": false,
        "message": "No leaks detected",
        "details": "... valgrind output ..."
      },
      "performance": {
        "status": "Excellent",
        "points": 5,
        "threshold": 700
      }
    }
  ]
}
```

---

### 3. Custom Test
**POST** `/test/custom`

Run a single test with custom numbers.

**Request:**
```json
{
  "repo_path": "/app/storage/test_abc12345",
  "numbers": "3 2 1 4 5",
  "test_name": "my_custom_test"
}
```

**Response:**
```json
{
  "test_name": "my_custom_test",
  "result": {
    "input": "3 2 1 4 5",
    "test_name": "my_custom_test",
    "number_count": 5,
    "expected": "OK",
    "output": "sa\nrra\npb\nrb\npa\n",
    "stderr": "",
    "moves": 5,
    "error": false,
    "status": "OK",
    "leak": true,
    "validation": {
      "validated": true,
      "status": "OK"
    },
    "memory_details": {
      "checked": true,
      "has_leaks": false
    },
    "performance": {
      "status": "Excellent",
      "points": 5
    }
  },
  "success": true
}
```

---

### 4. Integration Test (Full Pipeline)
**POST** `/test/integration`

Run complete test pipeline: compilation + logic tests + grading.

**Request:**
```json
{
  "repo_path": "/app/storage/test_abc12345",
  "test_type": "full",
  "seed": null
}
```

**Response:**
```json
{
  "compilation": {
    "status": "OK",
    "details": [
      {"id": 1, "status": "OK"},
      {"id": 2, "status": "OK"},
      {"id": 3, "status": "OK"},
      {"id": 4, "status": "OK"},
      {"id": 5, "status": "OK"},
      {"id": 6, "status": "OK"}
    ]
  },
  "logic_tests": {
    "test_type": "full",
    "total": 8,
    "passed": 8,
    "failed": 0,
    "memory_safe": 8,
    "memory_safe_rate": 100.0,
    "results": [...]
  },
  "grade": {
    "grade": "A",
    "pass_rate": 100.0,
    "memory_safe_rate": 100.0,
    "performance_score": "10/10",
    "reason": "Excellent! 100.0% tests passed, 8/8 memory safe"
  },
  "summary": {
    "overall_status": "SUCCESS",
    "pass_rate": 100.0,
    "memory_safe_rate": 100.0,
    "total_score": 10,
    "max_score": 10
  }
}
```

---

### 5. Generate Test Numbers
**GET** `/test/generate/{count}`

Generate test numbers for custom tests.

**Parameters:**
- `count`: 3, 5, 100, or 500
- `edge_case` (optional): "negative", "positive", "limits", "mixed", "duplicates"

**Example:**
```
GET /test/generate/100?edge_case=negative
```

**Response:**
```json
{
  "test_type": "edge_negative",
  "numbers": "-42 -17 -89 -23 -56",
  "count": 5
}
```

---

### 6. Health Check
**GET** `/health`

Check service health.

**Response:**
```json
{
  "status": "ok",
  "service": "push_swap-tester"
}
```

---

## Test Types

### Quick Test
- **Duration:** ~5-10 seconds
- **Tests:** 3 cases (small_3, small_5, edge_limits)
- **Use Case:** CI/CD pipelines, quick validation

### Full Test
- **Duration:** ~30-60 seconds
- **Tests:** 8 cases
  - small_3: 3 random numbers
  - small_5: 5 random numbers
  - medium_100: 100 random numbers
  - large_500: 500 random numbers
  - edge_negative: All negative numbers
  - edge_positive: All positive numbers
  - edge_limits: INT_MIN/MAX boundaries
  - edge_mixed: Mixed positive/negative/zero
- **Use Case:** Full validation, grading

### Performance Test
- **Duration:** ~10-20 seconds
- **Tests:** 2 cases (perf_100, perf_500)
- **Use Case:** Algorithm efficiency evaluation

---

## Performance Criteria

### 100 Numbers
- **Excellent (5 points):** < 700 moves
- **Good (1 point):** < 1500 moves
- **Fail (0 points):** >= 1500 moves

### 500 Numbers
- **Excellent (5 points):** < 5500 moves
- **Good (1 point):** < 11500 moves
- **Fail (0 points):** >= 11500 moves

---

## Test Result Fields

Each test result contains:
- **input**: Input numbers as string
- **test_name**: Name of the test case
- **number_count**: Count of input numbers
- **expected**: Expected result ("OK")
- **output**: push_swap output (moves list)
- **stderr**: Error output if any
- **moves**: Number of moves executed
- **error**: Boolean indicating if error occurred
- **status**: "OK" or "KO"
- **leak**: True if memory-safe (no leaks), False if leaks detected
- **validation**: Checker validation result
- **memory_details**: Valgrind memory check details
- **performance**: Performance evaluation (for 100 or 500 numbers)

---

## Grading Scale

- **A**: 100% pass rate, memory safe, excellent performance
- **B**: ≥90% pass rate, memory safe
- **C**: ≥90% pass rate with good memory safety
- **D**: ≥80% pass rate
- **F**: <80% pass rate or compilation failure

---

## Error Handling

The tester handles various error scenarios:

### Compilation Errors
- Missing Makefile
- Missing required rules (all, clean, fclean, re)
- Missing required flags (-Wall, -Wextra, -Werror)
- Build failure

### Logic Test Errors
- push_swap executable not found
- Invalid arguments (letters, duplicates, out of range)
- Checker validation failure
- Memory leaks detected
- Timeout during execution

---

## Usage Examples

### Complete Test Workflow

```bash
# 1. Clone and compile
curl -X POST http://localhost:8000/test \
  -H "Content-Type: application/json" \
  -d '{"repo_url": "https://github.com/user/push_swap.git"}'

# Response: {"test_id": "abc12345", ...}

# 2. Run full test suite
curl -X POST http://localhost:8000/test/integration \
  -H "Content-Type: application/json" \
  -d '{
    "repo_path": "/app/storage/test_abc12345",
    "test_type": "full",
    "seed": 42
  }'

# Response: Complete test results with grade
```

### Quick Validation

```bash
curl -X POST http://localhost:8000/test/logic \
  -H "Content-Type: application/json" \
  -d '{
    "repo_path": "/app/storage/test_abc12345",
    "test_type": "quick"
  }'
```

### Custom Test

```bash
curl -X POST http://localhost:8000/test/custom \
  -H "Content-Type: application/json" \
  -d '{
    "repo_path": "/app/storage/test_abc12345",
    "numbers": "3 2 1",
    "test_name": "simple_3_numbers"
  }'
```

---

## Environment Variables

- `TESTER_STORAGE`: Storage directory path (default: /app/storage)
- `PYTHONUNBUFFERED`: Set to 1 for real-time output

---

## Requirements

- Python 3.11+
- FastAPI 0.109.0+
- GitPython 3.1.43+
- valgrind (for memory testing)
- gcc, make (for compilation)

---

## Docker Deployment

```bash
# Build and run with docker-compose
docker-compose up -d tester

# Access API
curl http://localhost:8000/health
```

---

## File Structure

```
Tester/
├── main.py                      # FastAPI application
├── requirements.txt             # Python dependencies
├── Dockerfile                   # Docker configuration
├── utils/
│   ├── number_generator.py      # Random number generation
│   ├── logic_tester.py          # Core testing logic
│   ├── integration_tester.py    # Full pipeline tester
│   ├── compiler.py              # Compilation checks
│   ├── git_manager.py           # Repository management
│   └── test_examples.py         # Documentation and examples
```

---

## License

This testing framework is part of the CheckMe project.
