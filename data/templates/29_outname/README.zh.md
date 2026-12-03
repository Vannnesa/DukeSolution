# 29_outname 中文说明

> 本文是 `README` 的中文翻译，原文保留在同目录下的 `README`。以原文为准。

在之后的一个作业中，你要编写一个程序，它读取一些输入，做一些处理，并把输出写到另一个文件中。现在，你要编写一个在那个作业中会用到的函数：它接收输入文件名，并生成输出文件名。输出文件名应当与输入文件名相同，只是在末尾加上 ".counts"。所以，举例来说，如果输入文件名（inputName）是 "input.txt"，你的函数应当返回 "input.txt.counts"。

注意你的函数需要使用 malloc 来分配内存，以存放它将要作为答案返回的字符串。

你的函数应当具有以下签名：

 char * computeOutputFileName(const char * inputName)

并且你应当把它写在 outname.c 文件中。你可以用 outname_test.c 中的 main 函数来构建和测试。与往常一样，确保你的程序通过 valgrind（内存检查工具）检查时没有任何错误。



