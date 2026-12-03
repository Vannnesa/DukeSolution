# 09_testing2 中文说明

> 本文是 `README` 的中文翻译，原文保留在同目录下的 `README`。以原文为准。

本次作业中，你将继续练习黑盒测试（blackbox testing）技能。不过这一次，
你要测试一个稍微复杂一些的程序，其中有更多有错误的实现。

你可以在下面的位置找到这个程序的正确实现

/usr/local/l2p/match5/correct-match5

这个程序用来判定一个非常简单的“纸牌游戏”的胜负。这个“游戏”由 2 名玩家进行，
每人 5 张“牌”。这个游戏里的“牌”就是一个 ASCII 字符（所以 'x' 'a' '!' '7' '$' 等等
都是合法的牌）。每名玩家正好有 5 张牌，拥有最多相同牌的玩家获胜。也就是说，
5 张相同牌胜过 4 张相同牌，4 张相同牌胜过 3 张相同牌，3 张相同牌胜过一对，
一对胜过一张相同的牌都没有。如果两名玩家的相同牌数量一样（例如两人都是
3 张相同牌），这手牌就是平局。没有打破平局的规则（比如一名玩家是 3 张相同牌，
另一名是 3 张相同牌加一对，这一对不算数）。牌的值不重要（所以三个 'a' 和
三个 'b' 都算平局）。

如果你运行正确的实现，就能看到正确的行为：

举几个例子：

$ /usr/local/l2p/match5/correct-match5 aaaaa bbbbb
Both hands tie: each has five of a kind

$ /usr/local/l2p/match5/correct-match5 aaaaa bbbbc
Hand 1's five of a kind beats Hand 2's four of a kind

$ /usr/local/l2p/match5/correct-match5 aaabb bbbbc
Hand 1's three of a kind loses to Hand 2's four of a kind

如果你查看 /usr/local/l2p/match5，你会看到其中有 296 个有错误的实现。注意，
你并不需要准备 296 个测试用例——你可能有这样一个测试用例，它能说明其中好几个
实现是有错误的。

另外，为了让这些测试对你来说更好管理，我们提供了 run_all.sh，它会从你创建的
名为 tests.txt 的文件中读取测试用例，并拿这些用例去跑所有有错误的实现。具体
来说，tests.txt 的每一行都应该是对被测程序的一次调用所用的命令行参数。所以
如果你想用上面展示的三个例子来测试程序，你会在 tests.txt 中写下面这些内容

aaaaa bbbbb
aaaaa bbbbc
aaabb bbbbc

然后每个有错误的程序都会运行三次，并把它的行为与正确的实现进行比较。如果
tests.txt 中有任何一个测试用例发现了某个有错误的实现的问题，那么你的测试套件
对那个实现就算成功了。你需要开发你的测试套件，使它能够发现所有有错误的实现的
问题。


最后说明一点：这些有错误的实现，都是通过对正确的实现做小的改动得到的，而这些
改动可能代表编程中合理的失误（顺便说一下，这叫做“变异测试”（mutation testing））。
这些都不需要你去寻找某个隐蔽的“灵丹妙药”（magic bullet）输入——用一个合理而
全面的测试套件就能把它们全部找出来。

本次作业你要提交 tests.txt。
