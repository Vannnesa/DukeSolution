# 10_gdb 中文说明

> 本文是 `README` 的中文翻译，原文保留在同目录下的 `README`。以原文为准。

本次作业中，你将练习 gdb（调试器）的基础用法。在学期剩下的时间里，你会想
大量使用 gdb，因为它是在调试过程中收集信息的一种极其有用的工具。现在，我们
只是从一些基本命令开始。请确认你已经完成了阅读，并观看了关于 gdb 的视频。

随附的文件中，你会找到 game.c 以及编译好的二进制文件 game，它们来自有史以来
最无聊的一个猜数字游戏。在第一轮中，程序会想一个秘密数字（每次都是同一个），
然后让你猜。你只有一次机会。注意，它是通过调用 getSecretNumber 来想出这个
数字的，而这个函数没有包含在源码中。

如果你猜对了，那么在第二轮中，它会想另一个数字。它通过反复调用 getOtherSN
（同样未在源码中给出）并传入不同的数字来做到这一点。它把这些结果组合起来，
再做些运算，把结果合并成 “total”。之后它让你猜，你同样只有一次机会。

在继续之前，先试着“玩”一次这个游戏，运行：

./game


例如，我运行了它并猜 4：

$ ./game 
I'm thinking of a number...
What number do you guess?
4
I'm sorry, that is not right.  You lose

一直玩这个游戏，直到真的猜中并获胜，会相当无聊，但幸运的是，这并不是重点。
重点是练习 gdb。

在 emacs 中，执行

ESC-x gdb

Emacs 会询问你如何运行 gdb（用默认值即可），然后给出 gdb 提示符。
用 “start” 命令开始执行，然后用 “next” 和 “print” 找出第 1 轮的秘密数字。
当程序要求你输入这个数字时，你应该能够根据收集到的信息猜出正确的那一个。

对于第 2 轮，你不会想单步走过 5000 多次循环迭代，所以在循环之后设置一个断点，
继续执行直到到达该断点，然后打印变量 “total”。现在你应该也能立刻赢下第 2 轮了！

找到这两个秘密数字之后，创建一个名为 input.txt 的文件，把它们放进该文件，
每行一个（第 1 轮的秘密数字在第一行，第 2 轮的在第二行）。

你应该能够运行

./game < input.txt

并自动“获胜”。也就是说，你应该看到这样的输出（而不需要再输入任何其他内容）：

$ ./game < input.txt 
I'm thinking of a number...
What number do you guess?
Correct! You win round1!
Ok, time for round 2. I have another secret number.
Your guess:
You win round 2 also!


完成后，把 input.txt 加到 git 中，然后 commit、push 并评分（grade）。
