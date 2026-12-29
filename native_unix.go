//go:build linux || darwin

package main

import (
	"context"
	"fmt"
	"golang.org/x/sys/unix"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"runtime"
	"strings"
	"time"
)

func folders(home string) []folder {
	fs := []folder{{"系统根目录", "/", false}, {"临时目录", os.TempDir(), false}}
	if home != "" {
		fs = append(fs, folder{"用户主目录", home, false})
		for _, p := range [][2]string{{"桌面", "Desktop"}, {"下载", "Downloads"}, {"文稿", "Documents"}, {"图片", "Pictures"}, {"音乐", "Music"}, {"视频", "Videos"}} {
			if runtime.GOOS == "darwin" && p[1] == "Videos" {
				p[1] = "Movies"
			}
			fs = append(fs, folder{p[0], filepath.Join(home, p[1]), runtime.GOOS == "darwin"})
		}
	}
	return fs
}
func checkFolder(g *group, f folder) {
	if f.protected {
		g.auth(f.label, "依赖系统隐私授权", "macOS 可能弹出隐私授权提示，为保持静默，未探测此目录。")
		return
	}
	info, err := os.Lstat(f.path)
	if err != nil || !info.IsDir() {
		g.unavailable(f.label, "未核实", "默认路径不存在、为链接或无法查询，不代表系统禁止访问。")
		return
	}
	var p []string
	if unix.Access(f.path, unix.R_OK) == nil {
		p = append(p, "列出名称")
	}
	if unix.Access(f.path, unix.X_OK) == nil {
		p = append(p, "进入")
		if unix.Access(f.path, unix.W_OK) == nil {
			p = append(p, "写入")
		}
	}
	if len(p) == 0 {
		g.unavailable(f.label, "未获访问权限", "access(2) 未返回可列出或进入权限。")
		return
	}
	g.add(f.label, strings.Join(p, "、"), "access(2) 检查默认目录的访问位。未列出文件、试写或核验子项 ACL。")
}
func macPreference(key string) string {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()
	b, err := exec.CommandContext(ctx, "/usr/bin/defaults", "read", "-g", key).Output()
	if err != nil {
		return ""
	}
	return strings.TrimSpace(string(b))
}
func displayLanguage() (string, string) {
	if runtime.GOOS == "darwin" {
		v := strings.Trim(macPreference("AppleLanguages"), "() \n\t")
		first, _, _ := strings.Cut(v, ",")
		return strings.Trim(strings.TrimSpace(first), "\""), "macOS AppleLanguages · 只取首选界面语言。"
	}
	for _, k := range []string{"LANGUAGE", "LC_ALL", "LC_MESSAGES", "LANG"} {
		if v := os.Getenv(k); v != "" {
			first, _, _ := strings.Cut(v, ":")
			return first, "进程语言变量 " + k + "，只反映应用语言偏好，桌面界面可能不同。"
		}
	}
	return "", "未获取应用语言偏好。"
}
func locale() (string, string) {
	if runtime.GOOS == "darwin" {
		return macPreference("AppleLocale"), "macOS AppleLocale · 系统的区域格式。"
	}
	for _, k := range []string{"LC_ALL", "LC_TIME", "LANG"} {
		if v := os.Getenv(k); v != "" {
			return v, "进程环境 " + k + "，不一定是图形界面的语言。"
		}
	}
	return "", "缺少语言环境变量"
}
func identity(g *group) {
	g.sensitive("有效用户 ID", fmt.Sprint(os.Geteuid()), "当前进程的 EUID")
	g.sensitive("有效组 ID", fmt.Sprint(os.Getegid()), "当前进程的 EGID")
	if ids, e := os.Getgroups(); e == nil {
		g.add("附加组数量", fmt.Sprint(len(ids)), "仅统计数量，不返回组名。")
	}
	level := "非 root"
	if os.Geteuid() == 0 {
		level = "root"
	}
	g.add("进程身份", level, "容器、沙箱和系统策略仍可能限制进程。")
}
func extraHardware(g *group) {
	if runtime.GOOS == "linux" {
		for _, f := range [][2]string{{"设备厂商", "sys_vendor"}, {"设备型号", "product_name"}, {"固件版本", "bios_version"}} {
			if b, e := os.ReadFile("/sys/class/dmi/id/" + f[1]); e == nil {
				g.add(f[0], strings.TrimSpace(string(b)), "Linux DMI 公开元数据，未读取设备序列号。")
			}
		}
	}
}
func extraNetwork(g *group) {}

func lookupVolume() (string, bool) { return "/", true }

func formatPreferences(g *group) {
	zone := os.Getenv("TZ")
	if zone == "" {
		if target, err := os.Readlink("/etc/localtime"); err == nil {
			_, zone, _ = strings.Cut(target, "zoneinfo/")
		}
	}
	if strings.Contains(zone, "/") && !strings.ContainsAny(zone, ":. ") && !strings.HasPrefix(zone, "/") && !strings.Contains(zone, "//") {
		if _, err := time.LoadLocation(zone); err == nil {
			g.add("时区标识", zone, "系统时区设置，未读取定位信息。")
		}
	}
	if runtime.GOOS == "darwin" {
		if macPreference("AppleICUForce24HourTime") == "1" {
			g.add("时钟制式", "24 小时", "AppleICUForce24HourTime · 已明确选择 24 小时制。")
		}
		return
	}
	ctx, cancel := context.WithTimeout(context.Background(), time.Second)
	defer cancel()
	cmd := exec.CommandContext(ctx, "/usr/bin/locale", "-k", "decimal_point", "thousands_sep", "d_fmt", "t_fmt", "int_curr_symbol")
	var warnings strings.Builder
	cmd.Stderr = &warnings
	b, err := cmd.Output()
	if err != nil || warnings.Len() > 0 {
		return
	} // Invalid locales may silently fall back to C.
	for _, line := range strings.Split(string(b), "\n") {
		key, v, _ := strings.Cut(line, "=")
		v = strings.Trim(strings.TrimSpace(v), "\"")
		label := map[string]string{"decimal_point": "小数分隔符", "thousands_sep": "千位分隔符", "d_fmt": "日期顺序", "t_fmt": "时钟制式", "int_curr_symbol": "货币代码"}[key]
		switch key {
		case "int_curr_symbol":
			v = strings.TrimSpace(v)
		case "d_fmt":
			parts := regexp.MustCompile("%[EO]?([YymbBhdDe])").FindAllStringSubmatch(v, -1)
			v = ""
			for _, part := range parts {
				v += map[string]string{"Y": "年", "y": "年", "m": "月", "b": "月", "B": "月", "h": "月", "d": "日", "e": "日", "D": "月日年"}[part[1]]
			}
			if len([]rune(v)) != 3 {
				continue
			}
		case "t_fmt":
			if strings.Contains(v, "%H") || strings.Contains(v, "%T") || strings.Contains(v, "%k") {
				v = "24 小时"
			} else if strings.Contains(v, "%I") || strings.Contains(v, "%r") || strings.Contains(v, "%l") {
				v = "12 小时"
			} else {
				continue
			}
		}
		if v != "" && label != "" {
			g.add(label, v, "Linux locale · 当前进程采用的格式，可能与图形桌面不同。")
		}
	}
}
