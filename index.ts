#!/usr/bin/env bun

import { ping, resolveA, httpProbe, fetchPublicInfo } from './utils'

// ----------- CONFIGURATION -------------
const pingHosts = ['1.1.1.1', '8.8.8.8', '9.9.9.9', '192.0.43.10', '4.2.2.2']

const dnsHosts = ['bing.com', 'google.com', 'www.nytimes.com']

const sites = [
  'www.baidu.com',
  'www.google.com',
  'www.youtube.com',
  'www.amazon.com',
  'www.taobao.com',
  'weibo.com',
  'www.zhihu.com',
  'www.tiktok.com',
  'www.nytimes.com',
]

// ---------- HELPERS ----------
function formatMs(ms: number | null) {
  return ms !== null ? `${ms} ms` : 'N/A'
}

// ---------- MAIN ----------
async function main() {
  console.log('🚀 Starting blockcheck...')

  console.log('\n📶 Ping')
  for (const host of pingHosts) {
    try {
      const { ok, rtt, error } = await ping(host)
      console.log(`${ok ? '✅' : '❌'} ${host} → ${ok ? formatMs(rtt) : error}`)
    } catch (err) {
      console.log(`❌ ${host} → ping failed: ${err}`)
    }
  }

  console.log('\n🛎️  DNS Resolution')
  for (const host of dnsHosts) {
    try {
      const ips = await resolveA(host)
      console.log(`✅ ${host} → ${ips.join(', ')}`)
    } catch {
      console.log(`❌ ${host} → DNS lookup failed`)
    }
  }

  console.log('\n📶 Public IP & Geo-Location')
  try {
    const { ip, city, region, country } = await fetchPublicInfo()
    console.log(`IP: ${ip}`)
    console.log(`Location: ${city}, ${region}, ${country}`)
  } catch (e) {
    console.error('❌ Could not fetch public IP:', e)
  }

  console.log('\n🔗 Loading Websites')
  for (const host of sites) {
    try {
      const { ok, status, rtt } = await httpProbe(`https://${host}`)
      console.log(`${ok ? '✅' : '❌'} ${host} → HTTP ${status} (${formatMs(rtt)})`)
    } catch (e: any) {
      console.log(`❌  ${host} → request failed: ${e.message}`)
    }
  }
}

main()
