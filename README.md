<p align="center">
  <img src="src/wuxiang/signal-512.png" width="80" alt="SIGNAL 五相标识">
</p>

<h1 align="center">SIGNAL</h1>
<p align="center"><strong>从全球动态，到一件事的来龙去脉。</strong></p>
<p align="center">AI 科技简报 · 厂商与模型追踪 · 事件关系图 · 市场复盘</p>
<p align="center"><a href="https://xiaopeng1112.github.io/signal-reader/">在线阅读</a>　·　<a href="#本地运行">本地运行</a>　·　<a href="SYNC.md">后端与同步</a>　·　<a href="LICENSE">非商业使用声明</a></p>

[![SIGNAL 电脑首页，左侧为交互地图、事件详情和市场观察，右侧为情报流](screenshots/overview.png)](https://xiaopeng1112.github.io/signal-reader/)

## 产品预览

### 手机端

| 全球总览 | 全文阅读 | 外观与布局 |
| :---: | :---: | :---: |
| [![手机地图与情报流](screenshots/mobile.png)](screenshots/mobile.png) | [![阅读正文及来源](screenshots/reading.png)](screenshots/reading.png) | [![显示模式与主题色](screenshots/choices.png)](screenshots/choices.png) |

### 电脑端

| 专题时间线 | 事件关系图 |
| :---: | :---: |
| [![按版本追踪 DeepSeek](screenshots/timeline.png)](screenshots/timeline.png) | [![OpenAI 产品事件与资料关联](screenshots/network.png)](screenshots/network.png) |
| **市场复盘** | **模型评测** |
| [![回放 2025 年 1 月的市场事件](screenshots/market.png)](screenshots/market.png) | [![按报告查看模型评测](screenshots/bench.png)](screenshots/bench.png) |

以上均为演示版的实际页面截图。点选图片可放大查看，首页大图可直接打开在线版。

> **未经事先书面授权，不得将项目原创内容用于商业用途。** SIGNAL「五相」图标及其变体单独保留品牌使用权。请勿用于其他产品的图标、商标、营销或付费分发。详见[标识专项声明](src/wuxiang/NOTICE.md)。

## 用 SIGNAL 看什么

打开全球地图，选择城市或频道，在情报流里读一条报道。进入专题后，可以沿时间线回查第一次发布、后续更新和纠正记录，也可以转到关系图查看相关产品和来源。

| 想了解的问题 | 从哪里开始 |
| --- | --- |
| 上次打开后有什么进展？ | 补看动态、未读、关注专题 |
| 一个模型从预告到可用经历了什么？ | AI 专题、时间线、关系图、原始资料 |
| 哪些能力可以直接比较？ | 模型对比和同一评测口径下的成绩 |
| 事件发生时市场怎样变化？ | 金融市场，按时间查看黄金、标普 500、纳斯达克 100 和宏观事件 |
| 想找回读过的一期？ | 简报归档、全文搜索、收藏 |

电脑端支持多面板阅读，手机端提供单栏情报流与全文阅读。可切换明暗外观、五种强调色和时间范围。

## 两种运行方式

| 功能 | GitHub Pages 公开版 | 完整服务端 |
| --- | --- | --- |
| 地图、专题、关系图、搜索和复盘 | 支持 | 支持 |
| 内容 | 脱敏摘要、来源链接、开源版本和黄金收盘价 | 同一界面，可接入自己的数据 |
| 收藏、已读、关注 | 当前浏览器保存 | 登录后按用户保存在 D1，访客仅本机保存 |
| 数据更新 | 打开、回到前台、每 5 分钟检查，支持手动刷新 | 经授权的写入接口，可连接外部定时任务 |

GitHub Pages 托管静态前端。浏览器匿名读取 ChatGPT Sites 的 `/api/public-feed`，其中只提供重新撰写的公开摘要、来源链接及公开数据。打开日期旁的「公开摘要」可查看更新时间、手动刷新或切换演示。连接中断时优先使用最近缓存，没有缓存时显示标明「演示」的 6 期、13 条历史样例。

全文站的阅读权限与公开摘要独立配置。摘要只选取允许公开且来源可核对的内容，数量与全文站不同。仓库不含个人任务原文、生产数据库、读者标记或部署密钥。新增摘要不需要重新提交代码。

## 数据来源

- **AI 与开发**　厂商官方公告、技术文档、研究论文和开源发布记录，按条标注出处。开源项目包括 Codex、Dify、Ollama、vLLM 和 LangGraph。
- **市场**　上海黄金交易所 Au99.99、FRED 标普 500 与纳斯达克 100、美国财政部、美联储及原报道。按日期和口径区分收盘、结算与参考价格。历史回放不代表实时行情，事件和价格同步变化不能证明因果。
- **地图与通用图标**　Natural Earth、Lucide、Feather、Lobe Icons。第三方材料沿用各自的许可，图标许可见 [src/icons.js](src/icons.js)。

## 本地运行

在线数据源有跨域限制，本地默认显示历史演示。以下命令使用 Node.js 22.13+ 和 Python 3，无需安装 npm 依赖。运行以下命令后访问 [本地演示](http://127.0.0.1:8080/)。

```sh
node scripts/check-data.mjs
node public-build.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory docs
```

本仓库从 `gh-pages` 分支的根目录发布，内容与 `main` 分支下的 `docs/` 一致。变更前端时，重新构建并检查 `docs/`，只将该目录内的文件同步到发布分支，保留既有提交历史。静态构建会校验演示数据摘要，防止误把私人简报打包到公开页面。

## 服务端构建与测试

```sh
node build.mjs
node scripts/validate-artifact.mjs
node --experimental-sqlite scripts/test-backend.mjs
```

`worker.mjs` 处理请求，`daily.mjs` 解析简报，`feed.mjs` 校验并发布独立摘要，`drizzle/` 保存数据库迁移，`src/` 为前端和展示数据。测试使用内存数据库。部署需要受信任的登录网关、D1 绑定和服务端写入密钥。详见[运行与同步说明](SYNC.md)。

## 使用许可

本仓库公开供个人非商业学习。商业部署、销售、客户交付及品牌使用需提前取得书面授权。有关授权请联系 [XiaoPeng1112](https://github.com/XiaoPeng1112)。完整条款见 [LICENSE](LICENSE)。
