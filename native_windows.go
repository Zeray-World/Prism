package main

import (
	"fmt"
	"golang.org/x/sys/windows"
	"golang.org/x/sys/windows/registry"
	"os"
	"path/filepath"
	"strings"
	"unsafe"
)

func folders(home string) []folder {
	fs := []folder{{"用户主目录", home, false}, {"临时目录", os.TempDir(), false}, {"系统目录", os.Getenv("SystemRoot"), false}}
	for _, k := range []struct {
		label string
		id    *windows.KNOWNFOLDERID
	}{
		{"桌面", windows.FOLDERID_Desktop}, {"下载", windows.FOLDERID_Downloads}, {"文档", windows.FOLDERID_Documents}, {"图片", windows.FOLDERID_Pictures}, {"音乐", windows.FOLDERID_Music}, {"视频", windows.FOLDERID_Videos}, {"应用数据", windows.FOLDERID_LocalAppData}, {"程序目录", windows.FOLDERID_ProgramFiles},
	} {
		path, _ := windows.KnownFolderPath(k.id, 0x4000) // KF_FLAG_DONT_VERIFY
		fs = append(fs, folder{k.label, path, false})
	}
	return fs
}
func checkFolder(g *group, f folder) {
	vol := filepath.VolumeName(f.path)
	drive, _ := windows.UTF16PtrFromString(vol + "\\")
	if vol == "" || strings.HasPrefix(vol, "\\") || windows.GetDriveType(drive) != windows.DRIVE_FIXED {
		g.unavailable(f.label, "未检查", "路径不可用或不在固定本地磁盘上。")
		return
	}
	p, e := windows.UTF16PtrFromString(f.path)
	if e != nil {
		return
	}
	attr, e := windows.GetFileAttributes(p)
	if e != nil || attr&windows.FILE_ATTRIBUTE_DIRECTORY == 0 || attr&windows.FILE_ATTRIBUTE_REPARSE_POINT != 0 {
		g.unavailable(f.label, "未核实", "非普通本地目录、重解析点或无法查询。")
		return
	}
	var allowed []string
	for _, op := range []struct {
		mask uint32
		name string
	}{{1, "列出名称"}, {2, "新建文件"}, {4, "新建子目录"}} {
		h, err := windows.CreateFile(p, op.mask, windows.FILE_SHARE_READ|windows.FILE_SHARE_WRITE|windows.FILE_SHARE_DELETE, nil, windows.OPEN_EXISTING, windows.FILE_FLAG_BACKUP_SEMANTICS, 0)
		if err == nil {
			windows.CloseHandle(h)
			allowed = append(allowed, op.name)
		}
	}
	if len(allowed) == 0 {
		g.unavailable(f.label, "未获目录句柄", "访问令牌或系统策略未允许本次打开。")
		return
	}
	g.add(f.label, strings.Join(allowed, "、"), "以当前令牌请求目录句柄后立即关闭。未创建文件或枚举目录，子项权限可能不同。")
}
func locale() (string, string) {
	var buf [85]uint16
	windows.NewLazySystemDLL("kernel32.dll").NewProc("GetUserDefaultLocaleName").Call(uintptr(unsafe.Pointer(&buf[0])), 85)
	return windows.UTF16ToString(buf[:]), "GetUserDefaultLocaleName · 用户区域格式设置"
}
func displayLanguage() (string, string) {
	const source = "Windows GetUserDefaultUILanguage · 当前用户的界面语言，单独于日期、数字的区域格式。"
	kernel := windows.NewLazySystemDLL("kernel32.dll")
	id, _, _ := kernel.NewProc("GetUserDefaultUILanguage").Call()
	var name [85]uint16
	if id == 0 || id == 0x1000 {
		return "", source
	}
	count, _, _ := kernel.NewProc("LCIDToLocaleName").Call(id, uintptr(unsafe.Pointer(&name[0])), uintptr(len(name)), 0)
	if count == 0 {
		return "", source
	}
	return windows.UTF16ToString(name[:]), source
}
func identity(g *group) {
	level := "未提升"
	token := windows.GetCurrentProcessToken()
	if token.IsElevated() {
		level = "已提升"
	}
	g.add("进程令牌", level, "TokenElevation，检测无需管理员权限。")
	if u, err := token.GetTokenUser(); err == nil {
		g.sensitive("当前用户 SID", u.User.Sid.String(), "当前进程令牌中的安全标识符")
	}
	if gr, err := token.GetTokenGroups(); err == nil {
		g.add("令牌组数量", fmt.Sprint(gr.GroupCount), "仅返回数量，不查询组成员。")
	}
}
func extraNetwork(g *group) {
	k, e := registry.OpenKey(registry.CURRENT_USER, `Software\Microsoft\Windows\CurrentVersion\Internet Settings`, registry.QUERY_VALUE)
	if e != nil {
		return
	}
	defer k.Close()
	if n, _, err := k.GetIntegerValue("ProxyEnable"); err == nil {
		value := "关闭"
		if n != 0 {
			value = "启用"
		}
		g.add("系统手动代理", value, "当前用户 WinINet 设置。未检查 PAC，应用可能使用自己的网络设置。")
	}
}
func extraHardware(g *group) {
	displayAdapters(g)
	measure := windows.NewLazySystemDLL("user32.dll").NewProc("GetSystemMetrics")
	w, _, _ := measure.Call(0)
	h, _, _ := measure.Call(1)
	n, _, _ := measure.Call(80)
	if w > 0 && h > 0 {
		g.add("主屏幕尺寸", fmt.Sprintf("%d × %d", w, h), "GetSystemMetrics，可能受 DPI 缩放影响。")
	}
	if n > 0 {
		g.add("显示器数量", fmt.Sprint(n), "桌面会话可见的监视器")
	}
	k, e := registry.OpenKey(registry.LOCAL_MACHINE, `HARDWARE\DESCRIPTION\System\BIOS`, registry.QUERY_VALUE)
	if e != nil {
		return
	}
	defer k.Close()
	for _, p := range [][2]string{{"设备厂商", "SystemManufacturer"}, {"设备型号", "SystemProductName"}, {"固件版本", "BIOSVersion"}} {
		if v, _, e := k.GetStringValue(p[1]); e == nil {
			g.add(p[0], v, "Windows 硬件注册表，未读取序列号。")
		}
	}
}

// Only retain the display description. Never return device IDs or registry paths.
func displayAdapters(g *group) {
	type device struct {
		Size        uint32
		Name        [32]uint16
		Description [128]uint16
		Flags       uint32
		ID, Key     [128]uint16
	}
	enum := windows.NewLazySystemDLL("user32.dll").NewProc("EnumDisplayDevicesW")
	seen := map[string]bool{}
	for i := uintptr(0); i < 64; i++ {
		var d device
		d.Size = uint32(unsafe.Sizeof(d))
		ok, _, _ := enum.Call(0, i, uintptr(unsafe.Pointer(&d)), 0)
		if ok == 0 {
			break
		}
		desc := windows.UTF16ToString(d.Description[:])
		if desc != "" && !seen[desc] && d.Flags&1 != 0 {
			seen[desc] = true
			g.add(fmt.Sprintf("显示适配器 %d", len(seen)), desc, "EnumDisplayDevices · 已连接到桌面的适配器名称，不含设备标识。")
		}
	}
}

func lookupVolume() (string, bool) {
	v := filepath.VolumeName(os.Getenv("SystemRoot"))
	drive, _ := windows.UTF16PtrFromString(v + "\\")
	return v + "\\", len(v) == 2 && windows.GetDriveType(drive) == windows.DRIVE_FIXED
}

// Query user overrides for the actual formatting preferences. Do not infer them from a locale name.
func formatPreferences(g *group) {
	if key, err := registry.OpenKey(registry.LOCAL_MACHINE, `SYSTEM\CurrentControlSet\Control\TimeZoneInformation`, registry.QUERY_VALUE); err == nil {
		if name, _, err := key.GetStringValue("TimeZoneKeyName"); err == nil && name != "" {
			g.add("时区标识", name, "Windows 时区名称，按 Unicode CLDR 对照，可能对应多个地区。")
		}
		key.Close()
	}
	get := windows.NewLazySystemDLL("kernel32.dll").NewProc("GetLocaleInfoEx")
	for _, opt := range []struct {
		label   string
		id      uintptr
		options map[string]string
	}{
		{"日期顺序", 0x21, map[string]string{"0": "月日年", "1": "日月年", "2": "年月日"}},
		{"时钟制式", 0x23, map[string]string{"0": "12 小时", "1": "24 小时"}},
		{"小数分隔符", 0x0e, nil}, {"千位分隔符", 0x0f, nil},
		{"每周第一天", 0x100c, map[string]string{"0": "周一", "1": "周二", "2": "周三", "3": "周四", "4": "周五", "5": "周六", "6": "周日"}},
		{"货币代码", 0x15, nil},
	} {
		var buf [96]uint16
		n, _, _ := get.Call(0, opt.id, uintptr(unsafe.Pointer(&buf[0])), uintptr(len(buf)))
		if n == 0 {
			continue
		}
		value := windows.UTF16ToString(buf[:])
		if opt.options != nil {
			value = opt.options[value]
		}
		if value != "" {
			g.add(opt.label, value, "Windows GetLocaleInfoEx · 当前用户的区域格式偏好，可能经过个人调整。")
		}
	}
}
