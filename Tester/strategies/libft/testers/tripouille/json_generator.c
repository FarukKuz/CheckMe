#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>
#include <limits.h>

int main(void) {
    printf("{\n");

    printf("  \"ft_strlen\": {\"tests\": [{\"id\": 1, \"input\": \"\\\"123\\\"\", \"expected\": \"%zu\"}, {\"id\": 2, \"input\": \"\\\"\\\"\", \"expected\": \"%zu\"}]},\n", strlen("123"), strlen(""));

    printf("  \"ft_isalpha\": {\"tests\": [{\"id\": 1, \"input\": \"'`' (96)\", \"expected\": \"%d\"}, {\"id\": 2, \"input\": \"'a' (97)\", \"expected\": \"%d\"}, {\"id\": 3, \"input\": \"'{' (123)\", \"expected\": \"%d\"}, {\"id\": 4, \"input\": \"'z' (122)\", \"expected\": \"%d\"}, {\"id\": 5, \"input\": \"'@' (64)\", \"expected\": \"%d\"}, {\"id\": 6, \"input\": \"'A' (65)\", \"expected\": \"%d\"}, {\"id\": 7, \"input\": \"'[' (91)\", \"expected\": \"%d\"}, {\"id\": 8, \"input\": \"'Z' (90)\", \"expected\": \"%d\"}]},\n", isalpha('a'-1), isalpha('a'), isalpha('z'+1), isalpha('z'), isalpha('A'-1), isalpha('A'), isalpha('Z'+1), isalpha('Z'));

    printf("  \"ft_isdigit\": {\"tests\": [{\"id\": 1, \"input\": \"'/' (47)\", \"expected\": \"%d\"}, {\"id\": 2, \"input\": \"'0' (48)\", \"expected\": \"%d\"}, {\"id\": 3, \"input\": \"':' (58)\", \"expected\": \"%d\"}, {\"id\": 4, \"input\": \"'9' (57)\", \"expected\": \"%d\"}]},\n", isdigit('0'-1), isdigit('0'), isdigit('9'+1), isdigit('9'));

    printf("  \"ft_isalnum\": {\"tests\": [{\"id\": 1, \"input\": \"'`' (96)\", \"expected\": \"%d\"}, {\"id\": 2, \"input\": \"'a' (97)\", \"expected\": \"%d\"}, {\"id\": 3, \"input\": \"'{' (123)\", \"expected\": \"%d\"}, {\"id\": 4, \"input\": \"'z' (122)\", \"expected\": \"%d\"}, {\"id\": 5, \"input\": \"'@' (64)\", \"expected\": \"%d\"}, {\"id\": 6, \"input\": \"'A' (65)\", \"expected\": \"%d\"}, {\"id\": 7, \"input\": \"'[' (91)\", \"expected\": \"%d\"}, {\"id\": 8, \"input\": \"'Z' (90)\", \"expected\": \"%d\"}, {\"id\": 9, \"input\": \"'/' (47)\", \"expected\": \"%d\"}, {\"id\": 10, \"input\": \"'0' (48)\", \"expected\": \"%d\"}, {\"id\": 11, \"input\": \"':' (58)\", \"expected\": \"%d\"}, {\"id\": 12, \"input\": \"'9' (57)\", \"expected\": \"%d\"}]},\n", isalnum('a'-1), isalnum('a'), isalnum('z'+1), isalnum('z'), isalnum('A'-1), isalnum('A'), isalnum('Z'+1), isalnum('Z'), isalnum('0'-1), isalnum('0'), isalnum('9'+1), isalnum('9'));

    printf("  \"ft_isascii\": {\"tests\": [{\"id\": 1, \"input\": \"-1\", \"expected\": \"%d\"}, {\"id\": 2, \"input\": \"0\", \"expected\": \"%d\"}, {\"id\": 3, \"input\": \"128\", \"expected\": \"%d\"}, {\"id\": 4, \"input\": \"127\", \"expected\": \"%d\"}]},\n", isascii(-1), isascii(0), isascii(128), isascii(127));

    printf("  \"ft_isprint\": {\"tests\": [{\"id\": 1, \"input\": \"31\", \"expected\": \"%d\"}, {\"id\": 2, \"input\": \"' ' (32)\", \"expected\": \"%d\"}, {\"id\": 3, \"input\": \"127\", \"expected\": \"%d\"}, {\"id\": 4, \"input\": \"'~' (126)\", \"expected\": \"%d\"}]},\n", isprint(31), isprint(' '), isprint(127), isprint('~'));

    printf("  \"ft_toupper\": {\"tests\": [{\"id\": 1, \"input\": \"'`' (96)\", \"expected\": \"%d\"}, {\"id\": 2, \"input\": \"'a' (97)\", \"expected\": \"%d\"}, {\"id\": 3, \"input\": \"'{' (123)\", \"expected\": \"%d\"}, {\"id\": 4, \"input\": \"'z' (122)\", \"expected\": \"%d\"}]},\n", toupper('a'-1), toupper('a'), toupper('z'+1), toupper('z'));

    printf("  \"ft_tolower\": {\"tests\": [{\"id\": 1, \"input\": \"'@' (64)\", \"expected\": \"%d\"}, {\"id\": 2, \"input\": \"'A' (65)\", \"expected\": \"%d\"}, {\"id\": 3, \"input\": \"'[' (91)\", \"expected\": \"%d\"}, {\"id\": 4, \"input\": \"'Z' (90)\", \"expected\": \"%d\"}]},\n", tolower('A'-1), tolower('A'), tolower('Z'+1), tolower('Z'));

    printf("  \"ft_atoi\": {\"tests\": [{\"id\": 1, \"input\": \"whitespace+1\", \"expected\": \"%d\"}, {\"id\": 2, \"input\": \"whitespace+a1\", \"expected\": \"%d\"}, {\"id\": 7, \"input\": \"whitespace+0\", \"expected\": \"%d\"}, {\"id\": 8, \"input\": \"+42lyon\", \"expected\": \"%d\"}, {\"id\": 10, \"input\": \"INT_MAX\", \"expected\": \"%d\"}, {\"id\": 11, \"input\": \"INT_MIN\", \"expected\": \"%d\"}, {\"id\": 12, \"input\": \"-+42\", \"expected\": \"%d\"}, {\"id\": 13, \"input\": \"+-42\", \"expected\": \"%d\"}]},\n", atoi("\t\n\v\f\r1"), atoi("\t\n\v\f\ra1"), atoi("\t\n\v\f\r0"), atoi("+42lyon"), atoi("2147483647"), atoi("-2147483648"), atoi("-+42"), atoi("+-42"));

    printf("  \"ft_bzero\": {\"tests\": [{\"id\": 1, \"input\": \"tab, 0\", \"expected\": \"tab[0]=='A'\"}, {\"id\": 2, \"input\": \"tab, 42\", \"expected\": \"42 bytes zeroed\"}, {\"id\": 3, \"input\": \"tab, 42\", \"expected\": \"42 bytes zeroed\"}]},\n");

    printf("  \"ft_memset\": {\"tests\": [{\"id\": 1, \"input\": \"tab, 'A', 0\", \"expected\": \"tab[0]==0\"}, {\"id\": 2, \"input\": \"tab, 'A', 42\", \"expected\": \"42 bytes 'A'\"}]},\n");

    printf("  \"ft_memcpy\": {\"tests\": [{\"id\": 1, \"input\": \"dest, src, 0\", \"expected\": \"dest[0]=='A'\"}, {\"id\": 2, \"input\": \"dest, NULL, 0\", \"expected\": \"returns dest\"}, {\"id\": 3, \"input\": \"dest, {0,0}, 2\", \"expected\": \"2 bytes copied\"}]},\n");

    printf("  \"ft_memmove\": {\"tests\": [{\"id\": 1, \"input\": \"s0, s, 7\", \"expected\": \"7 bytes copied\"}, {\"id\": 2, \"input\": \"s, s+2, 0\", \"expected\": \"unchanged\"}, {\"id\": 3, \"input\": \"s, s+2, 2\", \"expected\": \"forward copy\"}, {\"id\": 4, \"input\": \"s+1, s, 2\", \"expected\": \"backward copy\"}]},\n");

    printf("  \"ft_memchr\": {\"tests\": [{\"id\": 1, \"input\": \"s, 0, 0\", \"expected\": \"NULL\"}, {\"id\": 2, \"input\": \"s, 0, 1\", \"expected\": \"s\"}, {\"id\": 3, \"input\": \"s, 2, 3\", \"expected\": \"s+2\"}, {\"id\": 4, \"input\": \"s, 6, 6\", \"expected\": \"NULL\"}, {\"id\": 5, \"input\": \"s, 2+256, 3\", \"expected\": \"s+2\"}]},\n");

    printf("  \"ft_memcmp\": {\"tests\": [{\"id\": 1, \"input\": \"s, sCpy, 4\", \"expected\": \"0\"}, {\"id\": 2, \"input\": \"s, s2, 0\", \"expected\": \"0\"}, {\"id\": 3, \"input\": \"s, s2, 1\", \"expected\": \">0\"}, {\"id\": 4, \"input\": \"s2, s, 1\", \"expected\": \"<0\"}, {\"id\": 5, \"input\": \"s2, s3, 4\", \"expected\": \"!=0\"}]},\n");

    printf("  \"ft_strchr\": {\"tests\": [{\"id\": 1, \"input\": \"tripouille, 't'\", \"expected\": \"s\"}, {\"id\": 2, \"input\": \"tripouille, 'l'\", \"expected\": \"s+7\"}, {\"id\": 3, \"input\": \"tripouille, 'z'\", \"expected\": \"NULL\"}, {\"id\": 4, \"input\": \"tripouille, 0\", \"expected\": \"s+10\"}, {\"id\": 5, \"input\": \"tripouille, 't'+256\", \"expected\": \"s\"}]},\n");

    printf("  \"ft_strrchr\": {\"tests\": [{\"id\": 1, \"input\": \"tripouille, 't'\", \"expected\": \"s\"}, {\"id\": 2, \"input\": \"tripouille, 'l'\", \"expected\": \"s+8\"}, {\"id\": 3, \"input\": \"ltripouiel, 'l'\", \"expected\": \"s+9\"}, {\"id\": 4, \"input\": \"tripouille, 'z'\", \"expected\": \"NULL\"}, {\"id\": 5, \"input\": \"tripouille, 0\", \"expected\": \"s+10\"}]},\n");

    printf("  \"ft_strncmp\": {\"tests\": [{\"id\": 1, \"input\": \"t, empty, 0\", \"expected\": \"0\"}, {\"id\": 2, \"input\": \"1234, 1235, 3\", \"expected\": \"0\"}, {\"id\": 3, \"input\": \"1234, 1235, 4\", \"expected\": \"<0\"}, {\"id\": 6, \"input\": \"Tripouille, Tripouille, 42\", \"expected\": \"0\"}, {\"id\": 7, \"input\": \"Tripouille, tripouille, 42\", \"expected\": \"<0\"}]},\n");

    printf("  \"ft_strlcpy\": {\"tests\": [{\"id\": 1, \"input\": \"dest, coucou, 0\", \"expected\": \"6\"}, {\"id\": 2, \"input\": \"dest, coucou, 1\", \"expected\": \"6\"}, {\"id\": 6, \"input\": \"dest, coucou, 7\", \"expected\": \"6\"}, {\"id\": 8, \"input\": \"dest, empty, 42\", \"expected\": \"0\"}]},\n");

    printf("  \"ft_strlcat\": {\"tests\": [{\"id\": 1, \"input\": \"B, AAAAAAAAA, 0\", \"expected\": \"9\"}, {\"id\": 2, \"input\": \"B, AAAAAAAAA, 1\", \"expected\": \"10\"}, {\"id\": 5, \"input\": \"CCCCC, AAAAAAAAA, -1\", \"expected\": \"14\"}]},\n");

    printf("  \"ft_strnstr\": {\"tests\": [{\"id\": 1, \"input\": \"aaabcabcd, aabc, 0\", \"expected\": \"NULL\"}, {\"id\": 2, \"input\": \"aaabcabcd, aabc, -1\", \"expected\": \"s+1\"}, {\"id\": 7, \"input\": \"empty, coucou, -1\", \"expected\": \"NULL\"}, {\"id\": 10, \"input\": \"aaabcabcd, abcd, 9\", \"expected\": \"s+5\"}]},\n");

    printf("  \"ft_strdup\": {\"tests\": [{\"id\": 1, \"input\": \"coucou\", \"expected\": \"coucou\"}, {\"id\": 3, \"input\": \"empty\", \"expected\": \"empty\"}]},\n");

    printf("  \"ft_calloc\": {\"tests\": [{\"id\": 1, \"input\": \"2, 2\", \"expected\": \"4 bytes zeroed\"}, {\"id\": 3, \"input\": \"SIZE_MAX, SIZE_MAX\", \"expected\": \"NULL\"}, {\"id\": 6, \"input\": \"0, 0\", \"expected\": \"!= NULL\"}]},\n");

    printf("  \"ft_substr\": {\"tests\": [{\"id\": 1, \"input\": \"tripouille, 0, 42000\", \"expected\": \"tripouille\"}, {\"id\": 3, \"input\": \"tripouille, 1, 1\", \"expected\": \"r\"}, {\"id\": 5, \"input\": \"tripouille, 100, 1\", \"expected\": \"empty\"}]},\n");

    printf("  \"ft_strjoin\": {\"tests\": [{\"id\": 1, \"input\": \"tripouille, 42\", \"expected\": \"tripouille42\"}, {\"id\": 3, \"input\": \"empty, 42\", \"expected\": \"42\"}]},\n");

    printf("  \"ft_strtrim\": {\"tests\": [{\"id\": 1, \"input\": \"xxxtrip, x\", \"expected\": \"trip\"}, {\"id\": 7, \"input\": \"xxx, x\", \"expected\": \"empty\"}]},\n");

    printf("  \"ft_split\": {\"tests\": [{\"id\": 2, \"input\": \"trip 42, ' '\", \"expected\": \"[trip, 42, NULL]\"}, {\"id\": 9, \"input\": \"spaces, ' '\", \"expected\": \"[NULL]\"}]},\n");

    printf("  \"ft_itoa\": {\"tests\": [{\"id\": 1, \"input\": \"INT_MAX\", \"expected\": \"2147483647\"}, {\"id\": 3, \"input\": \"INT_MIN\", \"expected\": \"-2147483648\"}, {\"id\": 5, \"input\": \"0\", \"expected\": \"0\"}, {\"id\": 11, \"input\": \"42\", \"expected\": \"42\"}]},\n");

    printf("  \"ft_strmapi\": {\"tests\": [{\"id\": 1, \"input\": \"1234, addOne\", \"expected\": \"1357\"}]},\n");

    printf("  \"ft_striteri\": {\"tests\": [{\"id\": 3, \"input\": \"0000000000, iter\", \"expected\": \"0123456789\"}]},\n");

    printf("  \"ft_putchar_fd\": {\"tests\": [{\"id\": 1, \"input\": \"'a', fd\", \"expected\": \"a\"}]},\n");

    printf("  \"ft_putstr_fd\": {\"tests\": [{\"id\": 1, \"input\": \"42, fd\", \"expected\": \"42\"}]},\n");

    printf("  \"ft_putendl_fd\": {\"tests\": [{\"id\": 1, \"input\": \"42, fd\", \"expected\": \"42\\\\n\"}]},\n");

    printf("  \"ft_putnbr_fd\": {\"tests\": [{\"id\": 1, \"input\": \"0, fd\", \"expected\": \"0\"}, {\"id\": 3, \"input\": \"INT_MAX, fd\", \"expected\": \"2147483647\"}, {\"id\": 4, \"input\": \"INT_MIN, fd\", \"expected\": \"-2147483648\"}, {\"id\": 5, \"input\": \"-42, fd\", \"expected\": \"-42\"}]}\n");

    printf("}\n");
    return 0;
}
