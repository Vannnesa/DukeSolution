# 08_testing 中文说明

> 本文是 `README` 的中文翻译，原文保留在同目录下的 `README`。以原文为准。

这次作业，你要对几个被改坏的 "isPrime" 实现做黑盒测试。
你会看到 isPrime 有四个被改坏的实现：

isPrime-broken1
isPrime-broken2
isPrime-broken3
isPrime-broken4

以及一个正确的实现：

isPrime-correct

它们都接收一个命令行参数，即要检验是否为素数的那个*整数*。
例如，你可能会这样运行

$ ./isPrime-correct  3
3 is prime
$ ./isPrime-correct 4
4 is not prime

你的任务是为每个被改坏的实现找到一个测试用例，
说明它并不正确——也就是说，它的行为与 isPrime-correct 不同。
注意我们并不期望你用暴力方式完成这个任务。想一想哪些类型的常见错误
可能会出现。

对每个被改坏的程序，把能暴露该程序问题的输入写到一个名为
"input.X" 的文件中，其中 X 是 1、2、3 或 4（所以 input.1 里放的是
能说明 isPrime-broken1 有问题的那个命令行参数）。

注意 isPrime-correct 的行为被认为是正确的，
任何与它不一致的测试用例都被认为是错误的。
 
