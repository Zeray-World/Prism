// The two top-level pages deliberately have different origins, policies and programs.
package main

import (
	"crypto/rand"
	"crypto/subtle"
	_ "embed"
	"encoding/base64"
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	"runtime"
	"strings"
	"time"
)

//go:embed ui/desktop.html
var desktopPage string

//go:embed ui/browser.html
var browserPage string

//go:embed ui/probe.html
var browserProbe string

const provider = "https://api.ipquery.io/?format=json"

func exitIP(w http.ResponseWriter, r *http.Request) {
	client := http.Client{Timeout: 9 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	req, _ := http.NewRequestWithContext(r.Context(), http.MethodGet, provider, nil)
	req.Header.Set("User-Agent", "Prism/1.0")
	req.Header.Set("Cache-Control", "no-cache")
	res, err := client.Do(req)
	if err != nil {
		http.Error(w, "lookup failed", 502)
		return
	}
	defer res.Body.Close()
	if res.StatusCode != 200 {
		http.Error(w, "provider unavailable", 502)
		return
	}
	b, err := io.ReadAll(io.LimitReader(res.Body, 65536))
	var result struct {
		IP  string `json:"ip"`
		ISP struct {
			ASN string `json:"asn"`
			ISP string `json:"isp"`
			Org string `json:"org"`
		} `json:"isp"`
		Location struct {
			CountryCode string `json:"country_code"`
		} `json:"location"`
		Risk struct {
			VPN        *bool `json:"is_vpn"`
			Proxy      *bool `json:"is_proxy"`
			Tor        *bool `json:"is_tor"`
			Mobile     *bool `json:"is_mobile"`
			Datacenter *bool `json:"is_datacenter"`
		} `json:"risk"`
	}
	if err != nil || json.Unmarshal(b, &result) != nil || net.ParseIP(result.IP) == nil {
		http.Error(w, "invalid response", 502)
		return
	}
	json.NewEncoder(w).Encode(result)
}

func handler(hostname, other, key string) http.Handler {
	page, policy := browserPage, "https://api.ipquery.io"
	if key != "" {
		page, policy = desktopPage, "'self'"
	}
	page = strings.ReplaceAll(page, "__OTHER_ORIGIN__", "http://"+other+"/")
	probe := strings.ReplaceAll(browserProbe, "__OTHER_ORIGIN__", "http://"+other+"/")
	framePolicy := "frame-ancestors 'none'"
	if key != "" {
		framePolicy += "; frame-src http://" + other
	}
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("Referrer-Policy", "no-referrer")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Cross-Origin-Opener-Policy", "same-origin")
		w.Header().Set("Cross-Origin-Resource-Policy", "same-origin")
		framing := framePolicy
		isProbe := key == "" && r.URL.Path == "/compare" && r.Method == http.MethodGet
		if isProbe {
			framing = "frame-ancestors http://" + other
		}
		w.Header().Set("Content-Security-Policy", "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src "+policy+"; "+framing+"; base-uri 'none'; form-action 'none'")
		if r.Host != hostname {
			http.Error(w, "invalid host", 403)
			return
		}
		if isProbe {
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			io.WriteString(w, probe)
			return
		}
		if r.URL.Path == "/" && r.Method == "GET" {
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			io.WriteString(w, page)
			return
		}
		if key == "" || (r.URL.Path != "/scan" && r.URL.Path != "/network") {
			http.NotFound(w, r)
			return
		}
		if r.Method != "POST" || r.Header.Get("Origin") != "http://"+hostname || subtle.ConstantTimeCompare([]byte(r.Header.Get("X-Prism")), []byte(key)) != 1 {
			http.Error(w, "invalid session", 403)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		if r.URL.Path == "/network" {
			exitIP(w, r)
			return
		}
		json.NewEncoder(w).Encode(scan())
	})
}

func listen() net.Listener {
	l, err := net.Listen("tcp4", "127.0.0.1:0")
	if err != nil {
		fmt.Println("无法启动本地服务", err)
		os.Exit(1)
	}
	return l
}
func serve(l net.Listener, h http.Handler) {
	s := http.Server{Handler: h, ReadHeaderTimeout: 4 * time.Second, IdleTimeout: 30 * time.Second, WriteTimeout: 25 * time.Second, MaxHeaderBytes: 16384}
	if err := s.Serve(l); err != nil {
		fmt.Println(err)
		os.Exit(1)
	}
}
func main() {
	noOpen := flag.Bool("no-open", false, "print the local URL without starting a browser")
	flag.Parse()
	token := make([]byte, 32)
	if _, err := rand.Read(token); err != nil {
		panic(err)
	}
	key := base64.RawURLEncoding.EncodeToString(token)
	desk, web := listen(), listen()
	d, b := desk.Addr().String(), web.Addr().String()
	link := "http://" + d + "/#" + key
	fmt.Println("Prism  ·  本地隐私检测\n请保留此窗口，关闭窗口或按 Ctrl+C 停止服务。\n如未自动打开，请在本机浏览器打开以下私密链接，请勿分享。\n" + link)
	go serve(web, handler(b, d, ""))
	if !*noOpen {
		var cmd *exec.Cmd
		switch runtime.GOOS {
		case "windows":
			cmd = exec.Command("rundll32.exe", "url.dll,FileProtocolHandler", link)
		case "darwin":
			cmd = exec.Command("/usr/bin/open", link)
		default:
			cmd = exec.Command("xdg-open", link)
		}
		go cmd.Run()
	}
	serve(desk, handler(d, b, key))
}
