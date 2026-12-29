package main

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestPageIsolation(t *testing.T) {
	const (
		desk   = "127.0.0.1:43001"
		web    = "127.0.0.1:43002"
		secret = "test-secret"
	)
	for _, c := range []struct{ host, other, key string }{{desk, web, secret}, {web, desk, ""}} {
		h := handler(c.host, c.other, c.key)
		call := func(method, path, origin, key string) *httptest.ResponseRecorder {
			r := httptest.NewRequest(method, "http://"+c.host+path, nil)
			r.Header.Set("Origin", "http://"+origin)
			r.Header.Set("X-Prism", key)
			rec := httptest.NewRecorder()
			h.ServeHTTP(rec, r)
			return rec
		}
		resp := call("GET", "/", "", "")
		html := resp.Body.String()
		if resp.Code != 200 || strings.Contains(html, secret) || !strings.Contains(html, "http://"+c.other+"/") {
			t.Fatal("invalid page configuration")
		}
		if c.key == "" && (strings.Contains(html, "X-Prism") || strings.Contains(html, "localAPI") || strings.Contains(html, "sessionStorage")) {
			t.Fatal("native code in browser bundle")
		}
		probe := call("GET", "/compare", "", "")
		if c.key == "" {
			if probe.Code != 200 || strings.Contains(probe.Body.String(), "localAPI") || strings.Contains(probe.Body.String(), "X-Prism") || !strings.Contains(probe.Header().Get("Content-Security-Policy"), "frame-ancestors http://"+desk) {
				t.Fatal("browser comparison document must be isolated")
			}
		} else if probe.Code != 404 {
			t.Fatal("browser collector is not served on desktop")
		}
		for _, route := range []string{"/network", "/scan"} {
			for _, v := range []struct{ method, origin, key string }{{"POST", web, secret}, {"POST", desk, ""}, {"GET", desk, secret}} {
				if call(v.method, route, v.origin, v.key).Code < 400 {
					t.Fatal("accepted forbidden request")
				}
			}
			if c.key == "" && call("POST", route, desk, secret).Code != 404 {
				t.Fatal("web endpoint exposed")
			}
		}
		if c.key != "" && call("POST", "/scan", desk, secret).Code != 200 {
			t.Fatal("native scan unavailable")
		}
	}
}
func TestPrivacyScope(t *testing.T) {
	dir := t.TempDir()
	canary := "never-reveal-this"
	if err := os.WriteFile(filepath.Join(dir, canary), []byte(canary), 0600); err != nil {
		t.Fatal(err)
	}
	g := group{}
	checkFolder(&g, folder{"test", dir, false})
	if len(g.Items) != 1 || strings.Contains(g.Items[0].Value, canary) || strings.Contains(g.Items[0].Value, dir) {
		t.Fatal("unexpected directory output")
	}
	t.Setenv("HTTPS_PROXY", canary)
	for _, g := range scan() {
		for _, i := range g.Items {
			if strings.Contains(i.Value, canary) {
				t.Fatal("proxy settings exposed")
			}
			if i.State != "r" && i.State != "a" && i.State != "x" {
				t.Fatal("invalid state")
			}
			if (i.Label == "主机名" || strings.HasSuffix(i.Label, "MAC")) && !i.Private {
				t.Fatal("device identifier should be masked")
			}
		}
	}
}
func TestNetworkSchema(t *testing.T) {
	// The provider also includes a number in risk. Only the booleans we use should be forwarded.
	old := http.DefaultTransport
	defer func() { http.DefaultTransport = old }()
	http.DefaultTransport = offlineTransport{}
	req := httptest.NewRequest("POST", "http://localhost/network", nil)
	resp := httptest.NewRecorder()
	exitIP(resp, req)
	if resp.Code != 200 || !strings.Contains(resp.Body.String(), `"is_proxy":false`) || strings.Contains(resp.Body.String(), "risk_score") || strings.Contains(resp.Body.String(), "zipcode") {
		t.Fatal("unexpected IP response")
	}
}

type offlineTransport struct{}

func (offlineTransport) RoundTrip(r *http.Request) (*http.Response, error) {
	w := httptest.NewRecorder()
	w.WriteString(`{"ip":"192.0.2.1","risk":{"is_proxy":false,"risk_score":12},"location":{"zipcode":"00000"}}`)
	return w.Result(), nil
}
