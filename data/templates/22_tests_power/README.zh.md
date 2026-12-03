# 22_tests_power 中文说明

> 本文是 `README` 的中文翻译，原文保留在同目录下的 `README`。以原文为准。

这个作业要求你为

unsigned power (unsigned x, unsigned y);

写测试用例，这个函数你会在下一个作业里写（如果你想读下一个作业的说明，
它们在 next-README 里）。

和之前的测试作业不同，你要用 C 代码来做测试。具体来说，你应创建一个名为
test-power.c 的文件，其中有一个执行测试的 main 函数。

如果 power 函数通过所有测试用例，你的程序应以 EXIT_SUCCESS 退出。如果
power 函数未通过任何一个测试用例，你的程序应以 EXIT_FAILURE 退出。注意，
如果 main 返回，那么程序的退出状态就是 main 的返回值。不过，你可以让程序
（在任何位置）立即退出，只要调用 exit 并传入 EXIT_SUCCESS 或 EXIT_FAILURE，
例如

exit(EXIT_FAILURE);

做这个作业的几点说明：
  (1) 你要在 test-power.c 文件里、调用 power 之前先写出 power 的原型，
      以便让编译器知道这个函数的签名，以及实现会在别处找到。
  (2) 在 /usr/local/l2p/power/ 下以已编译的目标文件形式，提供了 power 的一份
      正确实现和多份错误实现。其中 power.o 是正确的，其余都是有问题的。
  (3) 我们提供了 run_all.sh，它会遍历 /usr/local/l2p/power 下的目标文件，
      编译你的测试代码并与每个目标文件链接。它会确保正确的实现通过你的所有
      测试用例，并且每个错误实现至少有一个测试用例不通过。
  (4) 我做这个作业时写了下面这个辅助函数：
       void run_check(unsigned x, unsigned y, unsigned expected_ans)
      它调用 power，检查结果是否为 expected_ans，如果不是，就打印一条信息并
      调用 exit(EXIT_FAILURE)。
  (5) 你需要自己想办法提供期望的答案。你可以手工把它们算出来，或者找别的
      办法产生它们。但是，没有直接调用正确实现的办法。
  (6) 和之前一样，这些错误实现是通过对正确实现做小改动造出来的。它们都能被
      合理构造的测试找出来。其中最可能棘手的一个，是程序员在某处用了类型
      不正确的变量造成的（提示）……
你完成之后应提交 test-power.c。
