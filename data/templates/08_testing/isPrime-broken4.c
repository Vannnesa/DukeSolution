/*
 * isPrime-broken4 — recovered from the course-supplied executable of the same name.
 *
 * The course shipped these as prebuilt Linux x86-64 binaries, which cannot run
 * on macOS or Windows. This file is the same program as C source, transcribed
 * from the disassembly (see re/elf/08_testing__isPrime-broken4.md). `grade`
 * compiles it for your machine the first time you run the assignment, so
 * `./isPrime-broken4 <number>` works as the README describes.
 *
 * Behaviour recovered from the original:
 *   - identical to isPrime-correct except that a negative argument never
 *     terminates. `./isPrime-broken4 -7` hangs.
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

/* broken4: a negative argument reaches the not-prime path, which the original
 * never leaves (main 0x4005c1 `jmp 0x4005c1`). `isPrime-broken4 -7` hangs. */
static int isPrime(long n) {
  if (n <= 1) {
    if (n < 0) {
      /* Exactly what the binary does: spin forever without returning. The
       * counter is volatile so the compiler cannot remove the loop. */
      volatile unsigned long spin = 0;
      for (;;) spin++;
    }
    return 0;
  }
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
