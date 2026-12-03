# 15_tests_subseq 中文说明

> 本文是 `README` 的中文翻译，原文保留在同目录下的 `README`。以原文为准。

这次作业，你要为你的下一次作业编写测试用例
（和往常一样，那次作业的说明可以在 next-README 中找到）。

和往常一样，你可以在 /usr/local/l2p/subseq 中找到一个正确的实现
和许多被改坏的实现。

和在 power 那次一样，这些是以编译好的目标文件形式提供的，
你应该写一个 C 程序（在 test-subseq.c 中），让它的 main 函数
测试 maxSeq 函数。和之前一样，如果所有测试都通过，它应该以
EXIT_SUCCESS 退出；如果有任何测试失败，则以 EXIT_FAILURE 退出。
注意你需要为 maxSeq 写出原型：

 size_t maxSeq(int * array, size_t n);

写在你自己的 test-subseq.c 文件里，这样编译器才知道
maxSeq 函数。正确的位置是在你 #include
所需的任何 .h 文件之后，但在你写的任何其他代码之前。


我们已经提供了 run_all.sh，帮助你用你的测试用例运行
所有的实现。

提示：想一想你不仅可以改变数组中的值，还可以改变
大小。那值随时间变化的情况又怎样呢？
