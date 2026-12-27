(()=>{
'use strict';
const seed=[{"brand":"DeepSeek","city":0,"tag":"推理与检索","title":"从 R1 推理模型到 V4.1 与图像检索","summary":"DeepSeek 先开放 R1 和蒸馏模型，随后扩展视觉理解与并行工具调用。独立搜索接口还支持用文字或图片找图。","why":"模型本身能理解的输入、托管平台提供的工具、独立搜索接口的计费条件需要分别核对。","watch":"用同一批检索任务测试搜索命中率、函数参数正确率和端到端耗时。","model":"V4.1 Flash","feature":"视觉与工具调用","test":"任务成功率","events":[["2025-01-20","首发","R1 与六款蒸馏模型发布","DeepSeek 公布 R1，同时提供六款从 R1 蒸馏的小模型。研究者和开发者可以分别评估完整模型与较小版本的部署成本。","发布公告","https://api-docs.deepseek.com/news/news250120/"],["2025-01-27","市场","美股科技板块承压","当日标普 500 与纳指 100 均下跌。路透同日报道了投资者对 DeepSeek 的关注及黄金市场的流动性压力。同期变动无法单独证明因果。","路透报道","https://wealthinsights.metrobank.com.ph/reuters/precious-gold-retreats-as-investors-liquidate-positions-in-equities-sell-off"],["2025-01-29","接入","微软增加 R1 托管渠道","微软宣布在 Azure AI Foundry 和 GitHub 提供 R1。开发者可以先通过托管渠道验证应用，之后再决定是否自建推理服务。","微软公告","https://azure.microsoft.com/en-us/blog/deepseek-r1-is-now-available-on-azure-ai-foundry-and-github/"],["2025-05-28","更新","R1-0528 增加工具调用","新版支持 JSON 输出和函数调用。官方也报告了前端能力改进和幻觉减少，但能否在特定业务中复现仍要看独立测试。","更新日志","https://api-docs.deepseek.com/news/news250528/"],["2025-12-01","发布","V3.2 与 Speciale 同日发布","V3.2 接替实验版，覆盖网页、应用和 API。侧重推理的 Speciale 当时仅通过临时 API 提供，未开放工具调用。","DeepSeek 公告","https://api-docs.deepseek.com/news/news251201/"],["2026-04-24","预览","V4 开放 Pro 与 Flash 权重","两款预览模型均支持百万 token 上下文。开发者可以下载权重，也可以通过 API 调用。","DeepSeek 公告","https://api-docs.deepseek.com/news/news260424/"],["2026-09-10","模型","V4.1 Flash 引入原生视觉理解","DeepSeek 发布新架构系列中规模最小的 Flash 版本，模型可直接理解图像内容。","DeepSeek 公告","https://api-docs.deepseek.com/news/news260910/"],["2026-11-13","接口","对话接口接入搜索、文件和链接","开发者可在 V4.1 Flash 的对话请求里启用网页搜索、文件输入与链接阅读，由服务端负责工具调用和上下文整理。","DeepSeek 公告","https://api-docs.deepseek.com/news/news261113/"],["2026-12-14","更新","Flash 1214 版支持并行调用工具","新版在网页、应用和 API 上线。模型可同时发出多项工具请求，减少逐项等待结果的时间，API 调用方式不变。","DeepSeek 公告","https://api-docs.deepseek.com/news/news261214/"],["2026-12-25","检索","搜索 API 支持文字找图与以图搜图","开发者可以指定图片中的局部区域，还可用文字补充检索条件。图片与文字搜索采用相同费率。","DeepSeek 更新日志","https://api-docs.deepseek.com/updates/"]],"aliases":[["R1 蒸馏版","衍生模型","R1 与六款蒸馏模型发布"],["Azure","接入平台","微软增加 R1 托管渠道"],["R1-0528","新版能力","R1-0528 增加工具调用"],["1·27 市场","同期观察","美股科技板块承压"]]},{"brand":"Anthropic","city":1,"tag":"编程智能体","title":"从 Claude Code 到 Claude 5.6 系列","summary":"Claude Code 从终端预览走进编辑器，逐步支持检查点和多智能体协作。Claude 模型家族也扩展了复杂工程与高频任务的选择。","why":"模型升级与编程工具的功能更新各有发布节奏。团队协作模式还涉及项目权限与变更审阅。","watch":"对同一批缺陷分别运行单个和多个智能体，记录测试通过率、合并率与人工复核用时。","model":"Claude Code","feature":"编程与协作","test":"修复通过率","events":[["2025-02-24","预览","面向命令行的编程工具亮相","Anthropic 在 Claude 3.7 Sonnet 发布时介绍 Claude Code。当时的研究预览仅向部分用户开放，主要在终端中使用。","预览公告","https://www.anthropic.com/news/claude-3-7-sonnet"],["2025-05-22","开放","编辑器与后台任务接入","Anthropic 宣布 Claude Code 正式开放，并介绍了 VS Code、JetBrains 的原生集成以及通过 GitHub Actions 运行后台任务的方式。","Claude 4","https://www.anthropic.com/news/claude-4"],["2025-09-29","开发","Claude Code 增加检查点","随 Sonnet 4.5 发布，Claude Code 支持将编程进度回退至先前的检查点。Anthropic 同日推出 Claude Agent SDK。","Anthropic 公告","https://www.anthropic.com/news/claude-sonnet-4-5"],["2025-11-24","发布","Opus 4.5 上线应用与 API","Anthropic 同步向三大云平台提供新模型。发布时 API 每百万输入和输出 token 分别计费 5 美元和 25 美元。","Anthropic 公告","https://www.anthropic.com/news/claude-opus-4-5"],["2026-02-05","协作","Opus 4.6 与多智能体协作","Claude Code 引入团队模式，可以让多个智能体分工。API 端的上下文压缩功能可归纳较早的对话内容。","Anthropic 公告","https://www.anthropic.com/news/claude-opus-4-6"],["2026-09-22","模型","Opus 率先进入 5.5 系列","Anthropic 发布 Claude 5.5 系列首款模型 Opus 5.5，并以网页加载优化和大型代码迁移展示编程表现。","Anthropic 公告","https://www.anthropic.com/claude-opus-5-5"],["2026-10-07","轻量","Haiku 5.5 面向高频任务","小型模型可用于摘要、分类和数据库查询，也能在编程任务中作为子智能体与 Opus 或 Sonnet 协作。","Anthropic 公告","https://www.anthropic.com/claude-haiku-5-5"],["2026-12-21","更新","Opus 与 Sonnet 升至 5.6","两款模型开始接入 Claude Duet。Sonnet 5.6 成为 Claude 免费版的默认模型，Opus 5.6 的定价与 5.5 版一致。","Anthropic 公告","https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6"]],"aliases":[["3.7 Sonnet","同期预览","面向命令行的编程工具亮相"],["VS Code","编辑器","编辑器与后台任务接入"],["Claude 4","同期发布","编辑器与后台任务接入"],["GitHub Actions","后台任务","编辑器与后台任务接入"]]},{"brand":"OpenAI","city":1,"tag":"通用模型","title":"从初代 GPT 到 GPT-6.3 Astra","summary":"这条时间线串起 GPT 系列、ChatGPT 和 o 系列推理模型。早期研究关注模型如何学习新任务，后续产品逐步加入多模态理解、工具调用和跨应用操作。","why":"模型首次公布、API 接入与各个套餐开放可能在不同日期。下方保留公告当时的开放范围。","watch":"用同一段录屏测试模型能否根据画面和声音定位操作错误，再核对它给出的步骤与时间点。","model":"GPT-6.3 Astra","feature":"原生音视频理解","test":"事件定位准确率","events":[["2018-06-11","研究","初代 GPT 验证生成式预训练","研究团队先用大量无标注文本训练 Transformer，再用少量带标签的数据微调。同一个预训练模型由此可以适配多种语言理解任务。","初代 GPT 研究","https://openai.com/index/language-unsupervised/"],["2019-02-14","研究","GPT-2 展示长段落续写","GPT-2 以预测下一个词为训练任务，能续写连贯段落，也能初步完成翻译和问答。考虑到滥用风险，团队在这次公告中暂缓公开完整模型。","GPT-2 公告","https://openai.com/index/better-language-models/"],["2020-05-28","研究","GPT-3 用少量示例学习新任务","研究团队评估了拥有 1,750 亿参数的 GPT-3。测试时只在提示中给出任务说明和示例，模型便能尝试翻译、问答等任务，无需针对每项测试更新参数。","GPT-3 论文","https://openai.com/index/language-models-are-few-shot-learners/"],["2020-06-11","接口","OpenAI API 开启早期测试","开发者可以申请试用统一的文本接口，用同一套调用方式探索问答、摘要和文本生成等应用。首批接口聚焦英文任务。","API 发布公告","https://openai.com/index/openai-api/"],["2022-11-30","预览","ChatGPT 以对话形式开放试用","首版 ChatGPT 从 GPT-3.5 系列模型微调而来。用户可以围绕同一问题连续追问、要求修正回答，或补充条件后让模型重新作答。","ChatGPT 首发","https://openai.com/index/chatgpt/"],["2023-03-14","发布","GPT-4 展示图文联合理解","OpenAI 展示了让模型同时读取文字和图片、再用文字回答问题的能力。发布时文本能力先开放，图像输入仍处于研究预览阶段。","GPT-4 研究","https://openai.com/index/gpt-4-research/"],["2023-11-06","预览","GPT-4 Turbo 上下文扩至 128K","DevDay 公布 GPT-4 Turbo 预览版，支持 128K 上下文。开发者还可以要求模型在一条消息中发起多个函数调用。","DevDay 公告","https://openai.com/index/new-models-and-developer-products-announced-at-devday/"],["2024-05-13","发布","GPT-4o 整合文本、视觉与音频","GPT-4o 在同一个模型内处理文字、图像和声音，展示低延迟语音交互。模型发布与各项语音、视频功能对用户开放的时间有所区别。","GPT-4o 公告","https://openai.com/index/hello-gpt-4o/"],["2024-07-18","发布","GPT-4o mini 面向低成本图文任务","GPT-4o mini 首发时在 API 支持文本和视觉，提供 128K 上下文和每次请求最多 16K 输出，适合需要频繁调用模型的应用。","GPT-4o mini","https://openai.com/index/gpt-4o-mini-advancing-cost-efficient-intelligence/"],["2024-09-12","预览","o1-preview 推出专门的推理模型","OpenAI 在 ChatGPT 和 API 推出 o1 系列预览。模型在回答前花更多时间尝试不同策略、检查错误，重点评估科学、编程和数学问题。","o1 预览公告","https://openai.com/index/introducing-openai-o1-preview/"],["2025-01-31","首发","o3-mini 面向技术任务发布","OpenAI 介绍了侧重科学、数学和编程的小型推理模型 o3-mini，提供不同的推理强度选择。","o3-mini","https://openai.com/index/openai-o3-mini/"],["2025-02-27","预览","GPT-4.5 探索扩大预训练的效果","GPT-4.5 以研究预览形式推出。团队通过扩大无监督学习规模，研究模型识别模式、关联知识和自然对话的能力。","GPT-4.5 公告","https://openai.com/index/introducing-gpt-4-5/"],["2025-04-14","接口","GPT-4.1 系列支持百万级上下文","GPT-4.1、mini 和 nano 三款模型首先在 API 上线，支持最长 100 万 token 的上下文。公告重点介绍代码编辑、遵循指令和长文档理解。","GPT-4.1 接口","https://openai.com/index/gpt-4-1/"],["2025-04-16","更新","推理时可组合使用多种工具","o3 与 o4-mini 发布时能在 ChatGPT 中组合使用搜索、Python 和图像分析。这一记录描述的是发布当时的能力。","模型公告","https://openai.com/index/introducing-o3-and-o4-mini/"],["2025-04-16","演示","在推理过程中放大图像局部","演示展示了模型如何对输入图像进行放大、旋转等操作，以处理难以直接辨认的局部细节。","技术演示","https://openai.com/index/thinking-with-images/"],["2025-08-07","发布","GPT-5 统一快速回答和深入推理","ChatGPT 中的 GPT-5 根据问题难度、工具需求和用户意图，在快速回答与深度推理之间自动选择。用户也可以明确要求模型深入思考。","GPT-5 公告","https://openai.com/index/introducing-gpt-5/"],["2025-11-12","升级","GPT-5.1 调整对话方式和推理时长","Instant 侧重自然对话与指令遵循，Thinking 在简单问题上更快回应、在复杂任务上投入更多时间。ChatGPT 同时增加对话风格设置。","GPT-5.1 公告","https://openai.com/index/gpt-5-1/"],["2025-12-11","发布","GPT-5.2 面向多步骤专业工作","GPT-5.2 增强长材料理解、编程、电子表格和演示文稿制作。ChatGPT 从付费方案开始推出 Instant、Thinking 和 Pro，开发者也可以通过 API 接入。","GPT-5.2 公告","https://openai.com/index/introducing-gpt-5-2/"],["2026-02-05","编程","GPT-5.3-Codex 扩展编程任务范围","新版本把前一代 Codex 的代码能力与 GPT-5.2 的推理能力结合。OpenAI 的演示和评估涵盖前端开发、调试和操作桌面软件。","Codex 发布公告","https://openai.com/index/introducing-gpt-5-3-codex/"],["2026-03-03","对话","GPT-5.3 Instant 调整联网回答","这一版面向 ChatGPT 日常对话，重点改进网页搜索结果与问题背景的结合，并减少不必要的铺垫和打断。","GPT-5.3 Instant","https://openai.com/index/gpt-5-3-instant/"],["2026-03-05","发布","GPT-5.4 原生支持操作电脑","GPT-5.4 在 Codex 和 API 中加入原生电脑操作能力，让智能体能跨应用执行并检查任务。ChatGPT 同步推出 GPT-5.4 Thinking。","GPT-5.4 公告","https://openai.com/index/introducing-gpt-5-4/"],["2026-03-17","发布","GPT-5.4 mini 与 nano 面向批量任务","两款小模型用于需要快速响应、频繁调用的工作。OpenAI 推荐用 nano 处理分类、信息抽取和排序等任务，发布时 nano 仅通过 API 提供。","小模型公告","https://openai.com/index/introducing-gpt-5-4-mini-and-nano/"],["2026-04-23","发布","GPT-5.5 强化跨工具任务执行","OpenAI 展示模型如何拆解多步骤请求，调用工具、检查结果并继续修正。ChatGPT 和 Codex 从 4 月 23 日起陆续推出，API 在次日开放。","GPT-5.5 公告","https://openai.com/index/introducing-gpt-5-5/"],["2026-07-09","发布","GPT-5.6 推出 Sol、Terra 与 Luna","GPT-5.6 从有限预览转为正式开放。Sol 面向高难度项目，Terra 平衡日常使用与成本，Luna 侧重经济性。新增的 ultra 设置可让多个智能体并行工作。","GPT-5.6 公告","https://openai.com/index/gpt-5-6/"],["2026-09-03","首发","GPT-6 Astra 首批向部分机构开放","GPT-6 Astra 把浏览器和电脑操作、编程与研究结合起来，可以按模板制作文档、表格和演示文稿。首日仅向部分机构开放，其他用户分批接入。","GPT-6 Astra 公告","https://openai.com/index/gpt-6-astra/"],["2026-09-22","扩展","GPT-6 新增 Sol 和 Luna","OpenAI 在 ChatGPT Work 和 Codex 推出 Sol 与 Luna，扩大日常工作可选的模型范围。两者的 API 定价较 GPT-5.6 同名版本的促销价格降低 50%。","Sol 与 Luna 公告","https://openai.com/index/introducing-gpt-6-sol-and-luna/"],["2026-09-29","升级","GPT-6.1 Sol 改进编程和电脑操作","Sol 的新版本针对调试代码、理解文档和跨软件工作进行优化。按发布时 API 标准费率计算，其输入与输出单价均为 GPT-6 Astra 的五分之一。","GPT-6.1 Sol 公告","https://openai.com/index/introducing-gpt-6-1-sol/"],["2026-10-26","扩展","GPT-6.1 Terra 增强视觉推理","Terra 重点处理需要识别画面细节并操作软件的任务，同时调整了写作表现。发布渠道包括 ChatGPT Work、Codex 及 OpenAI API。","Terra 发布公告","https://openai.com/index/introducing-gpt-6-1-terra/"],["2026-11-17","发布","GPT-6.2 同步更新 Astra 和 Sol","Astra 强化复杂项目中的文档排版、代码编写和网页交互设计，Sol 侧重日常多步骤工作。OpenAI 报告两者在复杂任务中减少了输出 token 用量。","GPT-6.2 公告","https://openai.com/index/introducing-gpt-6-2-astra-sol/"],["2026-12-11","发布","GPT-6.3 Astra 原生理解音频与视频","模型能直接分析录音中的语气和背景声，也能对照视频里的动作与声音。ChatGPT 和 Codex 分批开放这些能力，API 同步上线。Codex 还提供适合长任务的持久模式。","GPT-6.3 Astra 公告","https://openai.com/index/introducing-gpt-6-3-astra/"]],"aliases":[["o3-mini","前期版本","o3-mini 面向技术任务发布"],["o4-mini","共同发布","推理时可组合使用多种工具"],["Python","组合工具","推理时可组合使用多种工具"],["图像裁切","视觉推理","在推理过程中放大图像局部"]]},{"brand":"Sakana AI","city":2,"tag":"科研与模型","title":"Sakana AI 的科研智能体与基础模型","summary":"从 AI Scientist 的论文评审实验到 Agentic Scientist，团队不断调整研究者和智能体的分工。后续项目还涉及语言模型与世界模型。","why":"阅读时区分工作坊评审、期刊论文、实验项目和研发计划。项目获支持并不说明目标模型已完成。","watch":"查阅公开代码能否复现核心结果，并记录人工干预环节和实验失败案例。","model":"Agentic Scientist","feature":"实验与分析","test":"实验复现率","events":[["2024-08-13","首发","AI Scientist 研究流程公开","研究团队展示了从生成想法、编写实验代码到准备论文的工作流程，并讨论了自动化研究的限制。","初版研究","https://sakana.ai/ai-scientist/"],["2025-03-12","评审","工作坊评审实验公布","团队报告有一篇稿件通过工作坊同行评审。稿件已按计划撤回，不能据此宣称论文被 ICLR 主会接收。","评审说明","https://sakana.ai/ai-scientist-first-publication/"],["2025-04-07","公开","团队提供第二版的代码和报告","团队在原文更新了技术报告和代码仓库。公开材料让同行可以检查搜索过程、实验设计和结论之间的关系。","项目更新","https://sakana.ai/ai-scientist-first-publication/"],["2025-09-25","研究","ShinkaEvolve 用模型搜索算法","系统保存已评估的程序，再生成和测试新的候选程序。团队以圆形填充问题展示算法优化过程。","Sakana AI 研究","https://sakana.ai/shinka-evolve/"],["2026-03-26","论文","AI Scientist 研究发表于《自然》","Sakana AI 宣布，研究团队介绍系统架构、扩展实验及局限的论文已公开发表。作者包括 Sakana AI 和多家高校、研究机构的研究人员。","Sakana AI 公告","https://sakana.ai/ai-scientist-nature/"],["2026-10-15","升级","Agentic Scientist 引入编程智能体","新系统组织编程智能体开展实验和分析。团队在案例中说明，研究人员负责设定问题，并在投稿前复核代码、结果和引用。","Sakana AI 研究","https://sakana.ai/agentic-scientist/"],["2026-11-25","模型","发布 Namazu Small 语言模型","这款 300 亿参数模型以英伟达 Nemotron 3 Nano 为基础，由 Sakana AI 继续预训练并完成后训练，面向日常对话、搜索和长文阅读。","Sakana AI 公告","https://sakana.ai/namazu-small/"],["2026-12-25","立项","Sawara 研发计划获日本项目支持","Sakana AI 入选日本经济产业省与 NEDO 的研发项目。团队计划从预训练开始开发智能体语言模型和学习物理行为的世界模型。","Sakana AI 公告","https://sakana.ai/nedo-sawara/"]],"aliases":[["初版系统","技术起点","AI Scientist 研究流程公开"],["工作坊","同行评审","工作坊评审实验公布"],["实验协议","稿件撤回","工作坊评审实验公布"],["第二版代码","公开材料","团队提供第二版的代码和报告"]]},{"brand":"Mistral AI","city":3,"tag":"开放模型","title":"Mistral 的多模态模型、检索与科研","summary":"Small 系列扩展了图像理解和推理，Clipstral 将文本、图片和视频用于检索，Mistral 5 则推出 Nano 与 Flash 两款预览模型。","why":"开放推理接口、提供模型权重及允许商业使用是不同条件，部署前应逐个版本确认。","watch":"对同一组图文档案运行跨模态检索，记录相关文档排名、查询延迟与显存峰值。","model":"Clipstral","feature":"跨模态检索","test":"检索命中率","events":[["2025-01-30","首发","Small 3 发布开放权重","Mistral 发布预训练和指令微调版本，并将本地部署效率作为 Small 3 的设计重点。","Small 3","https://mistral.ai/news/mistral-small-3"],["2025-03-17","升级","新版本支持多模态与 128K 输入","Small 3.1 扩展了上下文和视觉理解能力。应用开发者可以在同一流程中处理较长的文本和图像。","Small 3.1","https://mistral.ai/news/mistral-small-3-1"],["2025-12-02","发布","Mistral 3 覆盖四种模型规模","Mistral 3 系列包括 30 亿、80 亿、140 亿参数的三款稠密模型，以及采用稀疏混合专家架构的 Large 3。","Mistral 公告","https://mistral.ai/news/mistral-3/"],["2026-03-16","升级","Small 4 整合推理、视觉与编程","同一模型可以处理多模态输入、代码和推理任务。调用方可按任务需要调节推理强度。","Mistral 公告","https://mistral.ai/news/mistral-small-4/"],["2026-10-06","预览","Large 4 开放 API 预览","开发者可在 Mistral Studio 试用预览 API。团队在公告中将模型权重的公开下载安排在后续阶段。","Mistral 公告","https://mistral.ai/news/mistral-large-4/"],["2026-11-30","检索","Clipstral 支持图文与视频检索","Mistral 开放 12 亿参数的多模态嵌入模型权重。模型把图片、视频和多语言文本映射到同一向量空间。","Mistral 公告","https://mistral.ai/news/mistral-multimodal-embed/"],["2026-12-17","预览","Mistral 5 Nano 与 Flash 亮相","Mistral 与英伟达合作推出两款预览模型。开发者可从 Hugging Face 下载权重，也可通过 Mistral 平台或 OpenRouter 调用。","Mistral 公告","https://mistral.ai/news/mistral-5/"],["2026-12-22","科研","成立 Mistral Discovery 研究团队","新团队汇集领域科学家、AI 研究人员和工程师，探索将模型用于物理模拟和交互式科研工具。","Mistral 公告","https://mistral.ai/news/mistral-discovery/"]],"aliases":[["Small 3","前期版本","Small 3 发布开放权重"],["128K","上下文","新版本支持多模态与 128K 输入"],["图像理解","新增能力","新版本支持多模态与 128K 输入"],["Apache 2.0","许可","新版本支持多模态与 128K 输入"]]},{"brand":"Cohere","city":4,"tag":"企业检索","title":"Cohere 如何把文档转成可查证的回答","summary":"Command 系列处理生成与推理，Embed、Rerank 和 Parse 覆盖文档解析、检索和排序。语音转写还可以为录音保留逐词时间。","why":"检索范围、候选排序和最终答案的引用准确性要分开评估。某一环节命中原文不代表回答引用了正确段落。","watch":"选取一组含中文扫描件的资料，逐项检查表格还原、段落召回和答案引用位置。","model":"Rerank 5","feature":"文档与段落排序","test":"段落命中率","events":[["2024-08-30","更新","Command R 系列更新","Command R 与 R+ 的更新覆盖多语言检索增强生成和工具使用等企业场景。","R 系列","https://docs.cohere.com/changelog/command-gets-refreshed"],["2025-03-13","发布","Command A 发布","官方给出 256K 上下文和 1110 亿参数。部署时还需要把并发、输入长度和硬件条件纳入实测。","模型日志","https://docs.cohere.com/v2/changelog/command-a"],["2025-08-21","推理","Command A 推出推理模型","Cohere 发布面向企业任务的 Command A Reasoning，并将其作为 North 平台的核心生成模型，用于跨多个数据源的研究工作。","Cohere 公告","https://cohere.com/blog/command-a-reasoning"],["2026-05-20","模型","Command A+ 整合视觉与推理","Command A+ 支持图像输入、推理、翻译和智能体任务。Cohere 同步提供标准 API 和企业私有部署选项。","Cohere 更新日志","https://docs.cohere.com/v2/changelog/command-a-plus-05-2026"],["2026-09-30","检索","Embed 5 推出两档嵌入模型","Pro 版面向离线索引等重视检索质量的任务，Fast 版侧重交互式搜索与高频查询。","Cohere 更新日志","https://docs.cohere.com/v2/changelog/embed-v5"],["2026-10-21","排序","Rerank 5 可定位文档中的相关片段","Pro 和 Fast 两版均可选用 Context Focus。请求在返回文档排序的同时，还能标出文档内相关段落的位置和分数。","Cohere 更新日志","https://docs.cohere.com/v2/changelog/rerank-v5"],["2026-12-07","语音","Transcribe 2 开放两款语音模型权重","标准版和 Nano 版均可在转写文本中提供逐词起止时间，无需额外运行对齐工具。","Cohere 更新日志","https://docs.cohere.com/v2/changelog/transcribe-2"],["2026-12-16","文档","Parse 5.1 将语言覆盖扩至 80 种","文档解析模型新增中文等语言，可将表格、扫描件和手机拍摄的页面转换成 Markdown，供搜索和检索应用使用。","Cohere 更新日志","https://docs.cohere.com/v2/changelog/parse-v5-1"]],"aliases":[["Command R+","前期版本","Command R 系列更新"],["256K","上下文","Command A 发布"],["多语种","检索问答","Command A 发布"],["工具调用","应用能力","Command A 发布"]]},{"brand":"Gemini","city":1,"tag":"多模态与推理","title":"Gemini 从 2.5 Pro 到 4 系列与 Helium","summary":"Gemini 的产品线从推理模型逐步扩展到软件工程、复杂工作流和高频并行任务。不同型号的应用入口与 API 开放范围各不相同。","why":"分清应用套餐与开发者用量限制，尤其注意实验版、付费层和受限版本的适用范围。","watch":"固定材料和任务量，比较串行与并行处理的完成率、等待时间和单次成功成本。","model":"Gemini Helium","feature":"高频并行任务","test":"每次成功成本","events":[["2025-03-25","实验","Gemini 2.5 Pro 首次亮相","Google 在 AI Studio 推出 2.5 Pro 实验版，模型先推理再作答。Gemini Advanced 用户也可在电脑和手机上选择它。","Google 官方博客","https://blog.google/innovation-and-ai/models-and-research/google-deepmind/gemini-model-thinking-updates-march-2025/"],["2025-11-18","预览","Gemini 3 Pro 开放预览","开发者可在 AI Studio、Vertex AI 和新推出的 Antigravity 中使用 3 Pro。增强推理模式 Deep Think 当时仍在安全评估中。","Google 官方博客","https://blog.google/products-and-platforms/products/gemini/gemini-3/"],["2026-02-19","预览","Gemini 3.1 Pro 进入预览","新版通过 Gemini API 和 Vertex AI 提供预览。NotebookLM 上的 3.1 Pro 首批仅面向 Google AI Pro 和 Ultra 用户。","Google 官方博客","https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-1-pro/"],["2026-05-19","发布","Gemini 3.5 系列从 Flash 起步","3.5 Flash 面向编程和智能体的多步任务，在 Gemini API 正式上线。Gemini 应用和搜索的 AI 模式也向用户开放。","Google 官方博客","https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-5/"],["2026-11-10","开放","Gemini 4 Carbon 开放付费调用","开发者可通过 Gemini API 付费层调用 Carbon，处理大型软件工程和长流程研究任务。Gemini 应用内的首批开放范围为 Google AI Ultra 用户。","Google 官方博客","https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-carbon-now-available/"],["2026-11-18","发布","Gemini 4 Neon 面向复杂工作流","Neon 将软件工程、知识工作和科学研究中的任务完成速度作为重点。Google 同步向 API 开发者和 Gemini 应用的 Pro、Ultra 用户推送。","Google 官方博客","https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/"],["2026-12-18","发布","Gemini Helium 面向高频并行任务","Helium 支持 100 万 token 上下文，面向大批量请求和并行子智能体。发布时每百万输入、输出 token 分别为 1.50 和 7.50 美元。","Google 官方博客","https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/"],["2026-12-23","限定开放","Helium 安全专版向获批账户开放","Google 在 Helium 发布文中补充了安全专版的开放范围。仅通过 Fairwind 计划审批的账户可使用这一版本。","Google 官方博客","https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/"]],"aliases":[]},{"brand":"Kimi","city":5,"tag":"智能体集群","title":"Kimi 从 K2 开放模型到 K3.2 Flash","summary":"K2 系列逐步引入推理与多智能体协作，K3 系列加入长上下文与视觉能力。Kimi 展示了将复杂任务分解给多个 Flash 子智能体的案例。","why":"官方产品、第三方调用平台和权重下载可能先后开放。厂商案例的耗时取决于任务拆分与并行条件。","watch":"把同一项目拆分为可复核的小任务，对比交付质量、实际等待时间和总调用费用。","model":"Kimi K3.2 Flash","feature":"多模态与任务协作","test":"并行任务耗时","events":[["2025-07-11","开放权重","Kimi K2 开放基础版与指令版","K2 采用混合专家架构，总参数 1 万亿，每次激活约 320 亿。基础版供开发者微调，指令版用于对话和智能体任务。","Kimi 研究博客","https://www.kimi.com/en/blog/kimi-k2"],["2025-11-06","发布","K2 Thinking 在推理中调用工具","月之暗面称，模型可连续执行 200 至 300 次工具调用。网页版聊天模式上线时限制了工具种类和调用轮次。","Kimi 研究博客","https://www.kimi.com/en/blog/kimi-k2-thinking"],["2026-01-27","发布","K2.5 引入视觉理解与智能体集群","K2.5 通过图文混合预训练获得原生多模态能力。集群模式可自动拆分任务，调度最多 100 个子智能体，首发时仍为测试版。","Kimi 研究博客","https://www.kimi.com/en/blog/kimi-k2-5"],["2026-04-20","升级","K2.6 将集群扩至 300 个子智能体","月之暗面将集群规模上限从 100 个子智能体提高到 300 个，并展示了跨多个小时的编程任务。网页版、应用、API 和 Kimi Code 同步提供。","Kimi 研究博客","https://www.kimi.com/en/blog/kimi-k2-6"],["2026-07-16","发布","Kimi K3 支持百万 token 上下文","K3 具备原生视觉能力，总参数 2.8 万亿。首发时默认使用最高推理强度，用户可通过 Kimi Work、Kimi Code 和 API 使用。","Kimi 研究博客","https://www.kimi.com/en/blog/kimi-k3"],["2026-10-24","发布","K3.1 Pro 同步推出高速版","Pro 保留 100 万 token 上下文，重点改进编程、三维创作和金融研究。厂商称 Highspeed 版速度为标准版的 2 至 3 倍。","Kimi 研究博客","https://www.kimi.com/en/blog/kimi-k3-1-pro"],["2026-12-22","发布","K3.2 Flash 主打低成本与低延迟","Kimi 首款 Flash 模型支持图像、视频和 100 万 token 上下文。发布公告将官方 API 与模型权重列为后续开放项目。","Kimi 研究博客","https://www.kimi.com/en/blog/kimi-k3-2-flash"],["2026-12-25","应用","K3.1 Pro 与 Flash 分工完成三维项目","在 Kimi 周报的 Blender 案例中，K3.1 Pro 拆解任务，10 个 K3.2 Flash 子智能体并行制作 72 个场景。该案例耗时从 3.5 小时缩短到 1.8 小时。","Kimi 产品周报","https://www.kimi.com/en/product-updates/weekly-update-2026-12-22"]],"aliases":[]}];
const topics=window.topicData=[], index=new Map(), ids=new WeakMap();
const clean=s=>String(s??'').trim().toLowerCase().replace(/[\s＿_‐‑–—-]+/g,'');
const escapes={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>escapes[m]);
const safeUrl=url=>{try{const u=new URL(url);return /^https?:$/.test(u.protocol)?u.href:''}catch{return ''}};
const supported=r=>r&&['ai','evening','tech'].includes(r.channel);
function keyFor(r){
  const b=clean(r.brand||r.category||'其他动态');
  const alias=[/deepseek|深度求索/,/anthropic|claude/,/openai|chatgpt|^gpt\d/,/sakana/,/mistral/,/cohere/,/gemini/,/kimi|月之暗面|moonshot/];
  const i=alias.findIndex(re=>re.test(b));
  return i<0?b:clean(seed[i].brand);
}
window.topicFor=r=>supported(r)?index.get(keyFor(r)):(r&&!r.channel?index.get(keyFor(r)):undefined);
function entry(row,extra={}){
 const [date,kind,title,body,source,url]=row;
 return Object.assign([...row],{date,kind,title,body,source,url,links:url?[[source,url]]:[],published:date},extra);
}
function add(obj){
 const id=topics.length,t={...obj,id,i:id,nodes:[],steps:[]};
 topics.push(t);index.set(clean(t.brand),t);return t;
}
function briefTest(t,e){
 const cases=[
  [/视频|音频|音效|音乐|图像|多模态|语音/,'生成与理解','输出与要求的符合度','用相同输入重复测试，检查输出质量、时长限制和失败时的成本。'],
  [/监管|政策|草案|指引|政府/,'政策与治理','生效范围与日期','对照正式文件检查适用对象、实施日期及后续修订。'],
  [/接口|API|工程|开发|SDK|硬件/,'开发与部署','兼容性与响应耗时','在相同的软硬件环境运行固定用例，核对版本支持、性能和升级成本。'],
  [/模型|权重/,'模型与开放范围','任务表现与使用限制','检查模型卡、许可条款及独立评测，再用自己的固定样本复测。']
 ];
 const pick=cases.find(([re])=>re.test([e.category,e.title].join(' ')));
 t.tag=e.category||'简报追踪';t.model=t.brand;t.title=t.brand+' · '+t.tag;t.summary=e.summary&&e.summary!==e.title?e.summary:'按简报刊发时间整理相关报道，正文与来源保留当期信息。';
 t.feature=e.category||pick?.[1]||'简报记录';t.test=pick?.[2]||'适用范围与来源';
 t.why='简报以当期记录时间为准，实际发布、开始测试和全面开放可能在不同日期。';
 t.watch=pick?.[3]||'回看来源与后续简报，核对公开日期、适用范围和更正记录。';
}
window.buildTopics=function buildTopics(editions=[]){
 index.clear();topics.length=0;
 for(const {events,aliases,...meta} of seed){
  const t=add({...meta,aliases});t.steps=events.map(e=>entry(e));
 }
 for(const x of window.supplement||[]){
  const brand=esc(x.brand==='英伟达'?'NVIDIA':x.brand),key=keyFor({brand});
  const t=index.get(key)||add({brand,city:null,auto:true});
  index.set(key,t);
  const dev=x.source==='GitHub Releases';
  t.steps.push(entry([x.date,dev?'开源发布':'公开资料',esc(x.title),esc(x.body),esc(x.source),safeUrl(x.url)],{category:dev?'开源与工程':'厂商动态',summary:esc(x.body)}));
 }
 editions.forEach((r,i)=>{
  if(!supported(r))return;
  const key=keyFor(r);
  let t=index.get(key);
  if(!t)t=add({brand:String(r.brand||r.category||'其他动态').trim()||'其他动态',city:null,auto:true});
  index.set(key,t);
  const published=String(r.published||'').match(/^\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2})?/)?.[0].replace('T',' ')||'';
  const links=(r.links||[]).map(([l,u])=>[l||'来源',safeUrl(u)]).filter(v=>v[1]);
  t.steps.push(entry([published.slice(0,10),'简报',r.title||r.short||t.brand,r.body||r.summary||'',links[0]?.[0]||'简报原文',links[0]?.[1]||''],{links,published,storyId:i,summary:r.summary,category:r.category,judgment:r.judgment,brand:r.brand,channel:r.channel}));
 });
 for(const t of topics){
  t.steps.sort((a,b)=>a.published.localeCompare(b.published));
  const last=t.steps.at(-1);
  t.sub=last.title;t.latest=last.published;t.briefs=t.steps.filter(e=>e.kind==='简报').length;
  if(t.auto)briefTest(t,last);
  for(const [name,rel,title] of t.aliases||[]){
    const i=t.steps.findIndex(e=>e.title===title);if(i>=0)t.nodes.push(name,rel,i)
  }
  t.steps.forEach((e,i)=>{
    e.idx=i;e.search=[e.title,e.date,e.body,e.kind,e.brand,e.judgment,...e.links.map(l=>l[0])].join(' ').toLowerCase().replace(/[‐‑–—]/g,'-');
    if(e.storyId!=null)ids.set(editions[e.storyId],i);
    t.nodes.push(e.title,e.kind,i);
  });
 }
 return topics;
};
window.topicStepFor=r=>ids.get(r)??-1;
window.buildTopics();
const icons={
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  external:'<path d="M14 4h6v6M20 4 9 15M10 5H4v15h15v-6"/>',
  heat:'<path d="m3 17 6-6 4 4 8-9M15 6h6v6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  star:'<path d="m12 3 2.84 5.76 6.36.92-4.6 4.49 1.08 6.33L12 17.51 6.32 20.5l1.08-6.33-4.6-4.49 6.36-.92Z"/>',
  archive:'<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v12h14V8M10 12h4"/>',
  time:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  net:'<circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="M10 8l-4 7M14 8l4 7M8 18h8"/>',
  compare:'<path d="M4 3v18h17M8 7h7M8 12h12M8 17h5"/>',
  book:'<path d="M3 4q6-1 9 2 3-3 9-2v15q-6-1-9 2-3-3-9-2zM12 6v15"/>',
  watch:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6m-14-11 2 2 4-4"/>',
  market:'<path d="M3 3v18h18M6 14l5-6 4 4 6-8"/>',
  why:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7v.5"/>'
};
const icon=k=>`<svg class="tp-icon" viewBox="0 0 24 24" aria-hidden="true">${icons[k]}</svg>`;
const tabs=[['time','时间线'],['net','关系图'],['compare','能力对比']];
const button=(key,cls,html,on)=>`<button type="button" class="tp-${cls}" data-topic-action="${key}"${typeof on==='boolean'?' aria-pressed="'+on+'"':''}>${html}</button>`;
const date=e=>`<time datetime="${e.date}">${e.date.replaceAll('-','.')}${e.published.length>10?' '+e.published.slice(11):''}</time>`;
const valid=(n,list,dflt)=>Number.isInteger(n)&&list[n]!==undefined?n:dflt;
const links=e=>e.links.map(([name,url])=>`<a class="tp-link" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${icon('external')}${name}</a>`).join('');
const newest=(a,b)=>b.latest.localeCompare(a.latest)||b.steps.length-a.steps.length;
const sortModes=[['heat','热度'],['latest','更新'],['all','总量'],['name','名称']];
const plain=s=>String(s??'').replace(/&(amp|lt|gt|quot|#39|#x27|apos);/g,(_,k)=>({amp:'&',lt:'<',gt:'>',quot:'"','#39':"'",'#x27':"'",apos:"'"})[k]);
const norm=s=>normalTerm(plain(s).normalize('NFKC')).trim();
const shortDate=d=>String(d).slice(0,10).replaceAll('-','.');
const termTest=(s,q)=>!q||q.trim().split(/\s+/).every(part=>s.includes(norm(part)));
const searchField=(title,q='')=>`<label class="tp-field">${icon('search')}<input type="search" autocomplete="off" aria-label="${title}" placeholder="${title}" value="${esc(q)}"></label>`;
window.topicReview=function topicReview(el,initial=0,goMarket){
 if(!topics.length){el.textContent='暂无可查看的专题。';return}
 const directory=window.topicDirectory;
 const until=directory?.until||[...topics].sort(newest)[0].latest.slice(0,10);
 const since=new Date(Date.parse(until)-29*86400000).toISOString().slice(0,10);
 const kind=t=>directory?.kind?.(t)||t.tag||'其他';
 const kinds=[...new Set(directory?.names||topics.map(kind))];
 const heat=t=>directory?.heat?.(t)??t.steps.filter(x=>x.date>=since&&x.date<=until).length;
 const meta=new Map(topics.map(t=>[t.id,{
  heat:heat(t),kind:kind(t),
  text:norm([t.brand,kind(t),t.tag,t.model,t.title,t.sub,...t.steps.map(e=>e.title)].join(' '))
 }]));
 const peak=Math.max(1,...Array.from(meta.values(),v=>v.heat));
 let id=valid(typeof initial==='number'?initial:initial?.id,topics,0);
 let step=valid(initial?.step,topics[id].steps,topics[id].steps.length-1),tab=0;
 let filter='',query='',year='',facet='',mode='heat',onlyFollow=false,priorId=null,expanded=false;
 let disposeGraph;
 const ordered=()=>directory?.sorted?.(mode)||topics.slice().sort((a,b)=>{
  if(mode==='name')return a.brand.localeCompare(b.brand,'zh-CN');
  if(mode==='all')return b.steps.length-a.steps.length||newest(a,b);
  if(mode==='latest')return newest(a,b);
  return meta.get(b.id).heat-meta.get(a.id).heat||newest(a,b);
 });
 const count=topics.reduce((sum,t)=>sum+t.steps.length,0);
 el.innerHTML=`<section id="topicLab" lang="zh-CN" aria-label="AI 专题">
 <div class="tp-shell">
 <aside class="tp-catalog" aria-label="专题目录">
  <div class="tp-search">
   <div class="tp-directory"><strong>专题目录</strong><span class="tp-totals" role="status"></span></div>
   ${searchField('搜索专题、模型或事件')}
   <div class="tp-options"><select aria-label="专题分类" class="tp-kind"><option value="">全部分类</option>${kinds.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('')}</select>
   ${button('only','only',icon('star')+'已关注',false)}</div>
   <div class="tp-sort" role="group" aria-label="专题排序">${sortModes.map(([v,n])=>button('order:'+v,'order',(v==='heat'?icon('heat'):'')+n,v===mode)).join('')}</div>
   <div class="tp-rule"></div>
  </div><div class="tp-index" role="group" aria-label="选择专题"></div>
 </aside>
 <section class="tp-main">
  <div class="tp-head"></div>
  <div class="tp-tabs" role="group" aria-label="专题视图">${tabs.map(([k,label],i)=>button('tab:'+i,'tab',icon(k)+label,i===tab)).join('')}</div>
  <div class="tp-content"></div>
 </section></div></section>`;
 const root=el.querySelector('#topicLab'),$=s=>root.querySelector(s),stage=$('.tp-content'),indexBox=$('.tp-index');
 function ensure(box){
  const item=box?.querySelector('[aria-pressed=true]');if(!item||!box.clientHeight)return;
  const a=item.getBoundingClientRect(),b=box.getBoundingClientRect();
  if(a.top<b.top||a.bottom>b.bottom)box.scrollTop+=a.top-b.top-(b.height-a.height)/2;
 }
 function catalog(reveal=false){
  const items=ordered().filter(t=>(!onlyFollow||following(t))&&(!facet||meta.get(t.id).kind===facet)&&termTest(meta.get(t.id).text,filter));
  const y=indexBox.scrollTop;
  $('.tp-totals').textContent=items.length===topics.length?topics.length+' 个 · '+count+' 条':items.length+' / '+topics.length+' 个';
  $('.tp-rule').textContent=mode==='heat'?'截至 '+shortDate(until)+' · 近 30 天收录条数':mode==='latest'?'按最近更新日期排序':mode==='all'?'按全部收录条数排序':'按专题名称排序';
  $('.tp-only').setAttribute('aria-pressed',onlyFollow);
  for(const b of root.querySelectorAll('.tp-order'))b.setAttribute('aria-pressed',b.dataset.topicAction==='order:'+mode);
  indexBox.innerHTML=items.map(t=>{
   const data=meta.get(t.id),value=mode==='heat'?data.heat:mode==='latest'?shortDate(t.latest).slice(2):t.steps.length;
   const unit=mode==='latest'?'':' 条';
   const bar=mode==='heat'?`<i aria-hidden="true" style="--fill:${Math.round(100*data.heat/peak)}%"></i>`:'';
   return button('topic:'+t.id,'choice',`<span class="tp-top"><strong>${following(t)?icon('star'):''}${t.brand}</strong><small>${value}${unit}</small></span><span class="tp-preview">${esc(data.kind)}<span>${mode==='heat'||mode==='latest'?t.steps.length+' 条记录':shortDate(t.latest)}</span>${bar}</span>`,t.id===id);
  }).join('')||`<div class="tp-empty">${onlyFollow?'没有符合条件的已关注专题':'没有匹配的专题'}${button('clear','reset','重置筛选')}</div>`;
  indexBox.scrollTop=y;if(reveal)ensure(indexBox);
 }
 function resetCatalog(){
  filter=facet='';onlyFollow=false;
  $('.tp-search input').value='';$('.tp-kind').value='';
  window.enhanceSelects?.($('.tp-options'));indexBox.scrollTop=0;
 }
 const follow=t=>button('follow:'+t.id,'follow',icon('star')+(following(t)?'已关注':'关注'),following(t));
 function heading(){
  const t=topics[id],first=t.steps[0],last=t.steps.at(-1),data=meta.get(id);
  const span=shortDate(first.date)+(last.date===first.date?'':' – '+shortDate(last.date));
  const options=ordered().map(x=>`<option data-topic-id="${x.id}" value="${x.id}"${x.id===id?' selected':''}>${x.brand}</option>`).join('');
  const summary=t.auto?(t.summary===t.sub?'':t.summary):t.title;
  $('.tp-head').innerHTML=`<div class="tp-heading">
   <div class="tp-identity"><h2>${t.brand}</h2><span class="tp-class">${esc(data.kind)}</span></div>
   <div class="tp-mobile-pick"><select aria-label="切换专题" class="tp-mobile-topic">${options}</select></div>
   <span class="tp-meta">${span}<span>${t.briefs} 条简报 · ${t.steps.length-t.briefs} 条独立记录</span></span>${follow(t)}
  </div>
  <details class="tp-intro"${expanded?' open':''}><summary><span>${summary||'专题简介与关注要点'}</span>${icon('down')}</summary>
   <div class="tp-about">${!t.auto&&t.summary?`<p>${t.summary}</p>`:''}
    <p><b>如何解读</b>${t.why}</p><p><b>后续核查</b>${t.watch}</p>
   </div></details>`;
  $('.tp-intro').ontoggle=e=>{expanded=e.target.open};
  el.activeNode={id,step};
  if(priorId!==id){catalog(true);el.onselecttopic?.(id);priorId=id}
 }
 function events(t){
  return t.steps.filter(e=>e.date.startsWith(year)&&termTest(norm(e.search),query)).reverse();
 }
 function badge(e){
  const brief=e.storyId!=null,category=labelStage(e);
  const name=brief?(category==='当期报道'?'简报':'简报 · '+category):category;
  return `<span class="tp-badge${brief?' tp-brief':''}">${name}</span>`;
 }
 function timeline(rows){
  return rows.map(e=>button('step:'+e.idx,'event',`<i aria-hidden="true"></i><span class="tp-stamp tp-label">${date(e)}${badge(e)}</span><strong>${e.title}</strong>`,step===e.idx)).join('')||`<div class="tp-empty">没有匹配的事件${button('reset','reset','清除事件筛选')}</div>`;
 }
 function controls(t){
  const years=[...new Set(t.steps.map(e=>e.date.slice(0,4)))].sort().reverse();
  return `<div class="tp-filter">${searchField('搜索本专题事件',query)}<select aria-label="按年份筛选"><option value="">全部年份</option>${years.map(y=>`<option value="${y}" ${year===y?'selected':''}>${y} 年</option>`).join('')}</select></div>`;
 }
 function details(e){
  if(!e)return '<article class="tp-detail" hidden></article>';
  const market=id===0&&e.date==='2025-01-27'&&e.kind==='市场'&&typeof goMarket==='function';
  return `<article class="tp-detail" aria-live="polite">
   <div class="tp-stamp">${date(e)}${badge(e)}${button('back-list','back-list','返回时间线')}</div>
   <h3>${e.title}</h3><p>${e.body}</p>
   ${e.judgment?`<p class="tp-judge"><b>简报判断</b>${e.judgment}</p>`:''}
   <div class="tp-actions">${e.storyId!=null?button('story:'+e.storyId,'link tp-market',icon('book')+'阅读全文'):''}${links(e)}${market?button('market','link tp-market',icon('market')+'查看当日市场回放'):''}</div>
   ${entryTrail(topics[id],e)}</article>`;
 }
 function render(){
  disposeGraph?.();disposeGraph=undefined;
  const t=topics[id],e=t.steps[step];
  root.dataset.tab=tab;
  heading();
  root.querySelectorAll('.tp-tab').forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
  if(tab===0){
   const rows=events(t);
   stage.innerHTML=`<div class="tp-stage"><section class="tp-selection">${controls(t)}<div class="tp-time" aria-label="事件时间线">${timeline(rows)}</div></section>${details(rows.includes(e)?e:rows[0])}</div>`;
   ensure($('.tp-time'));
  }else{
   stage.innerHTML='<div class="tp-interactive"></div>';
   if(tab===1)disposeGraph=mountNetwork($('.tp-interactive'),id,step);
   if(tab===2)mountPair($('.tp-interactive'),id,step);
  }
 }
 function updateTimeline(index=null){
  if(tab!==0)return;
  const rows=events(topics[id]),box=$('.tp-time'),y=box.scrollTop;
  const found=index==null?(rows.find(e=>termTest(norm(e.title),query))||rows[0]):rows.find(e=>e.idx===index);
  if(found){step=found.idx;el.activeNode={id,step}}
  $('.tp-detail').outerHTML=details(found);
  box.innerHTML=timeline(rows);box.scrollTop=index==null?0:y;ensure(box);
 }
 function showTopic(n,graph=false){
  if(!topics[n])return;
  id=n;step=topics[n].steps.length-1;query=year='';expanded=false;
  if((graph||root.clientWidth<980)&&(filter||facet||onlyFollow))resetCatalog();
  if(graph&&tab===1)heading();else render();
 }
 function showDetail(){
  const detail=$('.tp-detail');
  if(detail&&root.clientWidth<=710&&detail.getBoundingClientRect().top>window.innerHeight*.45)detail.scrollIntoView({block:'start'});
 }
 root.addEventListener('network-topic',e=>{
  const n=e.detail?.id;
  if(tab===1&&Number.isInteger(n)&&n!==id)showTopic(n,true);
 });
 root.addEventListener('input',e=>{
  if(e.target.matches('.tp-search input')){filter=e.target.value.trim();indexBox.scrollTop=0;catalog()}
  if(e.target.matches('.tp-filter input')){query=e.target.value;updateTimeline()}
 });
 root.addEventListener('change',e=>{
  if(e.target.matches('.tp-filter select')){year=e.target.value;updateTimeline()}
  if(e.target.matches('.tp-kind')){facet=e.target.value;indexBox.scrollTop=0;catalog()}
  if(e.target.matches('.tp-mobile-topic'))showTopic(+e.target.value);
 });
 root.addEventListener('click',e=>{
  const target=e.target.closest('button[data-topic-action]');if(!target||!root.contains(target))return;
  const key=target.dataset.topicAction,[action,value]=key.split(':'),n=+value;
  switch(action){
   case 'clear':resetCatalog();catalog(true);$('.tp-search input').focus({preventScroll:true});return;
   case 'only':onlyFollow=!onlyFollow;indexBox.scrollTop=0;catalog();return;
   case 'order':mode=value;indexBox.scrollTop=0;catalog();return;
   case 'follow':
    followTopic(topics[id]);catalog();
    target.setAttribute('aria-pressed',following(topics[id]));
    target.innerHTML=icon('star')+(following(topics[id])?'已关注':'关注');return;
   case 'window':showPage('market',topics[id].steps[n].date);return;
   case 'market':goMarket?.();return;
   case 'story':readStory(n);return;
   case 'reset':query=year='';render();$('.tp-filter input')?.focus({preventScroll:true});return;
   case 'back-list':$('.tp-selection').scrollIntoView({block:'start'});ensure($('.tp-time'));return;
   case 'near':query=year='';step=n;render();if(root.clientWidth<=710)$('.tp-detail')?.scrollIntoView({block:'start'});return;
   case 'topic':case 'compare':showTopic(n);break;
   case 'step':case 'node':updateTimeline(n);showDetail();break;
   case 'tab':if(tab===n)return;tab=n;query=year='';render();break;
   default:return;
  }
  if(e.detail===0)root.querySelector('[data-topic-action="'+key+'"]')?.focus({preventScroll:true});
 });
 render();
};
})();
