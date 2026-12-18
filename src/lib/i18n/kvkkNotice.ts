/**
 * KVKK (Law No. 6698) Article 10 information notice ("Aydınlatma Metni").
 * Controller details come from .env via BUSINESS (see lib/config.ts).
 * Have this text reviewed by a Turkish data-protection lawyer before relying on it.
 */
import type { Lang } from '../languageContext'

export type NoticeSection = { heading: string; body?: string; items?: string[] }

export const KVKK_LAST_UPDATED = '2026-12-17'

export function kvkkNotice(lang: Lang, c: { legalName: string; address: string; email: string }) {
  if (lang === 'tr') {
    return {
      title: 'KVKK Aydınlatma Metni',
      intro: `Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) madde 10 uyarınca, ${c.legalName} tarafından web sitemiz ve iletişim kanallarımız üzerinden işlenen kişisel verileriniz hakkında sizi bilgilendirmek amacıyla hazırlanmıştır.`,
      updated: 'Son güncelleme',
      sections: [
        { heading: '1. Veri Sorumlusu', body: `${c.legalName}, ${c.address}. İletişim: ${c.email}` },
        {
          heading: '2. İşlenen Kişisel Veriler',
          items: [
            'Kimlik: ad soyad',
            'İletişim: telefon / WhatsApp numarası, e-posta adresi',
            'Müşteri işlem: talep edilen hizmet, tercih edilen tarih ve saat, notlarınız, iletişim formu mesajlarınız',
            'Pazarlama: bülten aboneliği için e-posta adresiniz (yalnızca onay vermeniz halinde)',
          ],
        },
        {
          heading: '3. İşleme Amaçları',
          items: [
            'Randevu ve iletişim taleplerinizi almak, yanıtlamak ve randevunuzu planlamak',
            'Hizmetlerimizi sunmak ve sizinle hizmetle ilgili iletişim kurmak',
            'Açık rızanız varsa kampanya, duyuru ve bülten e-postaları göndermek',
            'Yasal yükümlülüklerimizi yerine getirmek',
          ],
        },
        {
          heading: '4. Hukuki Sebepler',
          body: 'Randevu ve iletişim talepleriniz; KVKK md. 5/2-c (bir sözleşmenin kurulması veya ifasıyla doğrudan ilgili olması) ve md. 5/2-f (meşru menfaat) kapsamında işlenir. Yasal yükümlülükler için md. 5/2-ç uygulanır. Bülten ve ticari elektronik iletiler yalnızca açık rızanıza (md. 5/1) ve 6563 sayılı Kanun’a dayanılarak gönderilir. Yurt dışına aktarım, md. 9 uyarınca açık rızanıza dayanır.',
        },
        {
          heading: '5. Aktarılan Taraflar ve Yurt Dışına Aktarım',
          items: [
            'WhatsApp (Meta Platforms): randevu ve mesajlarınızı WhatsApp üzerinden göndermeniz halinde; sunucuları yurt dışındadır.',
            'EmailJS: form bilgilerinizin bize e-posta ile iletilmesi ve size randevu onayı ile hatırlatma e-postalarının gönderilmesi için; sunucuları yurt dışındadır.',
            'Supabase: randevu taleplerinizin ve yorumlarınızın kaydedilmesi ve yönetilmesi için kullandığımız veritabanı hizmeti; sunucuları yurt dışındadır (Avrupa Birliği).',
            'Google (Haritalar ve Google Fonts): sayfalarımızda harita ve yazı tipleri gösterilirken IP adresiniz Google’a iletilebilir.',
            'Barındırma (hosting) hizmet sağlayıcımız ve yasal olarak yetkili kamu kurumları (talep halinde).',
          ],
        },
        {
          heading: '6. Toplama Yöntemi',
          body: 'Kişisel verileriniz, web sitemizdeki formlar ve WhatsApp üzerinden elektronik ortamda, sizin tarafınızdan iletilmesiyle toplanır.',
        },
        {
          heading: '7. Saklama Süresi',
          body: 'Verileriniz işleme amaçları için gerekli olan süre ve ilgili mevzuatta öngörülen yasal saklama süreleri boyunca saklanır; bu sürelerin sonunda silinir, yok edilir veya anonim hale getirilir. Bülten aboneliğinden dilediğiniz zaman çıkabilirsiniz.',
        },
        {
          heading: '8. KVKK Madde 11 Kapsamındaki Haklarınız',
          items: [
            'Kişisel verilerinizin işlenip işlenmediğini öğrenme ve işlenmişse buna ilişkin bilgi talep etme',
            'İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme',
            'Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme',
            'Eksik veya yanlış işlenmişse düzeltilmesini isteme',
            'KVKK md. 7 çerçevesinde silinmesini veya yok edilmesini isteme',
            'Düzeltme, silme ve yok etme işlemlerinin aktarılan üçüncü kişilere bildirilmesini isteme',
            'Münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhinize bir sonucun ortaya çıkmasına itiraz etme',
            'Kanuna aykırı işleme nedeniyle zarara uğramanız halinde zararın giderilmesini talep etme',
          ],
        },
        {
          heading: '9. Başvuru',
          body: `Haklarınıza ilişkin taleplerinizi, Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ’e uygun olarak ${c.email} adresine e-posta ile veya ${c.address} adresine yazılı olarak iletebilirsiniz. Talebiniz en geç 30 gün içinde ücretsiz olarak sonuçlandırılır.`,
        },
      ] as NoticeSection[],
    }
  }

  return {
    title: 'KVKK Privacy Notice',
    intro: `This notice is provided by ${c.legalName} under Article 10 of the Turkish Personal Data Protection Law No. 6698 (“KVKK”) to explain how we process personal data collected through our website and contact channels.`,
    updated: 'Last updated',
    sections: [
      { heading: '1. Data Controller', body: `${c.legalName}, ${c.address}. Contact: ${c.email}` },
      {
        heading: '2. Personal Data We Process',
        items: [
          'Identity: full name',
          'Contact: phone / WhatsApp number, email address',
          'Customer transaction: requested service, preferred date and time, your notes, contact-form messages',
          'Marketing: your email address for the newsletter (only if you opt in)',
        ],
      },
      {
        heading: '3. Purposes',
        items: [
          'Receiving and answering your booking and contact requests, and scheduling your appointment',
          'Providing our services and communicating with you about them',
          'Sending newsletters and offers, only with your explicit consent',
          'Meeting our legal obligations',
        ],
      },
      {
        heading: '4. Legal Bases',
        body: 'Booking and contact requests are processed under KVKK Art. 5/2-c (necessary to establish or perform a contract) and Art. 5/2-f (legitimate interest). Art. 5/2-ç applies to legal obligations. Newsletters and commercial electronic messages are sent only with your explicit consent (Art. 5/1) and under Law No. 6563. Transfers abroad rely on your explicit consent under Art. 9.',
      },
      {
        heading: '5. Recipients and Transfers Abroad',
        items: [
          'WhatsApp (Meta Platforms): when you send your booking or messages via WhatsApp; servers are located abroad.',
          'EmailJS: to deliver your form details to us by email, and to send you booking confirmations and reminders; servers are located abroad.',
          'Supabase: the database service we use to store and manage your booking requests and reviews; servers are located abroad (European Union).',
          'Google (Maps and Google Fonts): your IP address may be sent to Google when maps and fonts load on our pages.',
          'Our hosting provider, and public authorities where legally required.',
        ],
      },
      {
        heading: '6. How We Collect Data',
        body: 'You provide your personal data electronically through the forms on our website and via WhatsApp.',
      },
      {
        heading: '7. Retention',
        body: 'We keep your data for as long as needed for these purposes and for any retention period required by law, after which it is deleted, destroyed or anonymised. You can unsubscribe from the newsletter at any time.',
      },
      {
        heading: '8. Your Rights under KVKK Article 11',
        items: [
          'Learn whether your personal data is processed and request information about it',
          'Learn the purpose of processing and whether data is used accordingly',
          'Know the third parties, in Turkey or abroad, to whom data is transferred',
          'Request correction of incomplete or inaccurate data',
          'Request deletion or destruction under KVKK Art. 7',
          'Request that corrections or deletions be notified to third parties who received the data',
          'Object to a result against you arising solely from automated analysis',
          'Claim compensation for damage caused by unlawful processing',
        ],
      },
      {
        heading: '9. How to Apply',
        body: `Send requests about your rights by email to ${c.email} or in writing to ${c.address}, in line with the Communiqué on the Procedures and Principles of Application to the Data Controller. We will respond free of charge within 30 days at the latest.`,
      },
    ] as NoticeSection[],
  }
}
