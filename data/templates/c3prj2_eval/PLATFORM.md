# Building with `make` / 关于用 `make` 构建

**[中文](#中文) | [English](#english)**

---

## English

The Makefile in this folder links against object files that the course provided,
such as `deck.o` and `eval.o`. Those were shipped as Linux x86-64 binaries and
their source was never published, so they cannot be rebuilt here and `make` will
fail with a missing-file error.

`grade` does not use the Makefile. It builds your code against its own copy of
the test driver and reports whether every test case passes, which is the feedback
the original tool gave. That is the supported way to check your work on this
platform.

If you want to understand what the provided objects do, their behaviour is
described in `REVERSE_ENGINEERING.md`, and the recovered source of the ones that
could be reconstructed lives under `data/drivers/`.

---

## 中文

这个文件夹里的 Makefile 会链接老师提供的目标文件，比如 `deck.o` 和 `eval.o`。
它们当年是以 Linux x86-64 二进制形式发布的，源码从未公开，所以在这里没法重新
编译出来，`make` 会因为找不到文件而失败。

`grade` 不走 Makefile。它用自己的测试驱动来编译你的代码，然后告诉你每个用例
是否通过——这正是原版工具给出的反馈。在这个平台上，这是被支持的验证方式。

想了解那些目标文件具体做了什么，行为记录在 `REVERSE_ENGINEERING.md` 里；
能反推出来的那几个，源码在 `data/drivers/` 下。
