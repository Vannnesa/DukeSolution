# c3prj2_eval 中文说明

> 本文是 `README` 的中文翻译，原文保留在同目录下的 `README`。以原文为准。

手牌评估
--------

本项目里，你在这门课中要完成的另一部分，是编写一部分
用来评估和比较手牌的代码。记住在 Course 2 中你已经
为这段代码写过测试用例。也就是说，你可能遇到的各种
边界情况都已经想过了，等代码写完时，你就有一套
现成的测试可以用。

这一步的最终目标是写一个函数：传入两手牌，判断
哪一手赢了（或者是否打平）。我们仍然用你在上一部分
用过的 deck_t 类型来表示一手牌（一手牌只是一个
小得多的牌堆——两者都只是牌的集合）。

判断谁赢有三个主要步骤：
  (1) 确定每手牌是什么牌型（顺子 straight、同花 flush 等）
      如果你看 cards.h，会看到 enum hand_ranking_t，
      你在 Course 2 中已经用过它。
  (2) 确定是哪 5 张牌组成这手牌（挑出
      构成同花的那 5 张牌，或者那两对和决胜牌）
  (3) 比较牌型，如果牌型相同，再比较
      手牌中的点数来打破平局。

到这一步，你可能会想：牌有那么多种可能的排列、牌型
又有那么多种，要写的代码肯定很多。
不过，有几个要点能让这件事变得可控：

(1) 你会先把牌按点数降序排序。这让找顺子（点数
    连续的牌）容易得多，而且"N of a kind"（N 张
    点数相同的牌）会聚在一起。
(2) 找"N of a kind"的代码，对 4 张、3 张、2 张来说
    基本一样（所以我们可以把它抽象成一个函数……）
(3) 葫芦（full house）和两对（two pair）就是三条
    （three of a kind）加一个对子（所以这部分代码
    已经有了……）再加另一个对子（所以我们只要写
    一个函数来找第二对）
(4) 我们会做两个简化假设：
       - 如果存在同花，它最多只出现在一种花色里。
         （也就是说，你不会遇到 As Ah Kh Qs 8s 7h 4s 3s 3h 2h
          这种有两个不同同花的情况）。
       - 如果存在 ace 高顺子，就不会同时存在
         ace 低顺子。
     （这两条在所有主流扑克玩法中都成立）

如果你打开 eval.c，会看到下面这些需要你编写的函数：

 - int card_ptr_comp(const void * vp1, const void * vp2) 
    你想按点数对手牌排序，所以需要一个
    传给 quicksort 的比较函数。
    Quicksort 按升序排序，但你想要
    降序，所以你会希望
    返回
       something < 0  if card1 > card2
       0              if card1 == card2
       something > 0  if card1 < card2
    如果两张牌点数相同，就按 enum suit_t 中
    相同的顺序比较它们的花色：
       club < diamond < heart < spade
    注意 vp1 和 vp2 是以 const void * 传入的，
    因为那是 qsort 要求的类型。
    在使用之前，它们各自应该被赋值给类型为
     const card_t * const * cp1
    的变量（这很像你阅读材料中对字符串数组排序的做法）。
    想进一步了解 C 库函数 qsort 的用法，
    我们建议复习课程阅读材料
    "Sorting Functions"（在 "Function Pointers"
    一课中），并查阅 "man qsort"
    了解比较函数的相关内容。

 - suit_t flush_suit(deck_t * hand);
   这个函数查看手牌，判断是否存在同花
   （至少 5 张同一花色的牌）。如果存在，它返回
   构成该同花的那几张牌的花色。如果不存在，
   它返回 NUM_SUITS。
   例如：
    给定 Ks Qs 0s 9h 8s 7s，它会返回 SPADES。  
    给定 Kd Qd 0s 9h 8c 7c，它会返回 NUM_SUITS。

 - unsigned get_largest_element(unsigned * arr, size_t n);
   这个函数返回一个 unsigned 整数数组中最大的
   元素。这应该是你从看过的视频里已经熟悉的。

   在 Course 4 中（在你学会动态分配内存之后），
   你会写 get_match_counts，它会构造一个数组，
   手牌中每张牌对应一个元素。这个数组会告诉你
   手牌中有多少张牌与对应的那张牌点数相同。
   然后你会用 get_largest_element 来判断
   哪一个是最大的"N of a kind"。


 - size_t get_match_index(unsigned * match_counts, size_t n,unsigned n_of_akind);
   这个函数返回数组（match_counts）中值为
   n_of_akind 的那个下标。数组有 n 个元素。数组 match_counts
   中可能有多个值等于 n_of_akind。你应该返回
   值为 n_of_akind 的最低下标 [这也保证
   它对应点数最大的那些牌，因为它们已经排好序]。
   （等你在上面确定了最好的 n_of_akind 之后，
    你会用它来定位手牌中的那一组牌）。
    注意，n_of_akind 保证在 match_counts 中。
    如果不在，你应该中止，因为这是出错的证据。


 - ssize_t  find_secondary_pair(deck_t * hand,
    			        unsigned * match_counts,
			        size_t match_idx) ;
   当你有一手三条或一对的牌时，
   你会想看看是否还有另一个
   对子，把这手牌变成葫芦，
   或者变成两对。这个函数接收
   手牌、之前的 match counts，以及
   找到原始匹配（三条
   或对子）的下标。它应该找出
   满足下面条件的牌的下标：
     - 它的 match count > 1 [也就是至少有一对]
     - 这张牌的点数不等于
       match_idx 处那张牌的点数（所以它不属于原来的
       三条/对子）
     - 它是满足前两个条件的最低下标
       （这会是那一对的开头，也是除原始匹配
        之外点数最大的那一对）。
   如果找不到这样的下标，这个函数应该
   返回 -1。

 - int is_straight_at(deck_t * hand, size_t index, suit_t fs)
   这个函数应该判断在给定的手牌中，是否存在
   从 index 开始的顺子（且只从 index 开始）。
   如果 fs 是 NUM_SUITS，那么它应该找
   任意顺子。如果 fs 是别的值，那么
   它应该找指定花色中的同花顺。
    这个函数应该返回：
    -1 如果在该下标处找到 ace 低顺子（且该下标就是 Ace 所在的位置）
     0  如果在该下标处没有找到顺子
     1  如果在该下标处找到了其他顺子

   写这个函数时，你可以假设
   手牌是按点数排好序的：
   牌的点数会以降序出现。
   (A K Q ... 4 3 2)。

   有两件事让这个函数变得
   麻烦（大概是本次作业中
   最麻烦的函数）：
     (1) Ace 低顺子。Ace 低顺子
         在手牌中会以 Ace 开头，
         然后可能是一些别的牌，
         然后是 5 4 3 2。例如，你
         可能遇到
	   As Ks Qc 5s 4c 3d 2c
     (2) 你可能有多张点数相同的
         牌，但仍然有顺子：
	   As Ac Ks Kc Qh Jh 0d
         它构成顺子，尽管 A K Q
         在我们排序后的顺序中
         并不相邻。
  提示：我为了让自己轻松一点，写了
  两个辅助函数：
  int is_n_length_straight_at(deck_t * hand, size_t index, suit_t fs, int n) ;
   和
  int is_ace_low_straight_at(deck_t * hand, size_t index, suit_t fs);

  这两个函数中的第二个，让我把 ace 低顺子的复杂性
  单独抽了出来。不过，这样做的时候我意识到，
  ace 低顺子的辅助函数和原来的函数之间会有
  很多重复代码（对于 ace 低顺子，你要找一个
  5，然后是一段长度为 4 的顺子：5, 4, 3, 2）。这个发现
  促使我把大部分代码抽到 is_n_length_straight_at 里，
  这样我就可以用 n=4 调用它，去找 ace 低顺子中
  的 5,4,3,2 部分。

 - hand_eval_t build_hand_from_match(deck_t * hand,
     				     unsigned n,
				     hand_ranking_t what,
				     size_t idx) ;
   现在你已经写了一堆函数，它们能
   判断一手牌是什么牌型。接下来该构造一个 hand_eval_t
   （见 eval.h）了，它包含牌型和用于该牌型的 5 张牌。
   这个辅助函数会处理
   "n of a kind" 的情形。
   它应该创建 hand_eval_t，并把它的
   ranking 设为传入的 "what" 值。
   然后它应该把手牌中从 "idx" 开始的 "n" 张牌
   拷贝到 hand_eval_t 的 "cards" 数组的
   前 "n" 个元素中。
   hand_eval_t 中的 cards 字段声明为：
         card_t * cards[5]
   这是一个指针数组，每个指针都指向一个 card_t。
   动手写代码之前，先画一张图，确保你知道
   该怎么称呼每一个 card_t "盒子"。

   然后你的函数应该用
   手牌中不属于该 "n of a kind" 的
   点数最高的牌，把 "cards" 数组
   剩下的位置填满。

   例如，给定这手牌：
     As Kc Kh Kd Qc 8s 5d
   这手牌有 3 张 K，As 和 Qc 会用来打破平局。
   注意这里 n = 3，what= THREE_OF_A_KIND，idx= 1。
   所以 hand_eval_t 中的 cards 数组应该是

     Kc Kh Kd As Qc

   注意 what 也可能是 FULL_HOUSE 或 TWO_PAIR，
   因为这个函数会被用来做这些评估
   第一部分的准备工作（之后其他代码
   会用另一个对子补齐手牌的其余部分）。


 - int compare_hands(deck_t * hand1, deck_t * hand2)

   这是整件事的目标：给定两手牌，
   判断哪一手赢（或者是否平局）。
   你写的所有东西会一起配合完成这个目标！

   我们为你提供
     hand_eval_t evaluate_hand(deck_t * hand) ;
   因为它涉及一些你到 Course 4 才会学的内容。
   它本身也没什么特别有意思的地方：
   它主要是对上面你写的函数做一堆调用，
   并且有很多 if 语句
   来处理扑克规则。

   evaluate_hand 的重要之处在于：
   (a) 假设传入的手牌中的牌是
   已排序的；(b) 它为传入的手牌返回一个 hand_eval_t。

   这意味着要实现 compare_hands，你应该

 (a) 用 qsort 对每手牌中的牌排序，
     使用你的 card_ptr_comp [前面写的]
 (b) 对每手牌调用 evaluate_hand，这样你就得到每手牌的
     一个 hand_eval_t。
 (c) 检查各个 hand_eval_t 中的牌型是相同
     还是不同。如果不同，你就可以直接用
     牌型来确定赢家。
 (d) 如果相同，那么你需要看
     每个 hand_eval_t 的 cards 数组中的点数
     来打破平局。我们构造 hand_eval_t
     的 cards 数组的方式意味着
     牌已经按从最重要（下标 0）
     到最不重要（下标 4）的顺序排好。你只要
     对数组中的点数做字典序比较。
     （这就像比较字符串，只不过你比较的是牌的
      点数——如果第 0 个元素不同，就用这个差异
      来确定答案。如果第 0 个元素相同，
      就看第 1 个元素，依此类推）。
注意 compare_hands 应该返回一个正数
如果 hand 1 更好，返回 0 如果两手牌打平，返回一个负数
如果 hand 2 更好。

你还会注意到 eval.c 底部有一些我们提供的函数。
这些你不需要做任何事——我们写它们
是为了把代码量控制在可管理的范围内。

--------------
这代码确实不少！你一直在边写边编译、测试，
对吧？我们非常希望如此 :)

不过，为了帮你把测试做得更充分，我们
已经为你提供了一些测试基础设施。

如果你执行

make 

你就会编译出你在 Course 2 中熟悉的 test-eval 程序。
这个程序的行为和在 Course 2 中完全一样。提醒一下，
它期望的输入每一行长这样：

hand1 ; hand2

其中一手牌的写法要像 print_hand 会输出的那样。
所以一个合法输入可能是

Kc Ac Jh 8s 9c 2s ; Ah Kh 0s 7c 7h 3c

对于输入中的每一行，测试程序
会告诉你：
 - 参与评估的、你写的那些函数的结果
   （有没有顺子、有没有同花等）。
 - evaluate_hand 为每手牌返回了什么 hand_eval_t
 - 根据 compare_hands 哪一手赢了（或者是否打平）

还好你有 Course 2 的那些测试用例
可以拿来用！

因为你有目标文件 test-eval.o 而没有源文件
test-eval.c，你可能需要用不同于以往的方式
使用调试器。对于这个测试程序，我们建议在 emacs 中运行 gdb，
然后先指定命令行参数（在这个例子里，就是
包含你测试用例的文件名）

set args tests.txt

接着你要在你写的代码里设一个断点（因为
你看不到 test-eval.c，也就是 main 所在的地方，没法单步跟踪）。
例如，如果你刚写了 is_straight_at 函数，而它的行为
不符合你的预期，你可以执行

break is_straight_at

这样只要程序调用那个函数，gdb 就会暂停执行。
然后你可以用 "run" 命令而不是 "start"，因为
你不需要在 main 开头暂停执行。另外也回想一下
"continue" 命令，你可以在调试那一课里复习。


像往常一样，完成之后使用 "grade" 命令。
当你通过时，恭喜你！Course 3 结束了，
可以进入 Course 4 了 :)

