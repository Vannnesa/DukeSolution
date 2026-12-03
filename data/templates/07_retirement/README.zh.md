# 07_retirement 中文说明

> 本文是 `README` 的中文翻译，原文保留在同目录下的 `README`。以原文为准。

 本题要求你编写一个“退休储蓄”计算器。我们会消除通货膨胀的影响，
 把所有金额都用“今天的美元”来表示，并使用以“高于通胀”来表述的
 “收益率”。

 1. 新建一个名为 retirement.c 的文件。在文件顶部包含常用的头文件
    （stdlib.h 和 stdio.h）。

 2. 我们要为储蓄（工作期间）和支出（退休期间）建模。这两者需要的
    基本信息其实是相同的，所以我们会用一个 struct 来表示它。
    声明一个 struct _retire_info，它有三个字段：
       (1) 一个 int，名为 “months”，表示该信息适用的月数，
       (2) 一个 double，名为 “contribution”，表示每月向账户
           缴入（若为负数则是支出）多少美元
       (3) 一个 double，名为 “rate_of_return”，表示收益率
           （我们假定它是“扣除通胀之后”的）。

    声明完这个 struct 之后，用 typedef 让 “retire_info” 成为
    这个 struct 的另一个名字。

 3. 编写函数

      void retirement (int startAge,   //in months
                       double initial, //initial savings in dollars
                       retire_info working, //info about working
                       retire_info retired) //info about being retired

   这个函数应该完成两项任务（两者很相似——看看有没有机会把其中一部分抽象成一个函数！）。

   首先，它应该计算你工作期间每个月的退休账户余额。为此，你需要计算
   账户因收益而增加的金额（balance * rate of return），并把它加到当前
   余额上。然后你需要把每月缴款加到余额上。
   例如，如果账户里有 $1,000，每月收益率为 0.5%，每月缴款 $100，那么
   你要计算 1000 * 0.005 = $5 的利息收入。然后把它加上每月缴款一起加到
   余额上，这样月末账户里就有 $1105。

   在每个月开始时（余额变化之前），你应该按下面的格式打印当前余额：

    "Age %3d month %2d you have $%.2lf\n"

   前两个格式转换是储蓄者的年龄（年数和月数）。
   第三个格式转换是账户余额
   这个计算会持续 “working” 这个 retire_info 结构中指定的月数。

   其次，你应该对退休后的每个月做非常相似的计算。不同之处在于，你要
   使用 “retired” 这个 retire_info 结构中的信息，而不是 “working” 结构
   中的信息。与工作期间一样，你应该打印和之前相同的信息。

   [提示：既然你要做的计算非常相似，想一想如何把那部分抽象成一个函数，
    并复用它，而不是重写一遍]

 4. 编写一个 main 函数，按下面的设定计算退休情况：

     Working:
     --------
      Months: 489
      Per Month Savings: $1000
      Rate of Return:  4.5% per year ( 0.045/12 per month) 
                       [above inflation]
    Retired:
    --------
      Months: 384
      Per Month Spending: -4000
      Rate of Return: 1% per year ( 0.01/12 per month) 
                      [above inflation]
    Starting conditions:
    -------------------
       Age: 327 months (27 years, 3 months)
       Savings: $21,345

 5. 编译你的代码（我们提供了 Makefile，即构建脚本），并测试它
    （我们提供了输出：retirement_ans.txt）。

 6. 提交 retirement.c
