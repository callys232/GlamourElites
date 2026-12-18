import { packagePrice, serviceFromPrice } from './bookingSlots'
import { hoursSummary } from './hoursText'
import { translations, type Lang } from './languageContext'

/**
 * Keyword-based FAQ responder for the chat panel (no AI model involved).
 *
 * Input and keywords are folded to plain a–z before matching, because JavaScript's `\b`
 * only treats ASCII letters as word characters: without folding, Turkish words that start
 * or end in ç/ğ/ı/ö/ş/ü (örgü, ücret, dikiş…) could never match.
 * A keyword ending in `*` is a prefix, so Turkish suffixes still match (randevu* → randevumu).
 */

export function fold(s: string) {
  return s
    .toLowerCase()
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}

const TURKISH_CHARS = /[çğıöşüİ]/i

type Topic = {
  /** Service id, for topics about one service (used to answer "how much is X?"). */
  service?: string
  en: string[]
  tr: string[]
  reply: (lang: Lang) => string
}

const prices = () => ({ a: packagePrice('atelier'), p: packagePrice('prestige'), h: packagePrice('haute') })

const TOPICS: Topic[] = [
  {
    en: ['price*', 'pricing', 'cost*', 'how much', 'package*', 'tier*', 'atelier', 'prestige', 'haute', 'rate*'],
    tr: ['fiyat*', 'ucret*', 'paket*', 'kac para', 'ne kadar'],
    reply: lang => {
      const { a, p, h } = prices()
      return lang === 'tr'
        ? `Paketlerimiz **Atelier** için **${a.price}**’den başlıyor. **Prestige** paketi **${p.price}**, imza **Haute** paketimiz ise **${h.price}**. Her pakete özel danışmanlık dahildir. Detaylar için [Fiyatlar](/#pricing) bölümüne bakabilirsiniz.`
        : `Our packages start at **${a.price} (~${a.usd})** for Atelier. Prestige is **${p.price} (~${p.usd})** and our signature Haute package is **${h.price} (~${h.usd})**. Every package includes a private consultation. See everything that's included under [Pricing](/#pricing).`
    },
  },
  {
    en: ['book*', 'appointment*', 'reserv*', 'schedul*', 'slot*'],
    tr: ['randevu*', 'rezervasyon*', 'yer ayirt*'],
    reply: lang =>
      lang === 'tr'
        ? 'Randevu almak çok kolay! [Randevu](/book) sayfamızdan hizmet, tarih ve saat seçin; WhatsApp bilgilerinizle açılır, gönder’e basmanız yeterli. Ekibimiz saatinizi genellikle aynı gün onaylar.'
        : 'Booking is easy! On our [Book](/book) page, choose a service, date and time — WhatsApp opens with your details filled in, just press send. Our team usually confirms the same day.',
  },
  {
    service: 'makeup',
    en: ['makeup', 'make-up', 'mua', 'bridal', 'bride*', 'wedding*', 'glam*'],
    tr: ['makyaj*', 'gelin*', 'dugun*'],
    reply: lang =>
      lang === 'tr'
        ? 'Makyaj hizmetimiz gelin makyajı, özel davet ve editoryal görünümleri kapsar. Seanslar ortalama 1,5–2 saat sürer. [Randevu](/book) almak ister misiniz?'
        : 'Our Makeup service covers bridal, editorial, event glam and everyday luxury, with premium products matched to your skin tone. Sessions usually take 1.5–2 hours. Want to [book](/book) one?',
  },
  {
    service: 'braiding',
    en: ['braid*', 'knotless', 'cornrow*', 'protective'],
    tr: ['orgu*', 'sac orgu*'],
    reply: lang =>
      lang === 'tr'
        ? 'Örgü uzmanlarımız knotless, box braid ve modern koruyucu stiller uygular. Ortalama işlem süresi 3–6 saattir. [Randevu](/book) almak ister misiniz?'
        : 'Our braiding artists specialise in knotless braids, box braids, cornrows and protective styles. A typical session is 3–6 hours. Interested in [booking](/book)?',
  },
  {
    en: ['sew*', 'tailor*', 'custom', 'dress*', 'outfit*', 'fashion', 'fabric*'],
    tr: ['dikis*', 'terzi*', 'ozel dikim*', 'elbise*', 'kiyafet*'],
    reply: lang =>
      lang === 'tr'
        ? 'Ölçülerinize özel dikim ve tasarım hizmeti sunuyoruz. Teslim süresi genellikle 7–14 gündür. Prova için [Randevu](/book) alabilirsiniz.'
        : 'We offer fully bespoke tailoring — from event outfits to everyday luxury pieces, made to your measurements in premium fabrics. Turnaround is usually 7–14 days. Want to [schedule a fitting](/book)?',
  },
  {
    en: ['dread*', 'locs', 'loc', 'rasta*'],
    tr: ['rasta*'],
    reply: lang =>
      lang === 'tr'
        ? 'Rasta (dreadlock) uzmanlarımız yeni kurulum, bakım ve şekillendirme işlemlerini saç sağlığını koruyan doğal ürünlerle yapar. [Randevu](/book) almak ister misiniz?'
        : 'Our dreadlock specialists handle new installs, maintenance and styling for every loc stage, using natural products that protect your hair. Would you like to [book](/book) a consultation?',
  },
  {
    service: 'wigs-barbering',
    en: ['wig*', 'lace', 'frontal*', 'barber*', 'haircut*', 'fade*', 'shape-up*', 'shape up'],
    tr: ['peruk*', 'berber*', 'sac kesim*', 'kesim*', 'tiras*'],
    reply: lang =>
      lang === 'tr'
        ? 'HD lace peruk uygulaması ve profesyonel berber hizmeti (fade, kesim, şekillendirme) veriyoruz. Detaylar için [Hizmetler](/services) sayfamıza bakabilirsiniz.'
        : 'We do premium wig installs (HD lace, frontals, full sew) and precision barbering — fades, shape-ups and sculpted cuts. See our [Services](/services) page for more.',
  },
  {
    en: ['location', 'address', 'where', 'studio', 'istanbul', 'turkey', 'directions'],
    tr: ['nerede*', 'adres*', 'konum*', 'studyo*', 'yol tarifi'],
    reply: lang =>
      lang === 'tr'
        ? 'Stüdyomuz **İstanbul**’da 📍 Haute paketi müşterilerimize adreste hizmet de sunuyoruz. Tam konum ve yol tarifi için [İletişim](/contact) sayfamıza bakabilir veya WhatsApp’tan yazabilirsiniz.'
        : 'Our studio is in **Istanbul** 📍 We also offer home visits for Haute package clients. See our [Contact](/contact) page or message us on WhatsApp for directions.',
  },
  {
    en: ['hour*', 'open*', 'close*', 'closing', 'time*', 'when', 'sunday', 'saturday', 'weekend*'],
    tr: ['saat*', 'acik*', 'kapali*', 'calisma*', 'pazar*', 'cumartesi*', 'hafta sonu*'],
    reply: lang => {
      const summary = hoursSummary(translations[lang])
      return lang === 'tr'
        ? `Çalışma saatlerimiz (İstanbul saati): ${summary}.`
        : `Our hours (Istanbul time): ${summary}.`
    },
  },
  {
    en: ['contact*', 'whatsapp', 'call*', 'phone*', 'number', 'email*', 'reach'],
    tr: ['iletisim*', 'telefon*', 'numara*', 'ulas*', 'e-posta*', 'eposta*'],
    reply: lang =>
      lang === 'tr'
        ? 'Bize en hızlı WhatsApp üzerinden ulaşabilirsiniz (sayfadaki yeşil buton). Ayrıca [İletişim](/contact) formumuzu da doldurabilirsiniz.'
        : 'The fastest way to reach us is WhatsApp — tap the green button on this page. You can also use our [Contact](/contact) form and we’ll reply within 24 hours.',
  },
  {
    en: ['gallery', 'portfolio', 'photo*', 'example*', 'result*', 'pictures'],
    tr: ['galeri*', 'ornek*', 'fotograf*', 'calismalar*'],
    reply: lang =>
      lang === 'tr'
        ? 'Son çalışmalarımızı görmek için [Galeri](/gallery) sayfamızı ziyaret edebilirsiniz 💅'
        : 'Head over to our [Gallery](/gallery) to see recent work — bridal looks, braiding, tailored pieces and more 💅',
  },
  {
    en: ['shop*', 'product*', 'tool*', 'brush*', 'kit*', 'buy'],
    tr: ['magaza*', 'urun*', 'satin al*', 'firca*'],
    reply: lang =>
      lang === 'tr'
        ? 'Stüdyoda kullandığımız profesyonel ürünleri [Mağaza](/shop) sayfamızda inceleyebilirsiniz.'
        : 'We’ve curated professional tools and products we actually use in the studio. Browse them on the [Shop](/shop) page.',
  },
  {
    en: ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'hiya'],
    tr: ['merhaba*', 'selam*', 'iyi gunler', 'iyi aksamlar', 'gunaydin'],
    reply: lang =>
      lang === 'tr'
        ? 'Merhaba! 💛 Size nasıl yardımcı olabilirim? Hizmetlerimiz, fiyatlarımız, çalışma saatlerimiz veya randevu hakkında sorabilirsiniz.'
        : 'Hello! 💛 How can I help today? Ask me about our services, prices, opening hours or booking.',
  },
  {
    en: ['thank*', 'appreciate*', 'cheers'],
    tr: ['tesekkur*', 'sagol*', 'sag ol*', 'eyvallah'],
    reply: lang =>
      lang === 'tr' ? 'Rica ederiz! ✨ Başka bir konuda yardımcı olabilir miyim?' : 'You’re so welcome! ✨ Anything else I can help with?',
  },
  {
    en: ['bye', 'goodbye', 'see you'],
    tr: ['gorusuruz', 'hosca kal*', 'hoscakal*'],
    reply: lang =>
      lang === 'tr' ? 'Görüşmek üzere! 💛 Stüdyomuzda görüşmek dileğiyle.' : 'Goodbye for now! 💛 We hope to see you in the studio soon.',
  },
]

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const toPattern = (keywords: string[]) =>
  new RegExp(
    `\\b(?:${keywords.map(k => (k.endsWith('*') ? escape(k.slice(0, -1)) : `${escape(k)}\\b`)).join('|')})`,
  )

const COMPILED = TOPICS.map(topic => ({ topic, en: toPattern(topic.en), tr: toPattern(topic.tr) }))

const fallback = (lang: Lang) =>
  lang === 'tr'
    ? 'En net bilgi için ekibimizle WhatsApp üzerinden görüşebilirsiniz. Dilerseniz [Hizmetler](/services) veya [Randevu](/book) sayfalarımıza da göz atabilirsiniz.'
    : 'For the most precise answer, chat with our team on WhatsApp — they can give you personalised guidance. Meanwhile, feel free to explore our [Services](/services) or [Book](/book) pages.'

/** Returns a reply in the language the visitor wrote in, falling back to the site language. */
export function getReply(input: string, uiLang: Lang): string {
  const q = fold(input)
  const looksTurkish = TURKISH_CHARS.test(input)

  // "How much is braiding?" → that service's starting price, rather than the package list.
  const [priceTopic] = COMPILED
  const priceHit = priceTopic.en.test(q) || priceTopic.tr.test(q)
  if (priceHit) {
    for (const { topic, en, tr } of COMPILED) {
      const price = topic.service && serviceFromPrice(topic.service)
      if (!price || !(en.test(q) || tr.test(q))) continue
      const lang: Lang = looksTurkish || (tr.test(q) && !en.test(q)) ? 'tr' : uiLang
      const name = translations[lang].services[topic.service as keyof (typeof translations)['en']['services']].name
      return lang === 'tr'
        ? `**${name}** hizmetimiz **${price}**’den başlıyor. Kesin fiyat, seçeceğiniz modele göre değişir. Paketlerimizi [Fiyatlar](/#pricing) bölümünde görebilir veya hemen [randevu](/book?service=${topic.service}) alabilirsiniz.`
        : `**${name}** starts from **${price}**. The exact price depends on the style you choose. See our packages under [Pricing](/#pricing), or [book a session](/book?service=${topic.service}).`
    }
  }

  for (const { topic, en, tr } of COMPILED) {
    const trHit = tr.test(q)
    const enHit = en.test(q)
    if (!trHit && !enHit) continue
    const lang: Lang = looksTurkish || (trHit && !enHit) ? 'tr' : enHit && !trHit ? 'en' : uiLang
    return topic.reply(lang)
  }
  return fallback(looksTurkish ? 'tr' : uiLang)
}
