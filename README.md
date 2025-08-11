# Blockcheck

🛰️ Quick tool to see if you can reach common IPs, resolve DNS, and load popular sites — Test country blockages and VPNs.

Perform a fast series of checks from your current network to help you understand whether common web stuff is reachable and how fast (ping, DNS, popular news and social websites).

Supports [Node.js](https://nodejs.org) and [Bun](https://bun.sh).

## Demo

![demo video](./demo.gif)

## What It Does

1. Ping some well‑known anycast IPs like 1.1.1.1 and 8.8.8.8
2. Resolve DNS A records for some major domains like google.com and bing.com
3. Fetch your public IP and rough geo-location (city / region / country) from ipinfo.io
   - The returned location may be inaccurate, e.g. VPN in UAE may show England
4. Try to reach a set of popular websites in several countries, reporting:
   - Country
   - HTTP status or timeout / error
   - Latency in ms

## Install

Using standalone executable, download and run from https://github.com/rigwild/blockcheck/releases

```bash
# Download latest release for macOS M1 (ARM64)
curl -L -o blockcheck-macos-m1-darwin-arm64 https://github.com/rigwild/blockcheck/releases/latest/download/blockcheck-macos-m1-darwin-arm64

# Allow run permission then run
mv ./blockcheck-macos-m1-darwin-arm64 ./blockcheck
chmod +x ./blockcheck
./blockcheck
```

Using Node.js.

```bash
npm run build
node dist/index.js
npm install -D
```

Using Bun.

```bash
bun install
bun run src/index.ts
```

## Generate Standalone Executable

Generate a binary than can be run standalone, without requiring a Node.js/Bun installation and without dependencies (only available with [Bun](https://bun.sh)).

See https://bun.com/docs/bundler/executables

You can also just download it from GitHub releases at https://github.com/rigwild/blockcheck/releases

```bash
# Build for your current system
bun build src/index.ts --compile --sourcemap --target=bun --outfile bin/blockcheck
chmod +x bin/blockcheck
./bin/blockcheck

# ---

# Linux arm64
bun build src/index.ts --compile --sourcemap --target=bun-linux-arm64 --outfile bin/blockcheck-linux-arm64
# Linux x64
bun build src/index.ts --compile --sourcemap --target=bun-linux-x64 --outfile bin/blockcheck-linux-x64

# macOS arm64 (M1)
bun build src/index.ts --compile --sourcemap --target=bun-macos-darwin-arm64 --outfile bin/blockcheck-macos-m1-darwin-arm64
# macOS x64
bun build src/index.ts --compile --sourcemap --target=bun-macos-darwin-x64 --outfile bin/blockcheck-macos-darwin-x64

# Windows x64
bun build src/index.ts --compile --sourcemap --target=bun-windows-x64 --outfile bin/blockcheck-windows-x64.exe
```

## Configuration

Edit the constants near the top of `index.ts`:

- `PING_HOSTS` – list of IPs to ICMP ping once each.
- `DNS_HOSTS` – hostnames to A‑record resolve.
- `SITES` – array of `{ host, country }` entries (ISO 3166‑1 alpha‑2 except `XX` used here for "Other").
- `CHECK_CONCURRENCY` – max concurrent website fetch.
- `CHECK_TIMEOUT_MS` – per‑site timeout (ms) for the `HEAD` request.

### Adding / Removing Sites

Just append / delete objects in the `SITES` array.

### Changing HTTP Method

Currently `HEAD` is used in `httpProbe` (`utils.ts`) to reduce data transfer. Change to `GET` if you need deeper reachability checks (increases bandwidth / time).

## Troubleshooting

| Issue                     | Hint                                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------- |
| `ping: command not found` | Ensure `ping` is available (minimal containers may lack it).                          |
| All pings fail            | Possible local firewall / ICMP blocked.                                               |
| DNS failures              | Check local resolver / network connectivity.                                          |
| All HTTP probes timeout   | Likely egress filtering or captive portal.                                            |
| Public IP fetch fails     | Temporary issue reaching `ipinfo.io` or blocked; retry or substitute another service. |

## Sample Output

```
$ bun run src/index.ts
🚀 Starting blockcheck...

📶 Ping
✅ 1.1.1.1     → 7 ms
✅ 8.8.8.8     → 6 ms
✅ 9.9.9.9     → 77 ms
✅ 192.0.43.10 → 97 ms
✅ 4.2.2.2     → 28 ms

🛎️  DNS Resolution
✅ bing.com    → 150.171.27.10, 150.171.28.10
✅ google.com  → 172.217.168.174
✅ nytimes.com → 151.101.1.164, 151.101.129.164, 151.101.193.164, 151.101.65.164

📶 Public IP & Geo-Location
IP: 138.199.62.200
Location: Hong Kong, Hong Kong, HK

🔗 Loading Websites
✅ 🇦🇺 Australia   www.abc.net.au              → HTTP 200 (304 ms)
✅ 🇧🇷 Brazil      www.globo.com               → HTTP 200 (804 ms)
✅ 🇨🇦 Canada      www.cbc.ca                  → HTTP 200 (237 ms)
✅ 🇨🇳 China       weibo.com                   → HTTP 200 (2609 ms)
✅ 🇨🇳 China       www.baidu.com               → HTTP 200 (858 ms)
✅ 🇨🇳 China       www.taobao.com              → HTTP 200 (47 ms)
✅ 🇨🇳 China       www.zhihu.com               → HTTP 405 (403 ms)
✅ 🇨🇺 Cuba        www.granma.cu               → HTTP 200 (2026 ms)
✅ 🇪🇬 Egypt       english.ahram.org.eg        → HTTP 403 (78 ms)
✅ 🇫🇷 France      www.lemonde.fr              → HTTP 200 (46 ms)
✅ 🇩🇪 Germany     www.dw.com                  → HTTP 200 (80 ms)
✅ 🇭🇰 Hong Kong   hongkongfp.com              → HTTP 200 (155 ms)
✅ 🇮🇳 India       timesofindia.indiatimes.com → HTTP 200 (176 ms)
✅ 🇯🇵 Japan       www3.nhk.or.jp              → HTTP 200 (563 ms)
✅ 🇲🇲 Myanmar     www.irrawaddy.com           → HTTP 403 (113 ms)
✅ 🏴‍☠️ Other       thepiratebay.org            → HTTP 200 (1699 ms)
✅ 🇶🇦 Qatar       www.aljazeera.com           → HTTP 200 (68 ms)
✅ 🇷🇺 Russia      www.rt.com                  → HTTP 200 (304 ms)
✅ 🇷🇺 Russia      yandex.ru                   → HTTP 200 (908 ms)
✅ 🇸🇦 S. Arabia   english.alarabiya.net       → HTTP 403 (136 ms)
✅ 🇿🇦 S. Africa   www.news24.com              → HTTP 403 (54 ms)
✅ 🇨🇭 Switzerland www.swissinfo.ch            → HTTP 200 (4563 ms)
✅ 🇹🇼 Taiwan      www.taiwannews.com.tw       → HTTP 200 (1068 ms)
✅ 🇹🇷 Turkey      www.hurriyetdailynews.com   → HTTP 200 (271 ms)
✅ 🇦🇪 UAE         gulfnews.com                → HTTP 200 (114 ms)
✅ 🇦🇪 UAE         telegram.org                → HTTP 200 (164 ms)
✅ 🇦🇪 UAE         wam.ae                      → HTTP 200 (2765 ms)
✅ 🇬🇧 UK          www.bbc.com                 → HTTP 200 (76 ms)
✅ 🇬🇧 UK          www.middleeasteye.net       → HTTP 200 (103 ms)
✅ 🇺🇸 USA         github.com                  → HTTP 200 (226 ms)
✅ 🇺🇸 USA         wikipedia.org               → HTTP 200 (246 ms)
✅ 🇺🇸 USA         www.amazon.com              → HTTP 405 (239 ms)
✅ 🇺🇸 USA         www.google.com              → HTTP 200 (200 ms)
✅ 🇺🇸 USA         www.hrw.org                 → HTTP 200 (201 ms)
✅ 🇺🇸 USA         www.nytimes.com             → HTTP 200 (247 ms)
✅ 🇺🇸 USA         www.tiktok.com              → HTTP 200 (572 ms)
✅ 🇺🇸 USA         www.whatsapp.com            → HTTP 400 (235 ms)
✅ 🇺🇸 USA         www.youtube.com             → HTTP 200 (345 ms)
✅ 🇻🇪 Venezuela   noticias24venezuela.net     → HTTP 200 (550 ms)
```

## License

The [GNU General Public License v3.0](./LICENSE).
