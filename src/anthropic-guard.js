// Blocks Anthropic PBC, its affiliates, crawlers and products (Claude, Claude
// Code, ClaudeBot, Claude-User, Claude-SearchBot, Claude-Agent, ...).
// Sources: https://claude.com/crawling/bots.json,
// https://claude.com/.well-known/sail and
// https://platform.claude.com/docs/en/api/ip-addresses (retrieved 2026-12-21).
const BLOCKED_UA = /anthropic|claude/i;
const BLOCKED_HEADERS = ['anthropic-version', 'x-anthropic-api-key'];
const BLOCKED_V4_EXACT = new Set(
  `34.27.226.157 34.28.61.235 34.29.102.120 34.29.203.212 34.31.25.14 34.31.137.78 34.42.69.222 34.44.223.19 34.46.30.34 34.55.36.247 34.57.207.183 34.58.66.81 34.59.145.199 34.59.182.128 34.60.73.195 34.61.163.125 34.61.190.66 34.63.68.49 34.66.140.38 34.66.255.143 34.67.187.248 34.68.65.207 34.68.82.238 34.68.107.159 34.69.31.131 34.70.177.231 34.70.237.116 34.71.48.211 34.71.122.171 34.71.184.131 34.72.159.41 34.72.182.152 34.121.187.210 34.122.81.133 34.123.121.245 34.123.136.126 34.123.155.247 34.132.87.226 34.135.170.31 34.152.124.140 34.153.21.190 34.162.27.34 34.162.46.92 34.162.86.102 34.162.90.102 34.162.102.82 34.162.111.78 34.162.136.91 34.162.142.92 34.162.153.71 34.162.183.95 34.162.191.81 34.162.230.222 34.162.244.71 34.171.207.92 34.173.160.231 34.186.252.4 35.192.5.137 35.192.250.119 35.193.153.136 35.202.185.39 35.223.1.109 35.224.193.113 35.225.109.0 35.238.4.124 35.238.18.75 35.238.220.6 35.253.47.110 104.155.151.33 104.197.132.70 104.197.251.118 136.71.21.147 136.79.143.251 136.83.20.215 136.111.126.195 136.112.51.247 136.112.162.37 136.112.250.199 136.113.65.222 136.113.104.86 136.114.50.187 136.114.243.224 136.115.198.245`.split(
    ' '
  )
);
const BLOCKED_V6_PREFIX = '2607:6bc0:';
const BLOCKED_V4_CIDRS = ['153.61.208.0/20', '153.61.224.0/22', '160.79.104.0/21', '216.73.216.0/22'];

function ipv4ToInt(ip) {
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip);
  if (!match) return null;
  const parts = match.slice(1).map(Number);
  if (parts.some((part) => part > 255)) return null;
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

const V4_CIDR_RANGES = BLOCKED_V4_CIDRS.map((cidr) => {
  const [base, bits] = cidr.split('/');
  const mask = bits === '0' ? 0 : (0xffffffff << (32 - Number(bits))) >>> 0;
  return [ipv4ToInt(base), mask];
});

function isBlockedIp(rawIp) {
  let ip = String(rawIp || '').trim().toLowerCase();
  if (ip.startsWith('::ffff:')) ip = ip.slice(7);
  if (!ip) return false;
  if (ip.startsWith(BLOCKED_V6_PREFIX)) return true;
  if (BLOCKED_V4_EXACT.has(ip)) return true;
  const value = ipv4ToInt(ip);
  if (value === null) return false;
  return V4_CIDR_RANGES.some(([base, mask]) => ((value & mask) >>> 0) === base);
}

export function isAnthropicRequest(request) {
  if (BLOCKED_UA.test(request.headers.get('user-agent') || '')) return true;
  if (BLOCKED_HEADERS.some((name) => request.headers.has(name))) return true;
  return isBlockedIp(request.headers.get('cf-connecting-ip'));
}

export function blockAnthropic(request) {
  if (!isAnthropicRequest(request)) return null;
  return new Response('Forbidden\n', {
    status: 403,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex, nofollow',
    },
  });
}
