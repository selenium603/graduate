## NPC 自由问答（知乎直答）

通用场景和经典岛共用 `POST /api/npc-chat`。旧职业对话路由也转给同一处理器。工作任务、手账名片和职业报告不走这个接口。

服务端使用 `ZHIHU_ACCESS_SECRET` 定位默认知识库中唯一的 `zhihu-island-samples.md`。检索范围只传目标知识库 ID，结果还要同时匹配知识库 ID 和文档 ID。检索成功但没有候选片段时，服务端只从项目内 `corpus/zhihu-island-samples.md` 的当前职业章节补充候选原文。无论候选来自哪里，都由知乎直答 API 选摘录，网页只展示通过逐字校验的摘录及文件名。无依据不回答；缺少配置、文件身份不唯一、接口失败或限流不会改用本地生成答案。更新资料时请同时维护知乎知识库和项目内的 Markdown 副本，不要把凭证放入客户端。

本地逻辑回归：`node --test scripts/zhihu-career-chat.test.mjs`。
