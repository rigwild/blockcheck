import { spawnSync } from 'node:child_process'
import { promises as dns } from 'node:dns'
import { ofetch } from 'ofetch'

/**
 * Ping a host using the native `ping` command.
 * Works on macOS/Linux. On Windows the flag changes to `-n 1`.
 */
export async function ping(host: string): Promise<{ ok: boolean; rtt: number | null; error?: string }> {
  const pingParam = process.platform === 'win32' ? '-n' : '-c'
  const result = spawnSync('ping', [pingParam, '1', host], { encoding: 'utf8' })
  const stdout = result.stdout || ''
  const stderr = result.stderr || ''
  const rttMatch = stdout.match(/time[=<]\s*([\d.]+)\s*ms/i)
  const rtt = rttMatch && rttMatch.length > 1 ? parseFloat(rttMatch[1]!) : null
  return { ok: result.status === 0, rtt, error: stderr || undefined }
}

/**
 * Resolve a hostname to its IPv4 addresses.
 */
export async function resolveA(host: string): Promise<string[]> {
  return dns.resolve4(host)
}

/**
 * HTTP GET that returns status code and elapsed time.
 *
 * Includes a timeout — if exceeded, site is marked unreachable.
 */
export async function httpProbe(url: string, timeout = 10_000): Promise<{ status: string; ok: boolean; rtt: number }> {
  const start = Date.now()
  const controller = new AbortController()
  const aborter = setTimeout(() => controller.abort(), timeout)
  try {
    const res = await ofetch.raw(url, {
      method: 'HEAD',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36',
      },
      timeout,
      retry: 0,
      ignoreResponseError: true,
      signal: controller.signal,
    })
    return { status: res.status + '', ok: true, rtt: Date.now() - start }
  } catch (err: any) {
    if (err?.cause?.name === 'TimeoutError') return { status: 'Timeout!', ok: false, rtt: Date.now() - start }

    console.log(err)
    return { status: 'Error', ok: false, rtt: Date.now() - start }
  } finally {
    clearTimeout(aborter)
  }
}

/**
 * Fetch your public IP and location from an external API.
 */
export async function fetchPublicInfo(): Promise<{ ip: string; city: string; region: string; country: string }> {
  const data = await ofetch<{
    ip: '130.195.240.10'
    city: 'Bucharest'
    region: 'București'
    country: 'RO'
    loc: '44.4323,26.1063'
    org: 'AS9009 M247 Europe SRL'
    postal: '050011'
    timezone: 'Europe/Bucharest'
    readme: 'https://ipinfo.io/missingauth'
  }>('https://ipinfo.io/json')
  return {
    ip: data.ip,
    city: data.city,
    region: data.region,
    country: data.country,
  }
}

export function formatMs(ms: number | null) {
  return ms !== null ? `${Math.ceil(ms)} ms` : 'N/A'
}

export function padRight(str: string, length: number) {
  return str + ' '.repeat(Math.max(0, length - str.length))
}

export function getFlagEmoji(cc: string) {
  if (!cc || cc.length !== 2) return ''
  if (cc === 'XX') return '🏴‍☠️'
  const code = (c: string) => 0x1f1e6 + (c.toUpperCase().charCodeAt(0) - 65)
  return String.fromCodePoint(code(cc[0]!), code(cc[1]!))
}

export const countryNames = {
  AE: 'UAE',
  AU: 'Australia',
  BR: 'Brazil',
  BY: 'Belarus',
  CA: 'Canada',
  CH: 'Switzerland',
  CN: 'China',
  CU: 'Cuba',
  DE: 'Germany',
  EG: 'Egypt',
  FR: 'France',
  GB: 'UK',
  HK: 'Hong Kong',
  IN: 'India',
  IR: 'Iran',
  JP: 'Japan',
  KP: 'N. Korea',
  MM: 'Myanmar',
  QA: 'Qatar',
  RU: 'Russia',
  SA: 'S. Arabia',
  TR: 'Turkey',
  TW: 'Taiwan',
  US: 'USA',
  VE: 'Venezuela',
  ZA: 'S. Africa',
  XX: 'Other',
} as const

export function getMaxArrayLen(array: string[]) {
  return Math.max(...Object.values(array).map(c => c.length))
}
export const maxCountryLen = getMaxArrayLen(Object.values(countryNames))
export function getMaxSiteLen(sites: { host: string; country: string }[]): number {
  return Math.max(...Object.values(sites).map(c => c.host.length))
}
