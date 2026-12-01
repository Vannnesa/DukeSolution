# Building with `make`

The Makefile in this folder links against object files that the course
provided, such as `deck.o` and `eval.o`. Those were shipped as Linux x86-64
binaries and their source was never published, so they cannot be rebuilt here
and `make` will fail with a missing-file error.

`grade` does not use the Makefile. It builds your code against its own copy of
the test driver and reports whether every test case passes, which is the
feedback the original tool gave. That is the supported way to check your work
on this platform.

If you want to understand what the provided objects do, their behaviour is
described in `REVERSE_ENGINEERING.md` and the recovered source of the ones that
could be reconstructed lives under `data/drivers/`.
