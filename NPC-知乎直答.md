## NPC 自由问答（知乎直答）

通用场景和经典岛共用 `POST /api/npc-chat`。旧职业对话路由也转给同一处理器。工作任务、手账名片和职业报告不走这个接口。

服务端使用 `ZHIHU_ACCESS_SECRET` 定位默认知识库中唯一的 `zhihu-island-samples.md`。检索范围只传目标知识库 ID，结果还要同时匹配知识库 ID 和文档 ID。检索成功但没有候选片段时，服务端只从项目内 `corpus/zhihu-island-samples.md` 的当前职业章节补充候选原文。无论候选来自哪里，都由知乎直答 API 选摘录，网页只展示通过逐字校验的摘录及文件名。无依据不回答；缺少配置、文件身份不唯一、接口失败或限流不会改用本地生成答案。更新资料时请同时维护知乎知识库和项目内的 Markdown 副本，不要把凭证放入客户端。

本地逻辑回归：`node --test scripts/zhihu-career-chat.test.mjs`。


### 本地与 Render：主 Key 和备用 Key

在项目根目录的 `.env.local` 保留原来的主 Key，另起一行加入备用项（无需把 Key 写进代码）：

```dotenv
ZHIHU_ACCESS_SECRET=主账号的AccessSecret
ZHIHU_ACCESS_SECRET_BACKUP=备用账号的AccessSecret
```

改完重启本地服务。备用项可留空；只配置备用项也可以运行。主 Key 优先，配置缺失、凭证或知识库不可用、接口失败或超时时会尝试备用 Key。知乎明确限流、答案无依据或原文校验失败时不会重试。每次尝试都会在对应凭证的默认知识库独立验证目标文件，不复用其他账号的文档 ID 或检索结果。备用 Key 如果属于不同账号，该账号的默认知识库也要上传一份同名 `zhihu-island-samples.md`，且只能有一份同名文件。

在 Render Dashboard 打开 `graduate` → **Environment** → **Add variable**，保留原来的 `ZHIHU_ACCESS_SECRET`，新建 `ZHIHU_ACCESS_SECRET_BACKUP` 并填入备用值。已有服务必须手动添加，Blueprint 不会自动填入秘密。部署包含本次支持代码的新版之后才会读取备用 Key；如代码已部署，可选 **Save and deploy** 让变量生效。不要上传 `.env.local`，不要将秘密写入 `render.yaml` 或用 `NEXT_PUBLIC_` 前缀。

参考：[Render 环境变量文档](https://render.com/docs/configure-environment-variables)。
