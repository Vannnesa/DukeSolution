/*
 * isPrime-broken3 — recovered from the course-supplied executable of the same name.
 *
 * The course shipped these as prebuilt Linux x86-64 binaries, which cannot run
 * on macOS or Windows. This file is the same program as C source, transcribed
 * from the disassembly (see re/elf/08_testing__isPrime-broken3.md). `grade`
 * compiles it for your machine the first time you run the assignment, so
 * `./isPrime-broken3 <number>` works as the README describes.
 *
 * Behaviour recovered from the original:
 *   - the primality logic is byte-for-byte the same as isPrime-correct;
 *     only the message for an unparsable argument differs, printing
 *     "<arg> is not prime" instead of the "Ooops" line.
 *
 * Exact strings, including the original's misspelling of "primailty":
     "Please provide exactly one number to test for primailty"
     "%s is not prime\n"
     "%ld is prime\n"
     "%ld is not prime\n"
 */

#include <stdio.h>
#include <stdlib.h>

#define MESSAGE "%s is not prime\n"

/* Trial division, as compiled in the original (isPrime+0x0 .. isPrime+0x36). */
static int isPrime(long n) {
  if (n <= 1) return 0;
  if (n == 2) return 1;
  if ((n & 1) == 0) return 0;
  for (long i = 2; i != n; i++) {
    if (n % i == 0) return 0;
  }
  return 1;
}

int main(int argc, char ** argv) {
  if (argc != 2) {
    puts("Please provide exactly one number to test for primailty");
    return 1;
  }

  char * end = NULL;
  long n = strtol(argv[1], &end, 0);
  if (end == argv[1] || end == NULL || *end != '\0') {
    printf(MESSAGE "\n", argv[1]);
    return 1;
  }

  if (isPrime(n)) {
    printf("%ld is prime\n", n);
  } else {
    printf("%ld is not prime\n", n);
  }
  return 0;
}
