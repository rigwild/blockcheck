import { spawn } from 'bun'
import { promises as dns } from 'node:dns'

/**
 * Ping a host using the native `ping` command.
 * Works on macOS/Linux. On Windows the flag changes to `-n 1`.
 */
export async function ping(host: string): Promise<{ ok: boolean; rtt: number | null; error?: string }> {
  const pingParam = process.platform === 'win32' ? '-n' : '-c'
  const proc = spawn(['ping', pingParam, '1', host])
  const stdout = await new Response(proc.stdout).text()
  const stderr = await new Response(proc.stderr).text()

  await proc.exited

  // simple regex to extract RTT in ms
  const rttMatch = stdout.match(/time[=<]\s*([\d.]+)\s*ms/i)
  const rtt = rttMatch && rttMatch.length > 1 ? parseFloat(rttMatch[1]!) : null
  return { ok: proc.exitCode === 0, rtt, error: stderr || undefined }
}

/**
 * Resolve a hostname to its IPv4 addresses.
 */
export async function resolveA(host: string): Promise<string[]> {
  return dns.resolve4(host)
}

/**
 * HTTP GET (or HEAD) that returns status code and elapsed time.
 * Includes a timeout — if exceeded, site is marked unreachable.
 */
export async function httpProbe(
  url: string,
  method: 'GET' | 'HEAD' = 'HEAD',
  timeoutMs = 8000
): Promise<{ status: number; ok: boolean; rtt: number }> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)

  const start = Date.now()
  try {
    const res = await fetch(url, {
      method,
      redirect: 'manual',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36',
      },
      signal: controller.signal,
    })
    const rtt = Date.now() - start
    return { status: res.status, ok: true, rtt }
  } catch {
    const rtt = Date.now() - start
    return { status: 0, ok: false, rtt } // unreachable
  } finally {
    clearTimeout(timeout)
  }
}

/**
 * Fetch your public IP and location from an external API.
 */
export async function fetchPublicInfo(): Promise<{ ip: string; city: string; region: string; country: string }> {
  const res = await fetch('https://ipinfo.io/json')
  const data = (await res.json()) as any
  return {
    ip: data.ip,
    city: data.city,
    region: data.region,
    country: data.country,
  }
}
