# 34_put_together 中文说明

> 本文是 `README` 的中文翻译，原文保留在同目录下的 `README`。以原文为准。

现在我们可以来做最后一块了：
 - 统计某个输入文件中出现的各个值的计数

然后就是把所有部分拼在一起。开始之前，请注意
我们已经放好了指向上几个问题中你处理过的那些文件的 symlinks
（"symbolic links" 的简称）。符号链接的意思基本上是：当你打开这个文件时，
它打开的是它所链接的那个文件（所以打开 counts.c 会打开
../27_counts/counts.c ）。

对于这个问题，你首先要写函数：

  counts_t * countFile(const char * filename, kvarray_t * kvPairs)

写在 main.c 文件中。注意，你会发现使用你在之前几个问题中写过的
若干函数很有帮助（事实上，大部分工作应该已经完成了）。

写完 countFile 之后，就该写你的 main 函数了。你也要
把这个函数写在 main.c 文件中。注意我们已经把 main 函数的高层算法
写成注释了，所以你只要把这个算法翻译成代码就行。你还需要加一些
错误检查。

一旦你写完这两个函数，你就应该有一个能运行的程序了！
编译、测试并调试它。

我们提供了两个测试用例，以及它们对应的正确输出。

第一个测试用例：
  ./count_values kvs1.txt list1a.txt list1b.txt

应该产生两个输出文件（list1a.txt.counts 和 list1b.txt.counts）。
正确的内容可以在 list1a.txt.ans 和 list1b.txt.ans 中找到。

第二个测试用例：
  ./count_values kvs2.txt list2a.txt list2b.txt list2c.txt

应该产生 3 个文件（命名要恰当），答案可以在
同名的 .ans 文件中找到。

用 git add . 提交你的作业。
