package main

import (
	"fmt"
	"github.com/shirou/gopsutil/v4/cpu"
	"github.com/shirou/gopsutil/v4/disk"
	"github.com/shirou/gopsutil/v4/host"
	"github.com/shirou/gopsutil/v4/mem"
	"net"
	"os"
	"regexp"
	"runtime"
	"slices"
	"strings"
	"time"
)

type item struct {
	Label   string `json:"label"`
	Value   string `json:"value"`
	Detail  string `json:"detail"`
	State   string `json:"state"`
	Private bool   `json:"private,omitempty"`
}
type group struct {
	ID      string `json:"id"`
	Title   string `json:"title"`
	Icon    string `json:"icon"`
	Summary string `json:"summary"`
	Items   []item `json:"items"`
}

func (g *group) add(key, val, src string) {
	s := "r"
	if val == "" {
		s = "x"
		val = "未获取"
	}
	g.Items = append(g.Items, item{key, val, src, s, false})
}
func (g *group) sensitive(key, val, src string) {
	g.add(key, val, src)
	g.Items[len(g.Items)-1].Private = true
}
func (g *group) unavailable(key, val, src string) {
	g.Items = append(g.Items, item{key, val, src, "x", false})
}
func (g *group) auth(key, val, src string) {
	g.Items = append(g.Items, item{key, val, src, "a", false})
}
func join(a ...string) string {
	return strings.Join(slices.DeleteFunc(a, func(s string) bool { return s == "" }), "  ·  ")
}
func size(n uint64) string { return fmt.Sprintf("%.1f GiB", float64(n)/(1<<30)) }
func architecture(s string) string {
	switch s {
	case "amd64", "x86_64", "x64":
		return "x86_64"
	case "aarch64", "arm64":
		return "ARM64"
	}
	return s
}
func scan() []group {
	sys := group{ID: "system", Title: "操作系统", Icon: "monitor"}
	platform, _, version, _ := host.PlatformInformation()
	osName := map[string]string{"darwin": "macOS", "windows": "Windows", "linux": "Linux"}[runtime.GOOS]
	if strings.TrimSpace(platform) != "" && runtime.GOOS != "darwin" {
		osName = strings.TrimSpace(platform)
	}
	if runtime.GOOS == "linux" && osName != "Linux" {
		osName = strings.ToUpper(osName[:1]) + osName[1:] + " Linux"
	}
	arch, _ := host.KernelArch()
	sys.Summary = join(strings.TrimSpace(osName+" "+version), architecture(arch))
	sys.add("系统名称", osName, "系统版本接口 / 发行版标识")
	sys.add("系统版本", version, "系统报告值，容器内可能仅反映其用户空间。")
	kernel, _ := host.KernelVersion()
	sys.add("内核版本", kernel, "系统内核版本接口")
	sys.add("内核架构", architecture(arch), "系统报告的处理器架构")
	sys.add("应用架构", architecture(runtime.GOARCH), "本次运行的二进制架构，可能与宿主不同。")
	name, _ := os.Hostname()
	sys.sensitive("主机名", name, "系统主机名接口，可能包含个人标识。")
	if up, err := host.Uptime(); err == nil {
		sys.add("开机时长", fmt.Sprintf("%d 天 %d 小时 %d 分钟", up/86400, up/3600%24, up/60%60), "系统报告的运行时间，非本次用户登录时长。")
	}

	hw := group{ID: "hardware", Title: "硬件与存储", Icon: "cpu"}
	model := ""
	if data, err := cpu.Info(); err == nil && len(data) > 0 {
		c := data[0]
		model = strings.TrimSpace(c.ModelName)
		hw.add("处理器型号", model, "系统 CPU 信息，虚拟机中可能是虚拟型号。")
		hw.add("处理器厂商", c.VendorID, "首个逻辑处理器报告值")
		if len(c.Flags) > 0 {
			hw.add("指令集特性", strings.Join(c.Flags, ", "), "首个逻辑处理器声明支持的特性")
		}
	}
	if c, err := cpu.Counts(false); err == nil && c > 0 {
		hw.add("物理核心", fmt.Sprint(c), "系统拓扑推算，虚拟化和容器会影响结果。")
	}
	hw.add("逻辑处理器", fmt.Sprint(runtime.NumCPU()), "启动时本进程可见的逻辑 CPU 数量")
	var ram string
	if m, err := mem.VirtualMemory(); err == nil {
		ram = size(m.Total)
		hw.add("物理内存", ram, "系统报告总量，未扣除容器配额。")
		hw.add("可用内存", size(m.Available), "检测时的系统估算值")
	}
	if m, err := mem.SwapMemory(); err == nil {
		hw.add("交换空间", size(m.Total), "系统报告的交换区或页面文件总量")
	}
	home, _ := os.UserHomeDir()
	if volume, local := lookupVolume(); local {
		if d, err := disk.Usage(volume); err == nil {
			hw.add("卷总容量", size(d.Total), "Windows 系统盘或 Unix 根文件系统，未遍历文件。")
			hw.add("卷可用空间", size(d.Free), "文件系统空间接口，可能受配额影响。")
		}
	}
	extraHardware(&hw)
	hw.Summary = join(model, fmt.Sprintf("%d 线程", runtime.NumCPU()), ram)
	nets := networkInfo()
	files := group{ID: "files", Title: "文件访问范围", Icon: "folder-key", Summary: "常用目录的读取与写入权限"}
	for _, f := range folders(home) {
		checkFolder(&files, f)
	}
	region := group{ID: "locale", Title: "语言与时区", Icon: "languages"}
	lang, source := locale()
	now := time.Now()
	zone, _ := now.Zone()
	offset := now.Format("-07:00")
	region.Summary = join(lang, "UTC"+offset)
	region.add("系统区域设置", lang, source)
	display, displaySource := displayLanguage()
	region.add("界面语言", display, displaySource)
	formatPreferences(&region)
	region.add("时区名称", zone, "当前系统提供的时区名称或缩写，缩写可能对应多个地区。")
	region.add("UTC 偏移", "UTC"+offset, "实际偏移随夏令时变化，多个地区可能共享。")
	region.add("本地日期", now.Format("2006-01-02"), "系统时钟，无法据此验证所在地。")
	account := group{ID: "access", Title: "身份与权限", Icon: "shield-check", Summary: "运行身份、系统权限与应用边界"}
	identity(&account)
	account.auth("要求交互确认的系统操作", "依赖系统授权", "能力边界说明。仅指需要用户额外确认的操作，未修改任何系统设置。")
	account.auth("受保护的密钥库条目", "依赖条目授权", "仅指配置了用户确认或应用授权的条目。未调用密钥库。")
	account.unavailable("远端账户内部记录", "无本地接口", "本地权限无法直接读取平台服务器上的风控和登录记录。")
	account.unavailable("未挂载的加密卷内容", "无明文访问", "能力边界说明，未检查或搜索任何加密卷。")
	return []group{sys, hw, nets, files, region, account}
}

var tunnelName = regexp.MustCompile(`(?i)^(utun|tun|tap|wg)[0-9]+$|wireguard|wintun`)

func networkInfo() group {
	g := group{ID: "network", Title: "本地网络", Icon: "network"}
	list, err := net.Interfaces()
	if err != nil {
		g.unavailable("网络接口", "查询失败", "操作系统未返回网卡列表。")
	} else {
		up, tunnel := 0, 0
		for _, i := range list {
			if i.Flags&net.FlagUp != 0 {
				up++
				if tunnelName.MatchString(i.Name) {
					tunnel++
				}
			}
		}
		g.Summary = fmt.Sprintf("%d 个网络接口  ·  %d 个已启用", len(list), up)
		g.add("网络接口", fmt.Sprintf("%d 个", len(list)), "包含虚拟和回环接口，无外部请求。")
		g.add("隧道接口线索", fmt.Sprintf("%d 个名称匹配", tunnel), "按已启用接口名称（如 utun、tun、wg）推测。系统服务也会创建隧道，不能据此确认 VPN，零匹配也不能排除。")
		for n, i := range list {
			p := fmt.Sprintf("接口 %d · ", n+1)
			g.sensitive(p+"名称", i.Name, "操作系统返回的接口标识")
			g.add(p+"状态", fmt.Sprintf("%s · MTU %d", i.Flags.String(), i.MTU), "接口启用不代表可以连接互联网。")
			if len(i.HardwareAddr) > 0 {
				g.sensitive(p+"MAC", i.HardwareAddr.String(), "接口链路地址，可能随机化或由虚拟设备生成。")
			}
			if addrs, e := i.Addrs(); e == nil {
				for j, a := range addrs {
					g.sensitive(fmt.Sprintf("%s地址 %d", p, j+1), a.String(), "接口 IP 与网络前缀，区别于公网出口地址。")
				}
			}
		}
	}
	var vars []string
	for _, k := range []string{"HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "NO_PROXY"} {
		if os.Getenv(k) != "" || os.Getenv(strings.ToLower(k)) != "" {
			vars = append(vars, k)
		}
	}
	status := "未发现非空设置"
	if len(vars) > 0 {
		status = strings.Join(vars, "、")
	}
	g.add("代理环境变量", status, "只显示变量名，不显示值。NO_PROXY 表示例外，存在配置不证明请求经过代理。")
	extraNetwork(&g)
	return g
}

type folder struct {
	label, path string
	protected   bool
}
