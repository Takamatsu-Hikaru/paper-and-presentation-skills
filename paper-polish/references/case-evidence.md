# 从动机到结果

下面用虚构的检索结果演示修订。两种方法在同一组 100 条查询上测试，指标为前五位是否包含相关文档。一个查询命中多个相关文档也只计一次。

## 用一个例子贯穿定义和实验

取一条查询，标出相关文档在候选列表中的位置。它从第六位变到第四位时，命中指标从 0 变为 1。保留这条查询的编号，在定义、检索过程图和错误分析中沿用。读者可以据此追踪一次排序变化怎样进入最后的表格。

## 主表保留数值，正文解释比较

**原稿**

> Table 1 shows the results of the two methods. The baseline obtains 72% and the reranker obtains 78%. The results are shown in the table.

**修订稿**

> Reranking placed a relevant document in the top five for 78 of 100 queries, up from 72 with the baseline (Table 1).

净增六次命中与六条特定查询获益是不同的判断。若还要说明哪些查询获益或受损，需检查逐条配对记录。

![同一组虚构检索结果的两种表格排版](examples/table-comparison.png)

原表按方法重复写出指标、单位和样本数。修订表把共同条件移入表注，让两行共享数值列。图由 [compare_versions.py](../scripts/compare_versions.py) 在相同宽度下生成。

## 多子图的分工

主图展示相同查询集合上的总体变化。第二个面板按查询类别报告分母和命中率。第三个面板给出排序变化的具体例子。分类统计若使用另一个子集，在相应坐标轴或图注里标明范围。
