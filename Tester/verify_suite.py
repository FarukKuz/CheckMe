import sys
import os

# Add current directory to path
sys.path.append(os.getcwd())

from strategies.push_swap.tests.errors import OverflowTest, DuplicateTest
from strategies.push_swap.tests.sorting import IdentityTest, RandomSortingTest
from strategies.push_swap.tests.performance import Perf100Test

def verify_classes():
    print("Verifying Test Module Classes...")
    
    # 1. Error Test
    t1 = OverflowTest()
    args1 = t1.generate_args()
    print(f"[OK] OverflowTest generated: {args1}")
    assert "2147483648" in args1
    
    t2 = DuplicateTest()
    args2 = t2.generate_args()
    print(f"[OK] DuplicateTest generated: {args2}")
    assert len(args2) != len(set(args2))
    
    # 2. Sorting Test
    t3 = IdentityTest(5)
    args3 = t3.generate_args()
    print(f"[OK] IdentityTest(5) generated: {args3}")
    assert args3 == sorted(args3, key=int)
    
    t4 = RandomSortingTest(10, seed=42)
    args4 = t4.generate_args()
    print(f"[OK] RandomSortingTest(10) generated: {len(args4)} numbers")
    assert len(args4) == 10
    
    # 3. Performance Test
    t5 = Perf100Test()
    args5 = t5.generate_args()
    print(f"[OK] Perf100Test generated: {len(args5)} numbers")
    assert len(args5) == 100
    
    print("\nAll modular classes instantiated and ran generate_args() successfully.")

if __name__ == "__main__":
    try:
        verify_classes()
    except Exception as e:
        print(f"\n[FAIL] Verification Failed: {e}")
        sys.exit(1)
