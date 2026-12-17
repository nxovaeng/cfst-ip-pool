# cfst-ip-pool

服务端聚合公开 Cloudflare 优选 IP 来源，构建 IP 池，输出纯文本（一行一个 IP），
供本地 [axuitomo/CFST-GUI](https://github.com/axuitomo/CFST-GUI) 当 URL 输入源。
本地直连环境拉不到 GitHub 时，由 Vercel 函数代拉、清洗、去重，本地只请求这一个地址。

零依赖，Node ≥ 18，Vercel 直接部署（无构建步骤）。

## 部署到 Vercel

1. 把本仓库推到 GitHub，Vercel 里 Import，Root Directory 选仓库根目录，Framework Preset 选 Other，其余默认。
   （或本地 `npx vercel --prod`。）
2. 可选：在项目 Settings → Environment Variables 配 `POOL_TOKEN`（见下），并绑自定义域名，
   如 `cfpool.nxova.de5.net`——直连环境能否打开 `*.vercel.app` 先在本地测一下，不行就靠自定义域名。
3. 打开部署地址首页，勾选来源/选项，复制生成的 `/pool.txt?...` 链接。
4. cfst-gui：输入源 → 添加 → URL 列表，填该链接。每次启动任务会实时拉取；
   服务端有 30 分钟 CDN 缓存（`CACHE_SECONDS` 可改），不会每次都打上游。

按运营商分开测就建多个输入组，链接分别带 `?isp=ct` / `?isp=cu` / `?isp=cm`；
COLO 地区筛选仍在 cfst-gui 里做（它测 trace 拿真实 COLO），本服务只供候选池。

## 接口

| 地址 | 说明 |
|---|---|
| `/` | 配置管理页（Basic Auth，`ADMIN_USER`/`ADMIN_PASSWORD`）：分组池链接、勾选来源生成链接、预览各源状态 |
| `/pool/ipv4.txt` | 【测速池，默认启用】IPv4 池（默认启用集，只筛 CF 段，裸 IP）；`/pool.txt` 同此 |
| `/pool/ipv6.txt` | 【测速池，默认启用】IPv6 池（只筛 CF 段） |
| `/pool/relay.txt` | 【Worker 池，默认停用】中继/代理节点池（保留端口，不过滤），供 CF Worker 类程序（CFPilot）用，不参与测速 |
| `/pool/domains.txt` | 【Worker 池，默认停用】优选域名池（保留端口，不含 6 万域名库），不参与测速 |
| `/pool/jpkr.txt` | 【测速池，默认停用】日韩池（byJoey 按 colo 分文件 KIX/NRT/ICN/TPE 限量，标注为日本视角） |
| `/pool/vps789.txt` | 【测速池，默认停用】VPS789 域名池：国内三网监测域名版（电信路由含日/低延迟低丢包），只透传域名不解析——大多域名分线路解析，服务端解析拿到的是 Vercel 线路 IP，须家里 os-cfst/cfst-gui 本地解析才拿到家里线路落点；IP 版 92 条已直接并入 ipv4 池 |
| `/pool/warp.txt` | 【WARP 池，默认停用】WARP 入口池（保留端口，含 .1 与商用段），特定软件用，不参与测速 |
| `/api/pool?format=json` | JSON 版，含每源报告（需管理员登录或 `POOL_TOKEN`） |
| `/api/sources`（或 `/sources.json`） | 来源清单（需管理员登录） |
| `/api/health` | 健康检查 |

分组池按用途分开启用：默认只开测速池（ipv4/ipv6），Worker 池（relay/domains）与 WARP 池默认停用、接口返回 404 且不拉来源，在管理页打开开关（存 Blob，见下）。启用的分组池都可再带参数微调，如 `/pool/ipv4.txt?isp=ct`、`/pool/relay.txt?limit=100`。等价的 `preset=relay/warp/domains/ipv6` 同样受启用开关约束；`sources=` 显式自定义组合与管理员 JSON 预览不受限。

`/pool.txt` 参数（都可选）：

| 参数 | 取值 | 默认 | 说明 |
|---|---|---|---|
| `preset` | `default` `all-ip` `cfpilot` `dustinwin` `freenodes` `domains` `relay` `warp` `ipv6` `jpkr` `vps789` `all` | `default` | 预设来源集 |
| `sources` | 来源 id 逗号分隔 | — | 精确指定来源，覆盖 preset |
| `exclude` | 来源 id 逗号分隔 | — | 从选定集里剔除 |
| `isp` | `ct` `cu` `cm` `all` | `all` | 剔除明确标了别家运营商的 IP |
| `isp_strict` | `1` | — | 只要带该运营商标签的（池子会小很多） |
| `family` | `4` `6` `both` | `4` | IP 版本 |
| `filter` | `cf` `none` | `cf` | `cf` 只留 Cloudflare 官方段；`none` 不过滤（中继 IP 也进） |
| `commercial` | `1` | — | 含 162.159.0.0/16 商用段（默认排除，这段常报 1034/403） |
| `dot1` | `1` | — | 含 `.1` 结尾地址（默认排除，多为注解/广告行） |
| `domains` | `1` | — | 混入域名行（cfst-gui 本地解析） |
| `limit` | 1–20000 | `5000` | 输出上限，按来源轮转截断，各源都有份 |
| `ports` | `1` | — | 输出保留端口 `IP:端口`（中继/WARP/域名池默认开） |
| `token` | — | — | 配了 `POOL_TOKEN` 时必填 |
| `colo` | 三字母码逗号分隔 | — | 只留备注带该 colo 标注的条目（如 WeTest 行 `\| HKG \|`），无标注的剔除；标注是源站视角 |

例：`https://你的域名/pool.txt?isp=ct`、`.../pool.txt?preset=dustinwin&commercial=1`

## 来源清单与默认启用

共 93 条，`lib/sources.mjs` 里改 `enabled` 即改默认集：

- **CFPilot 内置 88 条**（[xmwengxing/CFPilot](https://github.com/xmwengxing/CFPilot)
  `packages/cli/assets/sources-builtin.json`，2026-12-13 核对）。其中大半是
  free-nodes/bestcf 的 `bestcf.pages.dev` 镜像，另外含 LancelotRar、Joname、IPDB(ymyuuu) 等 GitHub 源。
- **DustinWin/BestCF 5 条**（此前研究过的两个仓库：DustinWin 与 free-nodes；
  free-nodes 已被上面的镜像覆盖，DustinWin 不在 CFPilot 清单里，补上）。
  镜像顺序 raw → jsDelivr → Release（实测 jsDelivr 有缓存滞后，raw 更新）。
  `bestcf.pages.dev` 系镜像顺序 pages.dev → tools12345 → free-nodes raw（实测 pages.dev 最新）。

默认启用 22 条真 CF IP 源（WeTest/UOUIN/CFYes/ZhiXuan/vvHan/IPDB/Yuanxiawan/IRCF/NiREvil/
Gslege/LancelotRar TOP100/Joname/Ahang/Einsitang/Hubbylei/天诚4/JieChaoCC + DustinWin 4 条），
2026-12-13 实测 22/22 拉取成功，去重过滤后 **449 个 IPv4**。
其余分类默认停用，配置页或 `preset` 可开：域名 13、IPv6 6、随机 API 4、WARP 3、
中继/代理节点 34（天诚/S5/CM/Mia 等，IP 不是 CF 边缘段，`filter=cf` 时基本被滤掉，
要测中继用 `preset=relay&filter=none`）、已失效 3（LancelotRar collected、Senflare 两条，实测 404）。

过滤口径沿用此前 os-cfst 的：CF 官方 15 段白名单 + 排除 162.159 商用段 + `.1` + DNS 基础设施段
（198.41.128–130.0/24）+ 首尾广告行；私有/保留段永远挡。需要放宽用 `commercial=1` / `dot1=1` / `filter=none`。

## 配置（Blob 优先，环境变量兜底）

非凭据配置存 Vercel Blob（private store 里的 `config.json`），管理页开关/设置点保存即写入，
不用改环境变量、不用重新部署。字段：`enabledGroups`（启用组）、`enabledSources` /
`disabledSources`（默认来源集）、`secretPath`（随机路径）、`cacheSeconds`（边缘缓存秒数）。
读取优先级 Blob > 环境变量 > 默认值，逐字段回落；Blob 未连/无文件/读失败时整体回落
环境变量，池子照常。读取有 30 秒实例内缓存：保存后本实例立即生效，其他实例最长约 90 秒（Blob CDN 缓存下限 60 秒），
池子 txt 另有边缘缓存。管理页顶部显示当前配置来源；`GET/POST /api/config`（Basic Auth）
可查/改，POST 传部分字段、字段传 `null` 清除回落。
凭据（`ADMIN_PASSWORD`、`POOL_TOKEN`）只在环境变量，不进 Blob、不在页面回显。

## 环境变量（都可选，见 `.env.example`）

- `ADMIN_PASSWORD`（及可选 `ADMIN_USER`，默认 `admin`）：配置管理页与 `/api/sources`、JSON 报告的登录密码；未设时管理页关闭（503），池子接口不受影响。
- `POOL_TOKEN`：设了之后 `/pool.txt` 必须带 `?token=` 或 `Authorization: Bearer`，且不进共享 CDN 缓存。
  不设就是公开池——只是 IP 列表，但建议设一个，免得被别人当免费聚合器刷。
- `ENABLED_GROUPS` / `DISABLED_GROUPS`：按组单独启用（组名逗号分隔）。默认只开 `ipv4,ipv6`；
  日韩池/Worker 池/WARP 池设 `ENABLED_GROUPS=ipv4,ipv6,jpkr,relay,domains,warp`（整表覆盖），
  或 `DISABLED_GROUPS=ipv6` 在默认/指定表上再关。管理页按用途分四个 tab（优选IP池含
  ipv4/ipv6/jpkr、优选域名池、中继/代理池、warp池），每 tab 只含本组池子与来源条目，
  自定义组合也在各 tab 内勾选；开关点选即保存到 Blob。环境变量仅作 Blob 无配置时的兜底。
- `POOL_SECRET_PATH`：池子随机路径前缀（管理页「随机路径」优先，此为兜底）。设了以后只有
  `/<随机串>/pool/*.txt` 可达、裸 `/pool/*.txt` 与 `/api/pool` 返回 404（管理员 JSON 预览豁免）；
  未设保持原路径。管理页可生成随机串并保存，显示完整新 URL，os-cfst/cfst-gui 配置同步改。
- `ENABLED_SOURCES` / `DISABLED_SOURCES`：不改代码覆盖默认启用集（来源 id 逗号分隔，只影响 IPv4 测速池）。
- `DEFAULT_PRESET`、`CACHE_SECONDS`（默认 1800）。
- `EXTRA_SOURCES_JSON`：追加自定义来源，JSON 数组 `[{"id":"my","name":"我的源","urls":["https://..."],"enabled":true}]`。
  出于防滥用，不支持 `?url=` 任意地址代拉。

## 本地运行与测试

```sh
npm test              # 解析/过滤/选源/镜像回落 单测
node scripts/dev.mjs  # http://127.0.0.1:8787/ 配置页，/pool.txt 池子
```

## cfst-gui 来源组配置示例

`examples/cfst-gui-source-profiles.json` 是按当前 cfst-gui
`source-profiles.json` 格式（schema `cfst-gui-source-profiles-v1`）写好的 6 个测速输入组：
IPv4 三网 / 电信 / 联通 / 移动、IPv6，以及一个带组级 COLO 白名单的 SIN 示例组。
中继/域名/WARP 池不参与测速，不进 cfst-gui 来源组。全部 `traverse` 逐个检查（池子几百条，不需要 MICS 抽样）。

用法二选一：

- **界面手动建**：输入源页新建输入组，添加 URL 来源，填对应分组池链接即可（见上表）。
- **合并文件**：停掉 cfst-gui 后，把示例文件 `items` 里的组追加进现有
  `source-profiles.json` 的 `items`（Docker 部署在数据目录下，便携模式为
  `CFST_GUI_PORTABLE_ROOT/data/`）。**不要整文件覆盖**，会丢掉现有自定义组；
  先备份原文件。按地区分流就复制 SIN 示例组，改组名与 `colo_filter`
  （如 `HKG`、`NRT`、`SJC`，多值逗号分隔，白名单模式）。

注意：中继/代理节点与优选域名是 Worker 池（CFPilot 类程序用），WARP 池是特定软件用，
都不参与 cfst-gui 测速，默认停用；要用时先在管理页打开对应组开关。

**拉取报 `EOF` 先关 ECH**：cfst-gui 默认开启 ECH（设置页「网络与任务 → DNS 与 ECH」），
来源主机没有 HTTPS RR 时会回退用 `cloudflare-ech.com` 的 ECH 配置去握手；
本程序部署在不支持 ECH 的 Vercel 上，连接被掐断报 `Get "...": EOF` 且不触发普通 TLS 重试
（浏览器和 `wget` 不用 ECH，所以能打开）。关掉 ECH 后即可拉取，ECH 只作用于来源抓取，
不影响 Trace 与文件测速。
