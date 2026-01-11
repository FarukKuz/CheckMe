/*
 * Libft Expected Values Generator
 * Compile and run to get exact expected values from C standard library.
 *
 * Compile: gcc -o expected_generator expected_generator.c
 * Run: ./expected_generator > expected_values.txt
 */

#include <ctype.h>
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* JSON output helpers */
void print_test(int id, const char *input, const char *expected) {
  printf("      {\"id\": %d, \"input\": \"%s\", \"expected\": \"%s\"}", id,
         input, expected);
}

void print_test_int(int id, const char *input, int expected) {
  printf("      {\"id\": %d, \"input\": \"%s\", \"expected\": \"%d\"}", id,
         input, expected);
}

void print_test_size(int id, const char *input, size_t expected) {
  printf("      {\"id\": %d, \"input\": \"%s\", \"expected\": \"%zu\"}", id,
         input, expected);
}

/* Test functions */
void test_strlen(void) {
  printf("  \"ft_strlen\": {\n    \"tests\": [\n");

  print_test_size(1, "\\\"\\\"", strlen(""));
  printf(",\n");
  print_test_size(2, "\\\"a\\\"", strlen("a"));
  printf(",\n");
  print_test_size(3, "\\\"hello\\\"", strlen("hello"));
  printf(",\n");
  print_test_size(4, "\\\"hello world\\\"", strlen("hello world"));
  printf(",\n");
  print_test_size(5, "\\\"The quick brown fox\\\"",
                  strlen("The quick brown fox"));
  printf("\n");

  printf("    ]\n  }");
}

void test_isalpha(void) {
  printf("  \"ft_isalpha\": {\n    \"tests\": [\n");

  print_test_int(1, "'A' (65)", isalpha('A'));
  printf(",\n");
  print_test_int(2, "'Z' (90)", isalpha('Z'));
  printf(",\n");
  print_test_int(3, "'a' (97)", isalpha('a'));
  printf(",\n");
  print_test_int(4, "'z' (122)", isalpha('z'));
  printf(",\n");
  print_test_int(5, "'0' (48)", isalpha('0'));
  printf(",\n");
  print_test_int(6, "'@' (64)", isalpha('@'));
  printf(",\n");
  print_test_int(7, "'[' (91)", isalpha('['));
  printf(",\n");
  print_test_int(8, "' ' (32)", isalpha(' '));
  printf("\n");

  printf("    ]\n  }");
}

void test_isdigit(void) {
  printf("  \"ft_isdigit\": {\n    \"tests\": [\n");

  print_test_int(1, "'0' (48)", isdigit('0'));
  printf(",\n");
  print_test_int(2, "'9' (57)", isdigit('9'));
  printf(",\n");
  print_test_int(3, "'a' (97)", isdigit('a'));
  printf(",\n");
  print_test_int(4, "'/' (47)", isdigit('/'));
  printf("\n");

  printf("    ]\n  }");
}

void test_isalnum(void) {
  printf("  \"ft_isalnum\": {\n    \"tests\": [\n");

  print_test_int(1, "'A' (65)", isalnum('A'));
  printf(",\n");
  print_test_int(2, "'0' (48)", isalnum('0'));
  printf(",\n");
  print_test_int(3, "'@' (64)", isalnum('@'));
  printf("\n");

  printf("    ]\n  }");
}

void test_isascii(void) {
  printf("  \"ft_isascii\": {\n    \"tests\": [\n");

  print_test_int(1, "0", isascii(0));
  printf(",\n");
  print_test_int(2, "127", isascii(127));
  printf(",\n");
  print_test_int(3, "128", isascii(128));
  printf(",\n");
  print_test_int(4, "-1", isascii(-1));
  printf("\n");

  printf("    ]\n  }");
}

void test_isprint(void) {
  printf("  \"ft_isprint\": {\n    \"tests\": [\n");

  print_test_int(1, "' ' (32)", isprint(' '));
  printf(",\n");
  print_test_int(2, "'~' (126)", isprint('~'));
  printf(",\n");
  print_test_int(3, "31", isprint(31));
  printf(",\n");
  print_test_int(4, "127", isprint(127));
  printf("\n");

  printf("    ]\n  }");
}

void test_toupper(void) {
  printf("  \"ft_toupper\": {\n    \"tests\": [\n");

  print_test_int(1, "'a' (97)", toupper('a'));
  printf(",\n");
  print_test_int(2, "'z' (122)", toupper('z'));
  printf(",\n");
  print_test_int(3, "'A' (65)", toupper('A'));
  printf(",\n");
  print_test_int(4, "'0' (48)", toupper('0'));
  printf("\n");

  printf("    ]\n  }");
}

void test_tolower(void) {
  printf("  \"ft_tolower\": {\n    \"tests\": [\n");

  print_test_int(1, "'A' (65)", tolower('A'));
  printf(",\n");
  print_test_int(2, "'Z' (90)", tolower('Z'));
  printf(",\n");
  print_test_int(3, "'a' (97)", tolower('a'));
  printf(",\n");
  print_test_int(4, "'0' (48)", tolower('0'));
  printf("\n");

  printf("    ]\n  }");
}

void test_atoi(void) {
  printf("  \"ft_atoi\": {\n    \"tests\": [\n");

  print_test_int(1, "\\\"0\\\"", atoi("0"));
  printf(",\n");
  print_test_int(2, "\\\"42\\\"", atoi("42"));
  printf(",\n");
  print_test_int(3, "\\\"-42\\\"", atoi("-42"));
  printf(",\n");
  print_test_int(4, "\\\"   42\\\"", atoi("   42"));
  printf(",\n");
  print_test_int(5, "\\\"+42\\\"", atoi("+42"));
  printf(",\n");
  print_test_int(6, "\\\"42abc\\\"", atoi("42abc"));
  printf(",\n");
  print_test_int(7, "\\\"2147483647\\\"", atoi("2147483647"));
  printf(",\n");
  print_test_int(8, "\\\"-2147483648\\\"", atoi("-2147483648"));
  printf("\n");

  printf("    ]\n  }");
}

int main(void) {
  printf("{\n");

  test_strlen();
  printf(",\n");
  test_isalpha();
  printf(",\n");
  test_isdigit();
  printf(",\n");
  test_isalnum();
  printf(",\n");
  test_isascii();
  printf(",\n");
  test_isprint();
  printf(",\n");
  test_toupper();
  printf(",\n");
  test_tolower();
  printf(",\n");
  test_atoi();
  printf("\n");

  printf("}\n");
  return 0;
}
