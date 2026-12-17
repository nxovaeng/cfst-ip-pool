// 来源清单：CFPilot 内置 88 条（xmwengxing/CFPilot packages/cli/assets/sources-builtin.json，2026-12-13 核对）
// + DustinWin/BestCF 5 条（此前研究过的两个仓库之一；另一个 free-nodes/bestcf 已由 bestcf.pages.dev 镜像覆盖）。
// 改 enabled 即可改默认启用集；urls 按顺序尝试，前一个失败/无可用条目才试下一个。
export const SOURCES = [
  {
    "id": "bestcf-domain-all",
    "name": "域名·精选全量版",
    "category": "domain",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/domain/all.txt",
      "https://bestcf.tools12345.com/domain/all.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/domain/all.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-domain-mini",
    "name": "域名·精选迷你版",
    "category": "domain",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/domain/mini.txt",
      "https://bestcf.tools12345.com/domain/mini.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/domain/mini.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-domain-asia",
    "name": "域名·精选亚洲版",
    "category": "domain",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/domain/Domain-Asia.txt",
      "https://bestcf.tools12345.com/domain/Domain-Asia.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/domain/Domain-Asia.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-domain-checked",
    "name": "域名·已校验示例",
    "category": "domain",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/domain/Domain-Checked.txt",
      "https://bestcf.tools12345.com/domain/Domain-Checked.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/domain/Domain-Checked.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 5000,
    "note": "6万+域名库，默认停用；启用时按 maxEntries 截断"
  },
  {
    "id": "bestcf-vps789-top10",
    "name": "域名·VPS789 TOP10",
    "category": "domain",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/vps789/top10.txt",
      "https://bestcf.tools12345.com/vps789/top10.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/vps789/top10.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-vps789-top20",
    "name": "域名·VPS789 TOP20",
    "category": "domain",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/vps789/top20.txt",
      "https://bestcf.tools12345.com/vps789/top20.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/vps789/top20.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-vps789-top50",
    "name": "域名·VPS789 TOP50",
    "category": "domain",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/vps789/top50.txt",
      "https://bestcf.tools12345.com/vps789/top50.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/vps789/top50.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-vps789-top100",
    "name": "域名·VPS789 TOP100",
    "category": "domain",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/vps789/top100.txt",
      "https://bestcf.tools12345.com/vps789/top100.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/vps789/top100.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-ygkkk-domain",
    "name": "域名·YGKKK",
    "category": "domain",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/domain/ygkkk/all.txt",
      "https://bestcf.tools12345.com/domain/ygkkk/all.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/domain/ygkkk/all.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-qms-domain",
    "name": "域名·QMS",
    "category": "domain",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/domain/qms/all.txt",
      "https://bestcf.tools12345.com/domain/qms/all.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/domain/qms/all.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-senflare-domain",
    "name": "域名·Senflare",
    "category": "domain",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/domain/senflare/all.txt",
      "https://bestcf.tools12345.com/domain/senflare/all.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/domain/senflare/all.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-ircf-domain",
    "name": "域名·IRCF",
    "category": "domain",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/domain/ircf/all.txt",
      "https://bestcf.tools12345.com/domain/ircf/all.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/domain/ircf/all.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-wetest-ipv4",
    "name": "IP·WeTest 三网",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://bestcf.pages.dev/wetest/ipv4.txt",
      "https://bestcf.tools12345.com/wetest/ipv4.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/wetest/ipv4.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-uouin-all",
    "name": "IP·UOUIN 三网带测速",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://bestcf.pages.dev/uouin/all.txt",
      "https://bestcf.tools12345.com/uouin/all.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/uouin/all.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-mia-ipv4",
    "name": "IP·Mia 半小时",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/xinyitang3/ipv4.txt",
      "https://bestcf.tools12345.com/xinyitang3/ipv4.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/xinyitang3/ipv4.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-lzj-all",
    "name": "IP·LZJ 含 IPv6",
    "category": "ipv6",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/lzj/all.txt",
      "https://bestcf.tools12345.com/lzj/all.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/lzj/all.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-cfyes-ipv4",
    "name": "IP·CFYes IPv4",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://bestcf.pages.dev/cfyes/ipv4.txt",
      "https://bestcf.tools12345.com/cfyes/ipv4.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/cfyes/ipv4.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-cfyes-ipv6",
    "name": "IP·CFYes IPv6",
    "category": "ipv6",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/cfyes/ipv6.txt",
      "https://bestcf.tools12345.com/cfyes/ipv6.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/cfyes/ipv6.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-cfyes-api",
    "name": "IP·CFYes 备用 API",
    "category": "ip",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://addressesapi.090227.xyz/CloudFlareYes"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000,
    "note": "与 CFYes 文件版重复，作备用"
  },
  {
    "id": "bestcf-zhixuan-ipv4",
    "name": "IP·ZhiXuan IPv4",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://bestcf.pages.dev/zhixuanwang/ipv4-onlyip.txt",
      "https://bestcf.tools12345.com/zhixuanwang/ipv4-onlyip.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/zhixuanwang/ipv4-onlyip.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-zhixuan-api",
    "name": "IP·ZhiXuan 备用 API",
    "category": "ip",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://addressesapi.090227.xyz/ip.164746.xyz"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000,
    "note": "与 ZhiXuan 文件版重复，作备用"
  },
  {
    "id": "bestcf-vvhan-ipv4",
    "name": "IP·vvHan IPv4",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://bestcf.pages.dev/vvhan/ipv4.txt",
      "https://bestcf.tools12345.com/vvhan/ipv4.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/vvhan/ipv4.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-vvhan-ipv6",
    "name": "IP·vvHan IPv6",
    "category": "ipv6",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/vvhan/ipv6.txt",
      "https://bestcf.tools12345.com/vvhan/ipv6.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/vvhan/ipv6.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-mingyu-ipv4",
    "name": "IP·MingYu IPv4",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://raw.githubusercontent.com/ymyuuu/IPDB/refs/heads/main/BestCF/bestcfv4.txt",
      "https://cdn.jsdelivr.net/gh/ymyuuu/IPDB@main/BestCF/bestcfv4.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-mingyu-ipv6",
    "name": "IP·MingYu IPv6",
    "category": "ipv6",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://raw.githubusercontent.com/ymyuuu/IPDB/refs/heads/main/BestCF/bestcfv6.txt",
      "https://cdn.jsdelivr.net/gh/ymyuuu/IPDB@main/BestCF/bestcfv6.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-yuanxiawan",
    "name": "IP·Yuanxiawan",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://raw.githubusercontent.com/yuanxiawan/cfipv4db/refs/heads/main/cfip.txt",
      "https://cdn.jsdelivr.net/gh/yuanxiawan/cfipv4db@main/cfip.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-cmliu-all",
    "name": "IP·CM 1",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/cmliu/all.txt",
      "https://bestcf.tools12345.com/cmliu/all.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/cmliu/all.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-cmliu2-all",
    "name": "IP·CM 2",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/cmliu2/all.txt",
      "https://bestcf.tools12345.com/cmliu2/all.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/cmliu2/all.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "内容混杂（含域名/HTML残片），默认停用"
  },
  {
    "id": "bestcf-cmliu-worker",
    "name": "IP·CM 3",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://raw.githubusercontent.com/cmliu/WorkerVless2sub/refs/heads/main/addressesapi.txt",
      "https://cdn.jsdelivr.net/gh/cmliu/WorkerVless2sub@main/addressesapi.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-ircf-ipv4",
    "name": "IP·IRCF",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://bestcf.pages.dev/ircf/ipv4.txt",
      "https://bestcf.tools12345.com/ircf/ipv4.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/ircf/ipv4.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-nirevil-ipv4",
    "name": "IP·NiREvil IPv4",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://bestcf.pages.dev/nirevil/ipv4.txt",
      "https://bestcf.tools12345.com/nirevil/ipv4.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/nirevil/ipv4.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-nirevil-ipv6",
    "name": "IP·NiREvil IPv6",
    "category": "ipv6",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/nirevil/ipv6.txt",
      "https://bestcf.tools12345.com/nirevil/ipv6.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/nirevil/ipv6.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-tc1-all",
    "name": "IP·天诚1 全量",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/tiancheng/all.txt",
      "https://bestcf.tools12345.com/tiancheng/all.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/tiancheng/all.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-tc1-mini",
    "name": "IP·天诚1 迷你",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/tiancheng/mini.txt",
      "https://bestcf.tools12345.com/tiancheng/mini.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/tiancheng/mini.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-tc1-hk",
    "name": "IP·天诚1 香港",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/tiancheng/hk.txt",
      "https://bestcf.tools12345.com/tiancheng/hk.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/tiancheng/hk.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-tc1-sg",
    "name": "IP·天诚1 新加坡",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/tiancheng/sg.txt",
      "https://bestcf.tools12345.com/tiancheng/sg.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/tiancheng/sg.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-tc1-jp",
    "name": "IP·天诚1 日本",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/tiancheng/jp.txt",
      "https://bestcf.tools12345.com/tiancheng/jp.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/tiancheng/jp.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-tc1-kr",
    "name": "IP·天诚1 韩国",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/tiancheng/kr.txt",
      "https://bestcf.tools12345.com/tiancheng/kr.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/tiancheng/kr.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-tc1-us",
    "name": "IP·天诚1 美国",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/tiancheng/us.txt",
      "https://bestcf.tools12345.com/tiancheng/us.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/tiancheng/us.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-tc1-tw",
    "name": "IP·天诚1 台湾",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/tiancheng/tw.txt",
      "https://bestcf.tools12345.com/tiancheng/tw.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/tiancheng/tw.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-tc2-all",
    "name": "IP·天诚2 全量",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/tiancheng2/all.txt",
      "https://bestcf.tools12345.com/tiancheng2/all.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/tiancheng2/all.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-tc2-mini",
    "name": "IP·天诚2 迷你",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/tiancheng2/mini.txt",
      "https://bestcf.tools12345.com/tiancheng2/mini.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/tiancheng2/mini.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-tc2-hk",
    "name": "IP·天诚2 香港",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/tiancheng2/hk.txt",
      "https://bestcf.tools12345.com/tiancheng2/hk.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/tiancheng2/hk.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-tc2-de",
    "name": "IP·天诚2 德国",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/tiancheng2/de.txt",
      "https://bestcf.tools12345.com/tiancheng2/de.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/tiancheng2/de.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-tc2-jp",
    "name": "IP·天诚2 日本",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/tiancheng2/jp.txt",
      "https://bestcf.tools12345.com/tiancheng2/jp.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/tiancheng2/jp.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-tc2-kr",
    "name": "IP·天诚2 韩国",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/tiancheng2/kr.txt",
      "https://bestcf.tools12345.com/tiancheng2/kr.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/tiancheng2/kr.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-tc2-sg",
    "name": "IP·天诚2 新加坡",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/tiancheng2/sg.txt",
      "https://bestcf.tools12345.com/tiancheng2/sg.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/tiancheng2/sg.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-tc2-us",
    "name": "IP·天诚2 美国",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/tiancheng2/us.txt",
      "https://bestcf.tools12345.com/tiancheng2/us.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/tiancheng2/us.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-tc2-tw",
    "name": "IP·天诚2 台湾",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/tiancheng2/tw.txt",
      "https://bestcf.tools12345.com/tiancheng2/tw.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/tiancheng2/tw.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-s5gy-all",
    "name": "IP·S5公益 全量",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/s5gy/all.txt",
      "https://bestcf.tools12345.com/s5gy/all.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/s5gy/all.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-s5gy-mini",
    "name": "IP·S5公益 迷你",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/s5gy/mini.txt",
      "https://bestcf.tools12345.com/s5gy/mini.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/s5gy/mini.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-s5gy-hk",
    "name": "IP·S5公益 香港",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/s5gy/hk.txt",
      "https://bestcf.tools12345.com/s5gy/hk.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/s5gy/hk.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-s5gy-sg",
    "name": "IP·S5公益 新加坡",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/s5gy/sg.txt",
      "https://bestcf.tools12345.com/s5gy/sg.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/s5gy/sg.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-s5gy-jp",
    "name": "IP·S5公益 日本",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/s5gy/jp.txt",
      "https://bestcf.tools12345.com/s5gy/jp.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/s5gy/jp.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-s5gy-kr",
    "name": "IP·S5公益 韩国",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/s5gy/kr.txt",
      "https://bestcf.tools12345.com/s5gy/kr.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/s5gy/kr.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-s5gy-us",
    "name": "IP·S5公益 美国",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/s5gy/us.txt",
      "https://bestcf.tools12345.com/s5gy/us.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/s5gy/us.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-s5gy-tw",
    "name": "IP·S5公益 台湾",
    "category": "relay",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/s5gy/tw.txt",
      "https://bestcf.tools12345.com/s5gy/tw.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/s5gy/tw.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-gslege-all",
    "name": "IP·Gslege 带测速",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://bestcf.pages.dev/gslege/Cfxyz.txt",
      "https://bestcf.tools12345.com/gslege/Cfxyz.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/gslege/Cfxyz.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-gslege-sg",
    "name": "IP·Gslege 新加坡",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://bestcf.pages.dev/gslege/SG.txt",
      "https://bestcf.tools12345.com/gslege/SG.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/gslege/SG.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-gslege-de",
    "name": "IP·Gslege 德国",
    "category": "ip",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/gslege/DE.txt",
      "https://bestcf.tools12345.com/gslege/DE.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/gslege/DE.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-gslege-us",
    "name": "IP·Gslege 美国",
    "category": "ip",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/gslege/US.txt",
      "https://bestcf.tools12345.com/gslege/US.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/gslege/US.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-mjz-cu",
    "name": "IP·MJZ 联通",
    "category": "relay",
    "isp": "cu",
    "enabled": false,
    "urls": [
      "https://cf.junzhen.qzz.io/best_ips.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-mjz-ct",
    "name": "IP·MJZ 电信",
    "category": "relay",
    "isp": "ct",
    "enabled": false,
    "urls": [
      "https://cf.junzhen.qzz.io/best_ips_bj.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-ss-cmcc",
    "name": "IP·SS 移动",
    "category": "relay",
    "isp": "cm",
    "enabled": false,
    "urls": [
      "https://raw.githubusercontent.com/svip-s/cloudflare_ip/refs/heads/main/best_ips.txt",
      "https://cdn.jsdelivr.net/gh/svip-s/cloudflare_ip@main/best_ips.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-lz-ct",
    "name": "IP·LZ 电信",
    "category": "relay",
    "isp": "ct",
    "enabled": false,
    "urls": [
      "https://raw.githubusercontent.com/love-ztm/cfip/refs/heads/main/best_ips.txt",
      "https://cdn.jsdelivr.net/gh/love-ztm/cfip@main/best_ips.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-lz-cu",
    "name": "IP·LZ 联通",
    "category": "relay",
    "isp": "cu",
    "enabled": false,
    "urls": [
      "https://raw.githubusercontent.com/love-ztm/cfip/refs/heads/main/ubest_ips.txt",
      "https://cdn.jsdelivr.net/gh/love-ztm/cfip@main/ubest_ips.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000,
    "note": "以中继/代理节点 IP 为主，非 CF 边缘 IP；filter=cf 时基本会被滤掉"
  },
  {
    "id": "bestcf-lancelot-collected",
    "name": "IP·LancelotRar 采集聚合",
    "category": "dead",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://raw.githubusercontent.com/LancelotRar/best-cf-ips/refs/heads/main/best-cf-ip-collected.txt",
      "https://cdn.jsdelivr.net/gh/LancelotRar/best-cf-ips@main/best-cf-ip-collected.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000,
    "note": "2026-12-13 实测 404"
  },
  {
    "id": "bestcf-lancelot-top20",
    "name": "IP·LancelotRar TOP20",
    "category": "ip",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://raw.githubusercontent.com/LancelotRar/best-cf-ips/refs/heads/main/best-cf-ip-scanned-top20.txt",
      "https://cdn.jsdelivr.net/gh/LancelotRar/best-cf-ips@main/best-cf-ip-scanned-top20.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-lancelot-top50",
    "name": "IP·LancelotRar TOP50",
    "category": "ip",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://raw.githubusercontent.com/LancelotRar/best-cf-ips/refs/heads/main/best-cf-ip-scanned-top50.txt",
      "https://cdn.jsdelivr.net/gh/LancelotRar/best-cf-ips@main/best-cf-ip-scanned-top50.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-lancelot-top100",
    "name": "IP·LancelotRar TOP100",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://raw.githubusercontent.com/LancelotRar/best-cf-ips/refs/heads/main/best-cf-ip-scanned-top100.txt",
      "https://cdn.jsdelivr.net/gh/LancelotRar/best-cf-ips@main/best-cf-ip-scanned-top100.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-lancelot-top200",
    "name": "IP·LancelotRar TOP200",
    "category": "ip",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://raw.githubusercontent.com/LancelotRar/best-cf-ips/refs/heads/main/best-cf-ip-scanned-top200.txt",
      "https://cdn.jsdelivr.net/gh/LancelotRar/best-cf-ips@main/best-cf-ip-scanned-top200.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-lancelot-top400",
    "name": "IP·LancelotRar TOP400",
    "category": "ip",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://raw.githubusercontent.com/LancelotRar/best-cf-ips/refs/heads/main/best-cf-ip-scanned-top400.txt",
      "https://cdn.jsdelivr.net/gh/LancelotRar/best-cf-ips@main/best-cf-ip-scanned-top400.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-joname-ipv4",
    "name": "IP·Joname IPv4",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://raw.githubusercontent.com/joname1/BestCFip/refs/heads/main/ipv4.txt",
      "https://cdn.jsdelivr.net/gh/joname1/BestCFip@main/ipv4.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-joname-ipv6",
    "name": "IP·Joname IPv6",
    "category": "ipv6",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://raw.githubusercontent.com/joname1/BestCFip/refs/heads/main/ipv6.txt",
      "https://cdn.jsdelivr.net/gh/joname1/BestCFip@main/ipv6.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-ahang",
    "name": "IP·Ahang",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://raw.githubusercontent.com/ahang39/router/refs/heads/main/all.txt",
      "https://cdn.jsdelivr.net/gh/ahang39/router@main/all.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-einsitang",
    "name": "IP·Einsitang",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://raw.githubusercontent.com/einsitang/my-fast-cf-ip/refs/heads/master/fastips.txt",
      "https://cdn.jsdelivr.net/gh/einsitang/my-fast-cf-ip@master/fastips.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-hubbylei",
    "name": "IP·Hubbylei",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://raw.githubusercontent.com/hubbylei/bestcf/refs/heads/main/bestcf.txt",
      "https://cdn.jsdelivr.net/gh/hubbylei/bestcf@main/bestcf.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-tc4",
    "name": "IP·天诚4",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://raw.githubusercontent.com/gshtwy/CF-DNS-Clone/refs/heads/main/wetest-cloudflare-v4.txt",
      "https://cdn.jsdelivr.net/gh/gshtwy/CF-DNS-Clone@main/wetest-cloudflare-v4.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-senflare-ip",
    "name": "IP·Senflare 单IP",
    "category": "dead",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://raw.githubusercontent.com/Senflare/Senflare-IP/refs/heads/main/IPlist-Pro.txt",
      "https://cdn.jsdelivr.net/gh/Senflare/Senflare-IP@main/IPlist-Pro.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000,
    "note": "2026-12-13 实测 404"
  },
  {
    "id": "bestcf-senflare-pro",
    "name": "IP·Senflare 带备注",
    "category": "dead",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://raw.githubusercontent.com/Senflare/Senflare-IP/refs/heads/main/Senflare-Pro.txt",
      "https://cdn.jsdelivr.net/gh/Senflare/Senflare-IP@main/Senflare-Pro.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000,
    "note": "2026-12-13 实测 404"
  },
  {
    "id": "bestcf-jiechaocc",
    "name": "IP·JieChaoCC",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://raw.githubusercontent.com/JieChaoCC/cf-ip-auto/refs/heads/main/data/ipapi.txt",
      "https://cdn.jsdelivr.net/gh/JieChaoCC/cf-ip-auto@main/data/ipapi.txt"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-api-all",
    "name": "API·按运营商随机 三网",
    "category": "api",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://090227.pages.dev/bestcf?isp=all&ips=20"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-api-ct",
    "name": "API·按运营商随机 电信",
    "category": "api",
    "isp": "ct",
    "enabled": false,
    "urls": [
      "https://090227.pages.dev/bestcf?isp=ct&ips=50"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-api-cu",
    "name": "API·按运营商随机 联通",
    "category": "api",
    "isp": "cu",
    "enabled": false,
    "urls": [
      "https://090227.pages.dev/bestcf?isp=cu&ips=50"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-api-cmcc",
    "name": "API·按运营商随机 移动",
    "category": "api",
    "isp": "cm",
    "enabled": false,
    "urls": [
      "https://090227.pages.dev/bestcf?isp=cmcc&ips=50"
    ],
    "tags": [
      "cfpilot"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-warp-mini",
    "name": "IP·WARP 通用段迷你",
    "category": "warp",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/WARP/WARP-MINI.txt",
      "https://bestcf.tools12345.com/WARP/WARP-MINI.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/WARP/WARP-MINI.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-warp-mini-443",
    "name": "IP·WARP 迷你 443",
    "category": "warp",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/WARP/WARP-MINI-443.txt",
      "https://bestcf.tools12345.com/WARP/WARP-MINI-443.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/WARP/WARP-MINI-443.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "bestcf-warp-mini-8443",
    "name": "IP·WARP 迷你 8443",
    "category": "warp",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://bestcf.pages.dev/WARP/WARP-MINI-8443.txt",
      "https://bestcf.tools12345.com/WARP/WARP-MINI-8443.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/WARP/WARP-MINI-8443.txt"
    ],
    "tags": [
      "cfpilot",
      "freenodes"
    ],
    "maxEntries": 1000
  },
  {
    "id": "dustinwin-ctcc",
    "name": "IP·DustinWin 电信",
    "category": "ip",
    "isp": "ct",
    "enabled": true,
    "urls": [
      "https://raw.githubusercontent.com/DustinWin/BestCF/bestcf/ctcc-ip.txt",
      "https://cdn.jsdelivr.net/gh/DustinWin/BestCF@bestcf/ctcc-ip.txt",
      "https://github.com/DustinWin/BestCF/releases/download/bestcf/ctcc-ip.txt"
    ],
    "tags": [
      "dustinwin"
    ],
    "maxEntries": 1000
  },
  {
    "id": "dustinwin-cucc",
    "name": "IP·DustinWin 联通",
    "category": "ip",
    "isp": "cu",
    "enabled": true,
    "urls": [
      "https://raw.githubusercontent.com/DustinWin/BestCF/bestcf/cucc-ip.txt",
      "https://cdn.jsdelivr.net/gh/DustinWin/BestCF@bestcf/cucc-ip.txt",
      "https://github.com/DustinWin/BestCF/releases/download/bestcf/cucc-ip.txt"
    ],
    "tags": [
      "dustinwin"
    ],
    "maxEntries": 1000
  },
  {
    "id": "dustinwin-cmcc",
    "name": "IP·DustinWin 移动",
    "category": "ip",
    "isp": "cm",
    "enabled": true,
    "urls": [
      "https://raw.githubusercontent.com/DustinWin/BestCF/bestcf/cmcc-ip.txt",
      "https://cdn.jsdelivr.net/gh/DustinWin/BestCF@bestcf/cmcc-ip.txt",
      "https://github.com/DustinWin/BestCF/releases/download/bestcf/cmcc-ip.txt"
    ],
    "tags": [
      "dustinwin"
    ],
    "maxEntries": 1000
  },
  {
    "id": "dustinwin-bestcf",
    "name": "IP·DustinWin 三网综合",
    "category": "ip",
    "isp": "all",
    "enabled": true,
    "urls": [
      "https://raw.githubusercontent.com/DustinWin/BestCF/bestcf/bestcf-ip.txt",
      "https://cdn.jsdelivr.net/gh/DustinWin/BestCF@bestcf/bestcf-ip.txt",
      "https://github.com/DustinWin/BestCF/releases/download/bestcf/bestcf-ip.txt"
    ],
    "tags": [
      "dustinwin"
    ],
    "maxEntries": 1000
  },
  {
    "id": "dustinwin-domain",
    "name": "域名·DustinWin",
    "category": "domain",
    "isp": "all",
    "enabled": false,
    "urls": [
      "https://raw.githubusercontent.com/DustinWin/BestCF/bestcf/bestcf-domain.txt",
      "https://cdn.jsdelivr.net/gh/DustinWin/BestCF@bestcf/bestcf-domain.txt",
      "https://github.com/DustinWin/BestCF/releases/download/bestcf/bestcf-domain.txt"
    ],
    "tags": [
      "dustinwin"
    ],
    "maxEntries": 1000
  },
  {
    "id": "byjoey-kix", "name": "IP·byJoey KIX 大阪", "category": "ip", "isp": "all", "enabled": false,
    "urls": ["https://raw.githubusercontent.com/byJoey/cfnew-ipdb/main/colo/KIX.txt"],
    "tags": ["jpkr", "byjoey"], "maxEntries": 60,
    "note": "按 colo 分文件、日本视角静态快照；日韩池启用时限量接入"
  },
  {
    "id": "byjoey-nrt", "name": "IP·byJoey NRT 东京", "category": "ip", "isp": "all", "enabled": false,
    "urls": ["https://raw.githubusercontent.com/byJoey/cfnew-ipdb/main/colo/NRT.txt"],
    "tags": ["jpkr", "byjoey"], "maxEntries": 60,
    "note": "按 colo 分文件、日本视角静态快照；日韩池启用时限量接入"
  },
  {
    "id": "byjoey-icn", "name": "IP·byJoey ICN 首尔", "category": "ip", "isp": "all", "enabled": false,
    "urls": ["https://raw.githubusercontent.com/byJoey/cfnew-ipdb/main/colo/ICN.txt"],
    "tags": ["jpkr", "byjoey"], "maxEntries": 100,
    "note": "按 colo 分文件、日本视角静态快照；日韩池启用时限量接入"
  },
  {
    "id": "byjoey-tpe", "name": "IP·byJoey TPE 台北", "category": "ip", "isp": "all", "enabled": false,
    "urls": ["https://raw.githubusercontent.com/byJoey/cfnew-ipdb/main/colo/TPE.txt"],
    "tags": ["jpkr", "byjoey"], "maxEntries": 100,
    "note": "按 colo 分文件、日本视角静态快照；日韩池启用时限量接入"
  },
  {
    "id": "vps789-ip", "name": "IP·VPS789 国内监测", "category": "ip", "isp": "all", "enabled": true,
    "kind": "vps789", "remarks": "ip", "urls": [],
    "tags": ["vps789"], "maxEntries": 200,
    "note": "VPS789 三网 30 分钟监测 IP 版（92 条），本身是 IP 直接并入 ipv4 池"
  },
  {
    "id": "vps789-domain", "name": "域名·VPS789 国内监测", "category": "domain", "isp": "all", "enabled": false,
    "kind": "vps789", "remarks": "domain",
    "urls": [
      "https://bestcf.pages.dev/vps789/top100.txt",
      "https://bestcf.tools12345.com/vps789/top100.txt",
      "https://raw.githubusercontent.com/free-nodes/bestcf/main/vps789/top100.txt"
    ],
    "tags": ["vps789"], "maxEntries": 300,
    "note": "域名版只透传不解析（分线路解析，服务端解析是 Vercel 线路 IP）；电信路由含日或低延迟低丢包，逆向接口失败回落 top100 镜像"
  }
];
