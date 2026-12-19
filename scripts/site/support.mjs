// Support / donation channels for the static site.
//
// One entry per channel. `href` is the payment or profile link; `image` is an
// optional QR code path under `public/` (e.g. `/support/wechat.png`). A channel
// with neither `href` nor `image` is skipped at build time, so it is safe to
// keep the slots here until the account exists.
//
// Regions are rendered as two groups in the support dialog: 国内 and 海外/国际.
export const SUPPORT_CHANNELS = [
  // 国内
  {
    id: 'wechat',
    region: 'cn',
    label: '微信赞赏',
    labelEn: 'WeChat',
    note: { zh: '微信扫码', en: 'WeChat QR' },
    href: '',
    image: '/support/wechat-reward.png',
  },
  {
    id: 'alipay',
    region: 'cn',
    label: '支付宝',
    labelEn: 'Alipay',
    note: { zh: '支付宝扫码 ¥9.90', en: 'Alipay QR · ¥9.90' },
    href: '',
    image: '/support/alipay.jpg',
  },
  // 海外
  {
    id: 'github',
    region: 'intl',
    label: 'GitHub Sponsors',
    note: { zh: '信用卡 / 月度支持', en: 'Card / monthly' },
    href: '',
  },
  {
    id: 'kofi',
    region: 'intl',
    label: 'Ko-fi',
    note: { zh: '信用卡 / PayPal', en: 'Card / PayPal' },
    href: '',
  },
  {
    id: 'paypal',
    region: 'intl',
    label: 'PayPal',
    note: { zh: '一次性支持', en: 'One-time' },
    href: '',
  },
];

export const SUPPORT_FALLBACK = {
  github: 'https://github.com/shisongsong/lut-studio',
  services: { zh: '/services', en: '/en/services' },
};

export function supportChannels() {
  return SUPPORT_CHANNELS.filter((channel) => channel.href || channel.image);
}
