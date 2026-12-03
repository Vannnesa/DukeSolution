# 32_kvs 中文说明

> 本文是 `README` 的中文翻译，原文保留在同目录下的 `README`。以原文为准。

在接下来的 4 道题中，你要完成一个稍大一些的程序，我们会把它切成 4 个可以分别独立测试的部分。

整体情况是这样的：你的程序会读取两类输入文件。第一类输入文件（你的程序会读取其中一个）的格式为：

key1=value1
key2=value2
....
keyN=valueN

也就是说，它可能是这样的：

Jean Luc Picard=Captain
Will Riker=Commander
Beverly Crusher=Commander
Data=Lt. Commander
Geordi LaForge=Lt. Commander
Worf=Lt. Commander
Deanna Troi=Commander

注意，键与值之间的分界是第一个等号（值中可以含有 =，但键中不能。所以 a=b=c 的键是 a，值是 b=c）。

第二类输入文件包含若干行（这些行通常与第一类输入文件中的键对应）。你的程序会读取一个或多个这类文件。例如，它可能包含：

Jean Luc Picard
Will Riker
Worf
Deanna Troi
Q

对于程序读取的每一个这类输入文件，它都会打印出对应键的值的计数（对于没有匹配到第一类输入文件中任何已知键的内容，则打印 <unknown>）。例如，给定上面两个输入文件，它会打印到对应的输出文件（输出文件的名字与输入文件相同，只是在名字后面加上 ".count"）。

Captain: 1
Commander: 2
Lt. Commander: 1
<unknown> : 1




在考虑我们的程序时，我们可能会想出下面这个概括性的高层算法：

 //read the key/value pairs from the file named by argv[1] (call the result kv)
 //count from 2 to argc (call the number you count i)
    //count the values that appear in the file named by argv[i], using kv as the key/value pair
    //   (call this result c)
    //compute the output file name from argv[i] (call this outName)
    //open the file named by outName (call that f)
    //print the counts from c into the FILE f
    //close f
    //free the memory for outName and c
 //free the memory for kv

这个高层算法提示我们，可以把任务拆成许多函数。我们会把它们分成 4 组，构成这次作业的 4 道题：

第一步（本题）：
  - 从文件中读取键/值对
  - 释放键/值对占用的内存

第二步（下一题）：
 - 计算输出文件的名字

第三步（再下一题）：
 - 把计数打印到文件中
 - 释放计数占用的内存

第四步（再往后的那道题）：
 - 计算某个输入文件中出现的各个值的计数

后面每道题都会有更多细节。

对于本题，你需要：

  - 从文件中读取键/值对
  - 释放键/值对占用的内存

开始做这道题时，你需要在 `kv.h` 文件中定义两个结构体。第一个（`struct _kvpair_t`）应当定义一个键/值对的结构。第二个应当定义键/值对数组的结构（提示：你会希望在这个结构里包含数组的长度）。

接下来，你需要在 `kv.c` 中编写这四个函数。

在 `readKVs` 中，你需要打开文件、读取文本行、把它们拆成键/值对、把得到的对加入数组（提示：每次用 `realloc` 把它扩大）、关闭文件，并返回包含你的数组的 `kvarray_t *`。

记住，你需要把复杂的步骤抽象成函数（你至少应当能看出 2 处可以自然地抽成独立函数的地方）。

接下来，你要编写 `freeKVs`，它应当释放 `readKVs` 分配的所有内存。也就是说，`freeKVs(readKVs(filename))` 不应泄漏任何内存。

第三，编写 `printKVs`，它应当接受一个 `kvarray_t *`，并对数组中的每个键/值对打印出

 "key = '%s' value = '%s'\n"
其中第一个 %s 是键的内容，第二个是值的内容（例如，key = 'Jean Luc Picard' value = 'Captain'）。

最后，编写 `lookupValue` 函数，它接受一个 `kvarray_t *` 和一个 `char *`（字符串）。传入的 `char *` 表示一个键。这个函数在 `kvarray_t` 中查找匹配的键，如果找到，就返回对应的值。如果没有找到匹配，这个函数返回 `NULL`。

完成这些函数后，先用 `kv_test.c` 中的 `main` 测试它们，然后再去做下一题。
