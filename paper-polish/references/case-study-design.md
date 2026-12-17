# 从研究问题到实验设计

以下是构造的写作示例。两种检索条件使用同一语料库与查询集合，区别在于文档怎样分配给检索器。

## 把比较对象提前

**原稿**

> We use two indexes, a routing module, and several retrieval settings. We describe the routing procedure and evaluate retrieval quality.

**修订稿**

> We ask whether splitting a fixed document collection across two indexes changes retrieval quality. We compare a single index with two routed indexes on the same queries and corpus.

修订稿先交代研究问题，再交代保持一致的输入。路由规则、排序参数和索引构建步骤放在实验设置。若检索预算也随条件改变，正文必须写出这项差异，避免将差异全部归因于分片。

## 让流程图保留可比较的条件

原图若只画两个索引和一个路由器，读者看不到基线，也无法判断谁能读到哪些文档。改为上下两行，共用查询、路由、索引、返回文档四列。

- 上行从查询直接连接全量索引。路由列留空或注明直接检索。
- 下行从同一查询连接路由器，再标明本次被选中的分片和可见文档。
- 两行都在返回文档旁标注实际取回数。用虚线标出权限范围，实线标出这一次实际发生的调用。

在论文列宽下检查箭头端点、分片标签与图注。删去重复图标前，确认读者仍能区分路由决策和文档检索。
