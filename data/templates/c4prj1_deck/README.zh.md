# c4prj1_deck 中文说明

> 本文是 `README` 的中文翻译，原文保留在同目录下的 `README`。以原文为准。

扑克：就快完成了！
--------------------
现在该给你的扑克项目收尾了！

你有四件主要的事情要做：
 (1) 编写几个需要 malloc/realloc/free 的 deck/evaluation 函数
     （在 Course 3 中你还没准备好处理这些）。
 (2) 编写处理未知卡片的代码（我们称之为 "future cards"，
     因为它们在未来才会被知道）。
 (3) 读取输入。
 (4) 编写一个 main 函数，把这一切串起来，
     并完成蒙特卡洛模拟循环
     （反复为未来的卡片抽取不同的随机卡片）。

我们将把它分成 3 部分。在这次作业中，
你完成上面的 (1)。在下一次作业中，你完成 (2) 和 (3)，
它们会配合起来处理输入。在最后一次作业中，
你完成 (4)，从而结束这个项目！


完成 deck/evaluation
----------------------
把这些函数加入 deck.c：
 - void add_card_to(deck_t * deck, card_t c);
   把指定的卡片加入给定的 deck（这会涉及
   对该 deck 中的卡片数组做 realloc）。
 - card_t * add_empty_card(deck_t * deck);
   添加一张 value 和 suit 都为 0 的卡片，并返回
   它在 deck 中的指针。
   这样会加入一张无效卡片，用作未知卡片的占位符。
 - deck_t * make_deck_exclude(deck_t * excluded_cards);
   创建一副完整的 deck，但要排除所有出现在
   excluded_cards 中的卡片。例如，
   如果 excluded_cards 里有 Kh 和 Qs，你就应该创建
   一副 50 张的 deck---即除 Kh 和 Qs 之外的所有卡片。
   你需要用 malloc 来分配这个 deck。
   （下一个函数会用到它）。
   别忘了你在 Course 2 中写了 card_t card_from_num(unsigned c)，
   在 Course 3 中写了 int deck_contains(deck_t * d, card_t c)！
   它们在这里可能有用。
 - deck_t * build_remaining_deck(deck_t ** hands, size_t n_hands) ;
   这个函数接收一个 hands 数组（记住
   我们用 deck_t 来表示一手牌）。然后它构造出
   从一副完整的牌中去掉那些卡片之后剩下的那副 deck。
   例如，如果我们有两手牌：
      Kh Qs ?0 ?1 ?2 ?3 ?4
      As Ac ?0 ?1 ?2 ?3 ?4
   那么这个函数应该构造一副 48 张的 deck
   （除 As Ac Kh Qs 之外的所有卡片）。你可以直接把
   所有手牌中的所有卡片构造进一副 deck
   （记得你刚写了 add_card_to），
   然后把它传给 make_deck_exclude。
 - void free_deck(deck_t * deck) ;
   释放分配给一副 deck 的内存。
   例如，如果你这样做
     deck_t * d = make_excluded_deck(something);
     free_deck(d);
   它应该释放 make_excluded_deck 分配的所有内存。
   写完之后，在需要的地方加上对 free_deck 的调用，
   以避免内存泄漏。

接下来，回到 eval.c，实现：
 - unsigned * get_match_counts(deck_t * hand) ;
   你会在 Course 3 中写过的代码之后、
   我们为你提供的函数之前找到它的原型。把该原型替换成
   你的实现。

   给定一手牌（deck_t），这个函数分配一个 unsigned int 数组，
   其元素个数与这手牌中的卡片数相同。
   然后它用对应卡片的 "match counts" 填充这个数组。
   也就是说，对于原来这手牌中的每张卡片，
   match count 数组中的值就是同值的卡片在这手牌中
   出现了几次。例如，给定
     Ks Kh Qs Qh 0s 9d 9c 9h
   这个函数会返回
     2  2  2  2  1  3  3  3
   因为这手牌里有 2 张 K、2 张 Q、
   1 张 10 和 3 张 9。

我们建议你在提交之前，把测试代码写在单独的
C 文件里（例如 test-c4deck.c），并先运行你自己的测试用例。
当你对代码的正确性满意后，就应该给这次作业评分（grade）。

最后提醒一句：由于之前发布的文件已经以符号链接的方式
放进了其他目录，你可能需要 add 原始版本
（因为你的改动会反映在那里）。例如，
在这次作业中我们让你修改的 deck.c 是指向
../c3prj1_deck/deck.c 的符号链接。这意味着提交作业时，
你需要 add 并 commit 真实文件，而不是符号链接本身。
