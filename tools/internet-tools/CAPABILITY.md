# Internet Capability Registry

> 本地互联网访问能力统一参考。优先使用主工具，失败时自动回退。
> 运行 `node ~/.claude/internet-tools/doctor.mjs` 查看当前各通道健康状态。

## 快速路由表

| 任务意图 | 主工具 | 回退方案 | 需要配置 |
|---------|--------|---------|---------|
| 通用网页搜索 | `WebSearch` | CDP 浏览器 | 无 |
| 读取任意网页 | `WebFetch` | CDP 浏览器 → Jina Reader | 无 |
| JS渲染/登录页 | CDP 浏览器 (claude-eyes) | WebFetch | Chrome 开启远程调试 |
| YouTube 字幕/元数据 | `yt-dlp --dump-json` | CDP 浏览器 | 无 |
| YouTube 搜索 | `yt-dlp ytsearch5:关键词` | WebSearch | 无 |
| B站 字幕 | `yt-dlp --write-sub` | CDP 浏览器 | 海外 IP 需 cookie |
| B站 搜索/热门/排行 | `bili search/hot/rank` | yt-dlp | 无 |
| Twitter 搜索 | `twitter search` | CDP 浏览器 | TWITTER_AUTH_TOKEN |
| Twitter feed/推文 | `twitter feed/tweet` | CDP 浏览器 | 同上 |
| Reddit 搜索/阅读 | `rdt search/read` | CDP 浏览器 | rdt login |
| GitHub 任何操作 | `github` MCP | `gh` CLI | 无（公开仓库） |
| RSS 订阅源 | Python `feedparser` | WebFetch | 无 |
| V2EX 社区 | `curl api.v2ex.com` | WebFetch | 可能需要代理 |
| 播客转文字 | Groq Whisper API | yt-dlp 提取音频→本地Whisper | Groq API Key（免费） |
| 代码文档查询 | `context7` MCP | WebSearch | 无 |
| 多平台消息 | `hermes` MCP | 无 | 各平台认证 |
| 数据库查询 | `dbhub` MCP | 无 | 无 |

## 工具选择决策树

```
需要访问互联网内容？
├─ 是搜索？
│  ├─ 通用/技术/代码 → WebSearch
│  ├─ Twitter/X → twitter search (CLI) 或 CDP 浏览器
│  ├─ Reddit → rdt search 或 CDP 浏览器
│  ├─ B站 → bili search
│  └─ GitHub 仓库/代码 → github MCP search_code
│
├─ 是读取特定URL？
│  ├─ 静态网页/文章/文档 → WebFetch（快、缓存）
│  ├─ JS渲染/登录墙/交互式 → CDP 浏览器 (claude-eyes MCP)
│  ├─ YouTube/B站视频 → yt-dlp（元数据+字幕）
│  ├─ Twitter推文 → twitter tweet URL 或 CDP
│  ├─ Reddit帖子 → rdt read ID 或 CDP
│  └─ RSS → feedparser
│
├─ 是获取 feed/时间线？
│  ├─ Twitter home → twitter feed
│  ├─ Reddit 首页 → rdt popular
│  ├─ B站 热门 → bili hot
│  ├─ V2EX 热门 → curl api.v2ex.com
│  └─ RSS → feedparser
│
└─ 是需要登录态的平台？
   └─ CDP 浏览器（使用你本机 Chrome/Edge 的真实登录态）
```

## 各工具速查

### yt-dlp — YouTube/B站 视频提取
```bash
# 元数据
yt-dlp --dump-json "URL"

# 字幕（手动+自动生成）
yt-dlp --write-sub --write-auto-sub --sub-lang "zh-Hans,zh,en" --skip-download -o "/tmp/%(id)s" "URL"

# 搜索 YouTube
yt-dlp --dump-json "ytsearch5:关键词"

# B站 412 被ban修复
yt-dlp --cookies-from-browser chrome "URL"

# 评论
yt-dlp --write-comments --skip-download --extractor-args "youtube:max_comments=20" -o "/tmp/%(id)s" "URL"
```

### twitter-cli — Twitter/X
```bash
# 搜索
twitter search "关键词" -n 10

# Feed
twitter feed -n 20

# 读推文
twitter tweet URL或ID

# 长文章
twitter article URL或ID

# 用户时间线
twitter user-posts @username -n 20

# 认证：需设置环境变量 TWITTER_AUTH_TOKEN + TWITTER_CT0
# Cookie 提取方式（cookies.mjs 因安全原因未公开提供）：
# 1. Chrome DevTools → Application → Cookies → twitter.com → 复制 auth_token 和 ct0
# 2. 或使用 Cookie-Editor 浏览器扩展导出 Header String
```

### bili-cli — B站
```bash
bili search "关键词" --type video -n 5
bili hot -n 10
bili rank -n 10
# 认证：bili login（扫码）
```

### rdt-cli — Reddit
```bash
rdt search "关键词" --limit 10
rdt read POST_ID
rdt sub 社区名 --limit 20
rdt popular --limit 10
# 认证：rdt login（自动从浏览器提取）
```

### CDP 浏览器 (claude-eyes MCP)
最强大的万能回退方案。使用你本机 Chrome/Edge 的真实登录态。
- 启动条件：Chrome 开启远程调试端口 9223，或 Edge 端口 3456
- web-access CDP 代理：`http://localhost:3456`
- 能处理：JS 渲染、登录态、交互操作、截图、DOM 提取

### WebSearch（内置）
- Exa AI 驱动的语义搜索
- 适用：通用网页、技术文档、代码搜索
- 结果：标题+摘要+链接

### WebFetch（内置）
- URL 转 Markdown，15分钟缓存
- 适用：静态文章、文档、博客
- 不适用：JS 渲染页、登录墙

### GitHub MCP
- 仓库操作、Issue/PR 管理、代码搜索、文件读写
- 完全替代 `gh` CLI

### Groq Whisper — 音频转录
```bash
# 1. 提取音频
yt-dlp -x --audio-format mp3 -o "/tmp/%(id)s.%(ext)s" "URL"

# 2. 转录（需要 GROQ_API_KEY）
python3 ~/.claude/internet-tools/transcribe.py /tmp/audio.mp3
# 注册免费 Key：https://console.groq.com
```

### Jina Reader — 轻量网页回退
```bash
curl -s "https://r.jina.ai/URL"  # 任意 URL → Markdown
```
当 CDP 不可用且 WebFetch 受限时使用。

### V2EX Public API
```bash
# 热门
curl -s "https://www.v2ex.com/api/v2/topics/hot" | python3 -m json.tool

# 节点
curl -s "https://www.v2ex.com/api/v2/nodes/python/topics" | python3 -m json.tool

# 帖子+回复
curl -s "https://www.v2ex.com/api/v2/topics/12345" | python3 -m json.tool
```

## 回退链

每个通道的多后端回退顺序（doctor 显示当前活跃后端）：

```
网页读取:  WebFetch → CDP 浏览器 → Jina Reader
Twitter:   twitter-cli → CDP 浏览器
Reddit:    rdt-cli → CDP 浏览器
YouTube:   yt-dlp → CDP 浏览器
Bilibili:  bili-cli → yt-dlp → CDP 浏览器
搜索:      WebSearch (唯一)
GitHub:    github MCP → gh CLI
RSS:       feedparser → WebFetch
V2EX:      curl API → WebFetch
播客:      Groq Whisper → yt-dlp+本地Whisper
```

## 维护

```bash
# 健康检查
node ~/.claude/internet-tools/doctor.mjs

# 工具升级
pipx upgrade yt-dlp
pipx upgrade twitter-cli
pipx upgrade bilibili-cli
pipx upgrade rdt-cli

# Cookie 提取（手动方式——cookies.mjs 因安全原因未公开提供）
# Twitter: Chrome DevTools → Application → Cookies → twitter.com → auth_token + ct0
# Reddit: 运行 rdt login 自动从浏览器提取
```
