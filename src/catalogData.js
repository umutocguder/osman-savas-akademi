/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Contact: umutocgdr@gmail.com
 *
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under proprietary software license terms.
 * Any unauthorized reproduction, transfer, or distribution is strictly prohibited.
 */

/**
 * Curated geography topics, exam solution videos, interactive quiz questions,
 * and study materials for Osman Savaş Akademi.
 */
export const GEOGRAPHY_TOPICS = [
  { id: 'jeopolitik', name: 'Coğrafi Konum & Jeopolitik', icon: 'compass', questionCount: 45 },
  { id: 'yer-sekilleri', name: "Türkiye'nin Yer Şekilleri & Dağları", icon: 'mountain', questionCount: 65 },
  { id: 'iklim', name: "Türkiye'nin İklimi & Bitki Örtüsü", icon: 'cloud-sun', questionCount: 52 },
  { id: 'nufus', name: 'Nüfus, Yerleşme & Göç', icon: 'users', questionCount: 38 },
  { id: 'tarim', name: 'Tarım, Hayvancılık & Orman', icon: 'wheat', questionCount: 48 },
  { id: 'madenler', name: 'Madenler & Enerji Kaynakları', icon: 'pickaxe', questionCount: 55 },
  { id: 'sanayi-ulasim', name: 'Sanayi, Ticaret & Ulaşım', icon: 'truck', questionCount: 40 },
  { id: 'bolgesel-projeler', name: 'Bölgesel Kalkınma Projeleri (GAP, DOKAP)', icon: 'map', questionCount: 32 }
];

export const EXAM_CATEGORIES = [
  { id: 'all', name: 'Tüm Sınavlar' },
  { id: 'kpss-lisans', name: 'KPSS Lisans' },
  { id: 'kpss-onlisans', name: 'KPSS Ön Lisans' },
  { id: 'yks-tyt', name: 'YKS - TYT / AYT' },
  { id: 'oabt', name: 'Coğrafya ÖABT' }
];

export const INITIAL_VIDEOS = [
  {
    id: 'vid-1',
    title: "2026 KPSS Coğrafya: Madenler ve Enerji Kaynakları Nokta Atışı Soru Çözümü",
    youtubeId: 'gT8wN1h46c8',
    topicId: 'madenler',
    topicName: 'Madenler & Enerji Kaynakları',
    examCategory: 'kpss-lisans',
    duration: '42:15',
    questionCount: 15,
    pdfUrl: '#pdf-madenler',
    publishedDate: '2026-08-20',
    description: "Bor, linyit, bakır, boksit ve demir yatakları ile yenilenebilir enerji santralleri hakkında ÖSYM'nin en çok sorduğu 15 soru ve Osman Hoca'nın şifreli çözümleri."
  },
  {
    id: 'vid-2',
    title: "Türkiye'nin Dağları, Ovaları ve Platoları: Harita Üzerinden Detaylı Soru Çözümü",
    youtubeId: 'gT8wN1h46c8',
    topicId: 'yer-sekilleri',
    topicName: "Türkiye'nin Yer Şekilleri & Dağları",
    examCategory: 'kpss-lisans',
    duration: '38:50',
    questionCount: 12,
    pdfUrl: '#pdf-yersekilleri',
    publishedDate: '2026-08-25',
    description: "Kıvrım, kırık ve volkanik dağlar ile karstik platoları harita üzerinde soru çözerek hafızaya kazıma teknikleri."
  },
  {
    id: 'vid-3',
    title: "İklim ve Yağış Tipleri: ÖSYM Sınav Formatında 20 Soru Çözümü",
    youtubeId: 'gT8wN1h46c8',
    topicId: 'iklim',
    topicName: "Türkiye'nin İklimi & Bitki Örtüsü",
    examCategory: 'yks-tyt',
    duration: '45:10',
    questionCount: 20,
    pdfUrl: '#pdf-iklim',
    publishedDate: '2026-08-28',
    description: "Akdeniz, Karadeniz ve Karasal iklim grafik analizleri, sıcaklık anomalileri ve bitki formasyonları soru tahlili."
  },
  {
    id: 'vid-4',
    title: "Bölgesel Kalkınma Projeleri (GAP, ZBK, DOKAP, KOP) Sınav Tüyoları",
    youtubeId: 'gT8wN1h46c8',
    topicId: 'bolgesel-projeler',
    topicName: 'Bölgesel Kalkınma Projeleri (GAP, DOKAP)',
    examCategory: 'kpss-onlisans',
    duration: '31:20',
    questionCount: 10,
    pdfUrl: '#pdf-projeler',
    publishedDate: '2026-09-02',
    description: "Proje kapsamındaki iller, fizibilite hedefleri ve son yıllarda ÖSYM'nin yönelttiği güncel proje soruları."
  }
];

export const INITIAL_QUIZ_QUESTIONS = [
  {
    id: 'q1',
    topic: 'Madenler & Enerji Kaynakları',
    topicId: 'madenler',
    question: "Türkiye'de çıkarılan aşağıdaki yeraltı kaynaklarından hangisi, dünya toplam rezervinin yaklaşık %72'sine sahip olduğumuz ve roket yakıtından cam sanayisine kadar stratejik öneme sahip olan madendir?",
    options: [
      { key: 'A', text: 'Boksit (Alüminyum)' },
      { key: 'B', text: 'Krom' },
      { key: 'C', text: 'Bor Mineralleri' },
      { key: 'D', text: 'Bakır' },
      { key: 'E', text: 'Fosfat' }
    ],
    correctAnswer: 'C',
    explanation: "Türkiye, dünya bor rezervlerinin yaklaşık %72'sine sahiptir. Başlıca yataklar Balıkesir (Bigadiç), Kütahya (Emet), Bursa (Mustafakemalpaşa) ve Eskişehir (Kırka) havzalarındadır.",
    videoTimestamp: '04:15',
    relatedVideoId: 'vid-1'
  },
  {
    id: 'q2',
    topic: "Türkiye'nin Yer Şekilleri & Dağları",
    topicId: 'yer-sekilleri',
    question: "Aşağıda verilen dağlardan hangisi oluşum yönüyle diğerlerinden FARKLI bir grupta yer alır (Kırık Dağ / Horst)?",
    options: [
      { key: 'A', text: 'Madra Dağı' },
      { key: 'B', text: 'Yunt Dağı' },
      { key: 'C', text: 'Bozdağlar' },
      { key: 'D', text: 'Aydın Dağları' },
      { key: 'E', text: 'Kaçkar Dağları' }
    ],
    correctAnswer: 'E',
    explanation: "Kaçkar Dağları kıvrım (orojenez) kuşağında yer alırken; Madra, Yunt, Bozdağlar ve Aydın Dağları Ege Bölgesi'ndeki kırık (horst-graben) sistemiyle oluşmuştur. Şifremiz: KAZMA YUNTMUŞ BOZ AYI MELEDİ.",
    videoTimestamp: '11:20',
    relatedVideoId: 'vid-2'
  },
  {
    id: 'q3',
    topic: "Türkiye'nin İklimi & Bitki Örtüsü",
    topicId: 'iklim',
    question: "Türkiye'de mikroklima iklim özelliği göstererek çevresine göre farklı tarım ürünlerinin (örneğin zeytin, turunçgil veya pamuk) yetişmesine olanak sağlayan yörelerden biri AŞAĞIDAKİLERDEN HANGİSİDİR?",
    options: [
      { key: 'A', text: 'Iğdır Ovası (Pamuk)' },
      { key: 'B', text: 'Haymana Platosu' },
      { key: 'C', text: 'Ergene Havzası' },
      { key: 'D', text: 'Taşeli Platosu' },
      { key: 'E', text: 'Yozgat Çevresi' }
    ],
    correctAnswer: 'A',
    explanation: "Iğdır Ovası, etrafı yüksek dağlarla çevrili bir çukurda yer aldığı için fön rüzgârlarının etkisiyle mikroklima özelliği gösterir ve pamuk yetişebilir.",
    videoTimestamp: '18:40',
    relatedVideoId: 'vid-3'
  }
];

export const INITIAL_PDF_NOTES = [
  {
    id: 'pdf-1',
    title: 'Osman Hoca ile Coğrafya Şifreleri (Kısa Kodlamalar)',
    topic: 'Genel Sınav Notları',
    fileSize: '3.4 MB',
    pageCount: 18,
    downloadCount: 4210,
    fileUrl: '#download-sifreler'
  },
  {
    id: 'pdf-2',
    title: "Türkiye Maden ve Enerji Santralleri Atlası (Renkli Haritalı)",
    topic: 'Madenler & Enerji',
    fileSize: '5.1 MB',
    pageCount: 12,
    downloadCount: 2850,
    fileUrl: '#download-madenler'
  },
  {
    id: 'pdf-3',
    title: 'ÖSYM Tarzı 100 Soru 100 Çözüm Deneme Föyü',
    topic: 'KPSS & YKS Deneme',
    fileSize: '4.8 MB',
    pageCount: 24,
    downloadCount: 3620,
    fileUrl: '#download-deneme-100'
  }
];

export const DEFAULT_ACTIVE_STREAM = {
  id: 'stream_active_live',
  title: '🔴 2026 KPSS Coğrafya: Haritalarla Soru Çözüm Kampı (Canlı Yayın)',
  topic: 'Genel Soru Çözümü & ÖSYM Tüyoları',
  videoId: 'gT8wN1h46c8',
  scheduledTime: new Date(Date.now() + 1000 * 60 * 120).toISOString(), // 2 hours from now
  isLiveNow: true,
  viewerCount: 342,
  description: "Osman Savaş ile KPSS Coğrafya'da 18'de 18 yapma stratejileri, canlı soru çözümü ve yayına gelen soruların anlık yanıtları."
};
