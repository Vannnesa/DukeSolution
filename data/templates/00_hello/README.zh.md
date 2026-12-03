# 00_hello 中文说明

> 本文是 `README` 的中文翻译，原文保留在同目录下的 `README`。以原文为准。

这次作业是一个演练，让你学会使用
emacs、git 和评分系统。你的目标是
创建一个名为 "hello.txt" 的文件，里面
只有一行，内容是

hello



(1) 用 emacs 打开/创建一个名为 hello.txt 的文件
     o 输入 C-x C-f（先按 Control x，再按 Control f）[这会打开
       一个新文件]
     o 输入 hello.txt  [然后回车]
     o 拆分屏幕（C-x 2），然后把其中一半切换成
       显示这个缓冲区（C-x b，应该会显示 default: README，如果是就按
       回车。如果不是，输入 README，再按回车）。然后用
       "C-x o" 移回 hello.txt 缓冲区。
(2) 写一行内容，就是 hello [然后回车---我们通常
    在文件末尾留一个换行]
(3) 保存文件：C-x C-s
(4) 把它 add/commit/push 到 git
       用 C-z 挂起 emacs，然后运行下面的命令
         git add hello.txt
	 git commit -m "Did assignment 0"
	 git push
	 fg
       最后这一条会把 emacs 调回前台
	   
(5) 给作业评分，拿到你的反馈（以及下一次作业）
  挂起 emacs（C-z）
     grade
     git pull
     fg

(6) 现在，在 emacs 里打开你的 grade.txt 文件（C-x C-f grade.txt），
    这样你就能读到反馈。别忘了你可以用 C-x b
    切回这个缓冲区，也可以用 C-x 2 拆分屏幕。
    做完之后，你可以用 C-x C-c 退出 Emacs。

(7) 出了什么问题吗？如果有，就修好它，然后再次
    add/push/commit/grade。如果一切顺利，你 git pull 的时候
    应该已经拿到了下一次作业。退出 emacs 后，
    cd 到那个目录：
      cd ../01_apple
    并在 emacs 里打开那里的 README。按照它的说明做！
