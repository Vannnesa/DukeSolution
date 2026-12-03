# 23_power_rec 中文说明

> 本文是 `README` 的中文翻译，原文保留在同目录下的 `README`。以原文为准。

编写一个递归函数 unsigned power(unsigned x, unsigned y)，它计算 x 的 y 次幂。注意函数的签名（unsigned 整数）。
注意，虽然在数学上 0 的 0 次幂是未定义的，但我们规定对于这个函数，0 的 0 次幂应当为 1。

把它保存到一个名为 power.c 的文件中。

你必须使用递归（不能使用迭代）。

用你上一次作业中的 test-power.c 来测试你的 power 实现。你可以把上一次作业中的这个文件符号链接到当前目录：

ln -s ../22_tests_power/test-power.c ./

然后你应当编写一个 Makefile，它把每个 C 文件分别编译成目标文件，再把它们链接在一起。
