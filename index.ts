#!/usr/bin/env bun

import {
  ping,
  resolveA,
  httpProbe,
  fetchPublicInfo,
  formatMs,
  getFlagEmoji,
  countryNames,
  padRight,
  maxCountryLen,
  getMaxSiteLen,
  getMaxArrayLen,
} from './utils'

// ----------- CONFIGURATION -------------
const pingHosts = ['1.1.1.1', '8.8.8.8', '9.9.9.9', '192.0.43.10', '4.2.2.2']

const dnsHosts = ['bing.com', 'google.com', 'nytimes.com']

type Site = { host: string; country: keyof typeof countryNames } // ISO 3166-1 alpha-2

const sites: Site[] = [
  // USA
  { host: 'www.google.com', country: 'US' },
  { host: 'www.youtube.com', country: 'US' },
  { host: 'www.amazon.com', country: 'US' },
  { host: 'www.tiktok.com', country: 'US' },
  { host: 'www.whatsapp.com', country: 'US' },
  { host: 'www.nytimes.com', country: 'US' },
  { host: 'www.hrw.org', country: 'US' },
  { host: 'github.com', country: 'US' },
  { host: 'wikipedia.org', country: 'US' },
  // China
  { host: 'www.baidu.com', country: 'CN' },
  { host: 'www.taobao.com', country: 'CN' },
  { host: 'weibo.com', country: 'CN' },
  { host: 'www.zhihu.com', country: 'CN' },
  // Russia
  { host: 'yandex.ru', country: 'RU' },
  { host: 'www.rt.com', country: 'RU' },
  // India
  { host: 'timesofindia.indiatimes.com', country: 'IN' },
  // Switzerland
  { host: 'www.swissinfo.ch', country: 'CH' },
  // Canada
  { host: 'www.cbc.ca', country: 'CA' },
  // South Africa
  { host: 'www.news24.com', country: 'ZA' },
  // UK
  { host: 'www.bbc.com', country: 'GB' },
  { host: 'www.middleeasteye.net', country: 'GB' },
  // Australia
  { host: 'www.abc.net.au', country: 'AU' },
  // Germany
  { host: 'www.dw.com', country: 'DE' },
  // France
  { host: 'www.lemonde.fr', country: 'FR' },
  // Japan
  { host: 'www3.nhk.or.jp', country: 'JP' },
  // Brazil
  { host: 'www.globo.com', country: 'BR' },
  // Turkey
  { host: 'www.hurriyetdailynews.com', country: 'TR' },
  // Saudi Arabia
  { host: 'english.alarabiya.net', country: 'SA' },
  // United Arab Emirates
  { host: 'gulfnews.com', country: 'AE' },
  { host: 'wam.ae', country: 'AE' },
  { host: 'telegram.org', country: 'AE' },
  // Cuba
  { host: 'www.granma.cu', country: 'CU' },
  // Myanmar
  { host: 'www.irrawaddy.com', country: 'MM' },
  // Venezuela
  { host: 'noticias24venezuela.net', country: 'VE' },
  // Qatar
  { host: 'www.aljazeera.com', country: 'QA' },
  // Egypt
  { host: 'english.ahram.org.eg', country: 'EG' },
  // Taiwan
  { host: 'www.taiwannews.com.tw', country: 'TW' },
  // Hong Kong
  { host: 'hongkongfp.com', country: 'HK' },

  // Iran (could cause problems to users, commented)
  // { host: 'www.tehrantimes.com', country: 'IR' },
  // North Korea (could cause problems to users, commented)
  // { host: 'www.kcna.kp', country: 'KP' },

  // Misc
  { host: 'thepiratebay.org', country: 'XX' }, // global piracy site
]

// ---------- HELPERS ----------

// ---------- MAIN ----------
async function main() {
  console.log('🚀 Starting blockcheck...')

  console.log('\n📶 Ping')
  const maxPingHostLen = getMaxArrayLen(pingHosts)
  for (const host of pingHosts) {
    const hostName = padRight(host, maxPingHostLen)
    try {
      const { ok, rtt, error } = await ping(host)
      console.log(`${ok ? '✅' : '❌'} ${hostName} → ${ok ? formatMs(rtt) : error}`)
    } catch (err) {
      console.log(`❌ ${hostName} → ping failed: ${err}`)
    }
  }

  console.log('\n🛎️  DNS Resolution')
  const maxDnsHostLen = getMaxArrayLen(dnsHosts)
  for (const host of dnsHosts) {
    const hostName = padRight(host, maxDnsHostLen)
    try {
      const ips = await resolveA(host)
      console.log(`✅ ${hostName} → ${ips.join(', ')}`)
    } catch {
      console.log(`❌ ${hostName} → DNS lookup failed`)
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
  const maxSiteLen = getMaxSiteLen(sites)
  for (const site of sites) {
    const siteHostName = padRight(site.host, maxSiteLen)
    const countryName = padRight(countryNames[site.country]!, maxCountryLen)
    const flagEmoji = getFlagEmoji(site.country)
    try {
      const { ok, status, rtt } = await httpProbe(`https://${site.host}`)
      console.log(`${ok ? '✅' : '❌'} ${flagEmoji} ${countryName} ${siteHostName} → HTTP ${status} (${formatMs(rtt)})`)
    } catch (e: any) {
      console.log(`❌  ${flagEmoji} ${countryName} ${siteHostName} → request failed: ${e.message}`)
    }
  }
}

main()
