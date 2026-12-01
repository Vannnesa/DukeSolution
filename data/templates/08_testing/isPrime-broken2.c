/*
 * isPrime-broken2 — recovered from the course-supplied executable of the same name.
 *
 * The course shipped these as prebuilt Linux x86-64 binaries, which cannot run
 * on macOS or Windows. This file is the same program as C source, transcribed
 * from the disassembly (see re/elf/08_testing__isPrime-broken2.md). `grade`
 * compiles it for your machine the first time you run the assignment, so
 * `./isPrime-broken2 <number>` works as the README describes.
 *
 * Behaviour recovered from the original:
 *   - identical to isPrime-correct except that every n > 100 is reported
 *     as not prime (so 101 is the smallest prime it gets wrong).
 *
 * Exact strings, including the original's misspelling of "primailty":
     "Please provide exactly one number to test for primailty"
     "Ooops, %s does not seem to be a number!\n"
     "%ld is prime\n"
     "%ld is not prime\n"
 */

#include <stdio.h>
#include <stdlib.h>

#define MESSAGE "Ooops, %s does not seem to be a number!\n"

/* broken2: everything above 100 is called "not prime"
 * (main+0x8b `cmpq $0x64,%rdi` / `jle`), after the usual trial division. */
static int isPrime(long n) {
  int prime;
  if (n <= 1) prime = 0;
  else if (n == 2) prime = 1;
  else if ((n & 1) == 0) prime = 0;
  else {
    prime = 1;
    for (long i = 2; i != n; i++) {
      if (n % i == 0) { prime = 0; break; }
    }
  }
  if (n > 100) return 0;
  return prime;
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
