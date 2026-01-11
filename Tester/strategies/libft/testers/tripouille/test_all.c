/*
 * Tripouille Test Expected Values Generator
 * Compile: gcc -o test_all test_all.c
 * Run: ./test_all
 *
 * Bu dosya tüm stdlib fonksiyonlarını Tripouille girdileriyle çalıştırır
 * ve beklenen çıktıları verir.
 */

#include <ctype.h>
#include <limits.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
  printf("=== TRIPOUILLE EXPECTED VALUES ===\n\n");

  /* ==================== ft_strlen ==================== */
  printf("=== ft_strlen ===\n");
  printf("/* 1 */ strlen(\"123\") = %zu\n", strlen("123"));
  printf("/* 2 */ strlen(\"\") = %zu\n", strlen(""));
  printf("\n");

  /* ==================== ft_isalpha ==================== */
  printf("=== ft_isalpha ===\n");
  printf("/* 1 */ isalpha('a'-1) [96] = %d\n", isalpha('a' - 1));
  printf("/* 2 */ isalpha('a') [97] = %d\n", isalpha('a'));
  printf("/* 3 */ isalpha('z'+1) [123] = %d\n", isalpha('z' + 1));
  printf("/* 4 */ isalpha('z') [122] = %d\n", isalpha('z'));
  printf("/* 5 */ isalpha('A'-1) [64] = %d\n", isalpha('A' - 1));
  printf("/* 6 */ isalpha('A') [65] = %d\n", isalpha('A'));
  printf("/* 7 */ isalpha('Z'+1) [91] = %d\n", isalpha('Z' + 1));
  printf("/* 8 */ isalpha('Z') [90] = %d\n", isalpha('Z'));
  printf("\n");

  /* ==================== ft_isdigit ==================== */
  printf("=== ft_isdigit ===\n");
  printf("/* 1 */ isdigit('0'-1) [47] = %d\n", isdigit('0' - 1));
  printf("/* 2 */ isdigit('0') [48] = %d\n", isdigit('0'));
  printf("/* 3 */ isdigit('9'+1) [58] = %d\n", isdigit('9' + 1));
  printf("/* 4 */ isdigit('9') [57] = %d\n", isdigit('9'));
  printf("\n");

  /* ==================== ft_isalnum ==================== */
  printf("=== ft_isalnum ===\n");
  printf("/* 1 */ isalnum('a'-1) [96] = %d\n", isalnum('a' - 1));
  printf("/* 2 */ isalnum('a') [97] = %d\n", isalnum('a'));
  printf("/* 3 */ isalnum('z'+1) [123] = %d\n", isalnum('z' + 1));
  printf("/* 4 */ isalnum('z') [122] = %d\n", isalnum('z'));
  printf("/* 5 */ isalnum('A'-1) [64] = %d\n", isalnum('A' - 1));
  printf("/* 6 */ isalnum('A') [65] = %d\n", isalnum('A'));
  printf("/* 7 */ isalnum('Z'+1) [91] = %d\n", isalnum('Z' + 1));
  printf("/* 8 */ isalnum('Z') [90] = %d\n", isalnum('Z'));
  printf("/* 9 */ isalnum('0'-1) [47] = %d\n", isalnum('0' - 1));
  printf("/* 10 */ isalnum('0') [48] = %d\n", isalnum('0'));
  printf("/* 11 */ isalnum('9'+1) [58] = %d\n", isalnum('9' + 1));
  printf("/* 12 */ isalnum('9') [57] = %d\n", isalnum('9'));
  printf("\n");

  /* ==================== ft_isascii ==================== */
  printf("=== ft_isascii ===\n");
  printf("/* 1 */ isascii(-1) = %d\n", isascii(-1));
  printf("/* 2 */ isascii(0) = %d\n", isascii(0));
  printf("/* 3 */ isascii(128) = %d\n", isascii(128));
  printf("/* 4 */ isascii(127) = %d\n", isascii(127));
  printf("\n");

  /* ==================== ft_isprint ==================== */
  printf("=== ft_isprint ===\n");
  printf("/* 1 */ isprint(' '-1) [31] = %d\n", isprint(' ' - 1));
  printf("/* 2 */ isprint(' ') [32] = %d\n", isprint(' '));
  printf("/* 3 */ isprint('~'+1) [127] = %d\n", isprint('~' + 1));
  printf("/* 4 */ isprint('~') [126] = %d\n", isprint('~'));
  printf("\n");

  /* ==================== ft_toupper ==================== */
  printf("=== ft_toupper ===\n");
  printf("/* 1 */ toupper('a'-1) [96] = %d\n", toupper('a' - 1));
  printf("/* 2 */ toupper('a') [97] = %d (expected 'A'=65)\n", toupper('a'));
  printf("/* 3 */ toupper('z'+1) [123] = %d\n", toupper('z' + 1));
  printf("/* 4 */ toupper('z') [122] = %d (expected 'Z'=90)\n", toupper('z'));
  printf("\n");

  /* ==================== ft_tolower ==================== */
  printf("=== ft_tolower ===\n");
  printf("/* 1 */ tolower('A'-1) [64] = %d\n", tolower('A' - 1));
  printf("/* 2 */ tolower('A') [65] = %d (expected 'a'=97)\n", tolower('A'));
  printf("/* 3 */ tolower('Z'+1) [91] = %d\n", tolower('Z' + 1));
  printf("/* 4 */ tolower('Z') [90] = %d (expected 'z'=122)\n", tolower('Z'));
  printf("\n");

  /* ==================== ft_atoi ==================== */
  printf("=== ft_atoi ===\n");
  printf("/* 1 */ atoi(\"\\t\\n\\v\\f\\r1\") = %d\n", atoi("\t\n\v\f\r1"));
  printf("/* 2 */ atoi(\"\\t\\n\\v\\f\\ra1\") = %d\n", atoi("\t\n\v\f\ra1"));
  printf("/* 3 */ atoi(\"\\t\\n\\v\\f\\r--1\") = %d\n", atoi("\t\n\v\f\r--1"));
  printf("/* 4 */ atoi(\"\\t\\n\\v\\f\\r++1\") = %d\n", atoi("\t\n\v\f\r++1"));
  printf("/* 5 */ atoi(\"\\t\\n\\v\\f\\r+1\") = %d\n", atoi("\t\n\v\f\r+1"));
  printf("/* 6 */ atoi(\"\\t\\n\\v\\f\\r-1\") = %d\n", atoi("\t\n\v\f\r-1"));
  printf("/* 7 */ atoi(\"\\t\\n\\v\\f\\r0\") = %d\n", atoi("\t\n\v\f\r0"));
  printf("/* 8 */ atoi(\"\\t\\n\\v\\f\\r+42lyon\") = %d\n",
         atoi("\t\n\v\f\r+42lyon"));
  printf("/* 9 */ atoi(\"\\t\\n\\v\\f\\r+101\") = %d\n",
         atoi("\t\n\v\f\r+101"));
  printf("/* 10 */ atoi(\"\\t\\n\\v\\f\\r2147483647\") = %d\n",
         atoi("\t\n\v\f\r2147483647"));
  printf("/* 11 */ atoi(\"\\t\\n\\v\\f\\r-2147483648\") = %d\n",
         atoi("\t\n\v\f\r-2147483648"));
  printf("/* 12 */ atoi(\"-+42\") = %d\n", atoi("-+42"));
  printf("/* 13 */ atoi(\"+-42\") = %d\n", atoi("+-42"));
  printf("/* 14 */ atoi(\"+\\t\\n\\v\\f\\r42\") = %d\n", atoi("+\t\n\v\f\r42"));
  printf("/* 15 */ atoi(\"-\\t\\n\\v\\f\\r42\") = %d\n", atoi("-\t\n\v\f\r42"));
  printf("/* 16 */ atoi(\"1\\t\\n\\v\\f\\r42\") = %d\n", atoi("1\t\n\v\f\r42"));
  printf("/* 17 */ atoi(\"-1\\t\\n\\v\\f\\r42\") = %d\n",
         atoi("-1\t\n\v\f\r42"));
  printf("\n");

  /* ==================== ft_memchr ==================== */
  printf("=== ft_memchr ===\n");
  char mem_s[] = {0, 1, 2, 3, 4, 5};
  printf("/* 1 */ memchr(s, 0, 0) == NULL: %s\n",
         memchr(mem_s, 0, 0) == NULL ? "true" : "false");
  printf("/* 2 */ memchr(s, 0, 1) == s: %s\n",
         memchr(mem_s, 0, 1) == mem_s ? "true" : "false");
  printf("/* 3 */ memchr(s, 2, 3) == s+2: %s\n",
         memchr(mem_s, 2, 3) == mem_s + 2 ? "true" : "false");
  printf("/* 4 */ memchr(s, 6, 6) == NULL: %s\n",
         memchr(mem_s, 6, 6) == NULL ? "true" : "false");
  printf("/* 5 */ memchr(s, 2+256, 3) == s+2: %s\n",
         memchr(mem_s, 2 + 256, 3) == mem_s + 2 ? "true" : "false");
  printf("\n");

  /* ==================== ft_memcmp ==================== */
  printf("=== ft_memcmp ===\n");
  char cmp_s[] = {-128, 0, 127, 0};
  char cmp_sCpy[] = {-128, 0, 127, 0};
  char cmp_s2[] = {0, 0, 127, 0};
  char cmp_s3[] = {0, 0, 42, 0};
  printf("/* 1 */ memcmp(s, sCpy, 4) = %d\n", memcmp(cmp_s, cmp_sCpy, 4));
  printf("/* 2 */ memcmp(s, s2, 0) = %d\n", memcmp(cmp_s, cmp_s2, 0));
  printf("/* 3 */ memcmp(s, s2, 1) = %d (expected >0)\n",
         memcmp(cmp_s, cmp_s2, 1));
  printf("/* 4 */ memcmp(s2, s, 1) = %d (expected <0)\n",
         memcmp(cmp_s2, cmp_s, 1));
  printf("/* 5 */ memcmp(s2, s3, 4) = %d (expected !=0)\n",
         memcmp(cmp_s2, cmp_s3, 4));
  printf("\n");

  /* ==================== ft_strchr ==================== */
  printf("=== ft_strchr ===\n");
  char chr_s[] = "tripouille";
  printf("/* 1 */ strchr(s, 't') == s: %s\n",
         strchr(chr_s, 't') == chr_s ? "true" : "false");
  printf("/* 2 */ strchr(s, 'l') == s+7: %s\n",
         strchr(chr_s, 'l') == chr_s + 7 ? "true" : "false");
  printf("/* 3 */ strchr(s, 'z') == NULL: %s\n",
         strchr(chr_s, 'z') == NULL ? "true" : "false");
  printf("/* 4 */ strchr(s, 0) == s+10: %s\n",
         strchr(chr_s, 0) == chr_s + 10 ? "true" : "false");
  printf("/* 5 */ strchr(s, 't'+256) == s: %s\n",
         strchr(chr_s, 't' + 256) == chr_s ? "true" : "false");
  printf("\n");

  /* ==================== ft_strrchr ==================== */
  printf("=== ft_strrchr ===\n");
  char rchr_s[] = "tripouille";
  char rchr_s2[] = "ltripouiel";
  char rchr_s3[] = "";
  printf("/* 1 */ strrchr(s, 't') == s: %s\n",
         strrchr(rchr_s, 't') == rchr_s ? "true" : "false");
  printf("/* 2 */ strrchr(s, 'l') == s+8: %s\n",
         strrchr(rchr_s, 'l') == rchr_s + 8 ? "true" : "false");
  printf("/* 3 */ strrchr(s2, 'l') == s2+9: %s\n",
         strrchr(rchr_s2, 'l') == rchr_s2 + 9 ? "true" : "false");
  printf("/* 4 */ strrchr(s, 'z') == NULL: %s\n",
         strrchr(rchr_s, 'z') == NULL ? "true" : "false");
  printf("/* 5 */ strrchr(s, 0) == s+10: %s\n",
         strrchr(rchr_s, 0) == rchr_s + 10 ? "true" : "false");
  printf("/* 6 */ strrchr(s, 't'+256) == s: %s\n",
         strrchr(rchr_s, 't' + 256) == rchr_s ? "true" : "false");
  printf("/* 7 */ strrchr(\"\", 'V') == NULL: %s\n",
         strrchr("", 'V') == NULL ? "true" : "false");
  printf("/* 8 */ strrchr(s3, 0) == s3: %s\n",
         strrchr(rchr_s3, 0) == rchr_s3 ? "true" : "false");
  printf("\n");

  /* ==================== ft_strncmp ==================== */
  printf("=== ft_strncmp ===\n");
  printf("/* 1 */ strncmp(\"t\", \"\", 0) = %d\n", strncmp("t", "", 0));
  printf("/* 2 */ strncmp(\"1234\", \"1235\", 3) = %d\n",
         strncmp("1234", "1235", 3));
  printf("/* 3 */ strncmp(\"1234\", \"1235\", 4) = %d (expected <0)\n",
         strncmp("1234", "1235", 4));
  printf("/* 4 */ strncmp(\"1234\", \"1235\", -1) = %d (expected <0)\n",
         strncmp("1234", "1235", -1));
  printf("/* 5 */ strncmp(\"\", \"\", 42) = %d\n", strncmp("", "", 42));
  printf("/* 6 */ strncmp(\"Tripouille\", \"Tripouille\", 42) = %d\n",
         strncmp("Tripouille", "Tripouille", 42));
  printf("/* 7 */ strncmp(\"Tripouille\", \"tripouille\", 42) = %d (expected "
         "<0)\n",
         strncmp("Tripouille", "tripouille", 42));
  printf("/* 8 */ strncmp(\"Tripouille\", \"TriPouille\", 42) = %d (expected "
         ">0)\n",
         strncmp("Tripouille", "TriPouille", 42));
  printf("/* 9 */ strncmp(\"Tripouille\", \"TripouillE\", 42) = %d (expected "
         ">0)\n",
         strncmp("Tripouille", "TripouillE", 42));
  printf("/* 10 */ strncmp(\"Tripouille\", \"TripouilleX\", 42) = %d (expected "
         "<0)\n",
         strncmp("Tripouille", "TripouilleX", 42));
  printf("/* 11 */ strncmp(\"Tripouille\", \"Tripouill\", 42) = %d (expected "
         ">0)\n",
         strncmp("Tripouille", "Tripouill", 42));
  printf("/* 12 */ strncmp(\"\", \"1\", 0) = %d\n", strncmp("", "1", 0));
  printf("/* 13 */ strncmp(\"1\", \"\", 0) = %d\n", strncmp("1", "", 0));
  printf("/* 14 */ strncmp(\"\", \"1\", 1) = %d (expected <0)\n",
         strncmp("", "1", 1));
  printf("/* 15 */ strncmp(\"1\", \"\", 1) = %d (expected >0)\n",
         strncmp("1", "", 1));
  printf("/* 16 */ strncmp(\"\", \"\", 1) = %d\n", strncmp("", "", 1));
  printf("\n");

  printf("=== END OF TESTS ===\n");
  return 0;
}
