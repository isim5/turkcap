// config/surveyQuestions.js

export const DEMOGRAPHIC_QUESTIONS = [
  {
    id: "age",
    title: "Aşağıdaki yaş gruplarından hangisi sizin yaşınızın bulunduğu aralığı belirtir?",
    type: "single_choice",
    options: ["18-29 yaş", "30-39 yaş", "40-49 yaş", "50-59 yaş", "60 yaş ve sonrası"]
  },
  {
    id: "gender",
    title: "Cinsiyetiniz nedir?",
    type: "single_choice",
    options: ["Kadın", "Erkek"]
  },
  {
    id: "education",
    title: "Tamamladığınız en yüksek okul/eğitim seviyesi nedir?",
    subtitle: "Halihazırda bir okula kayıtlıysanız, tamamladığınız en yüksek derecenizi belirtiniz.",
    type: "single_choice",
    options: [
      "İlkokul (1-5 yıl)",
      "Orta okul (6-8 yıl)",
      "Lise (9-12 yıl)",
      "Önlisans (2 yıllık üniversite)",
      "Lisans (4 yıllık üniversite)",
      "Yüksek Lisans (Master derecesi)",
      "Doktora (PhD)"
    ]
  },
  {
    id: "occupation",
    title: "Çalışma durumunuz (mesleğiniz) nedir?",
    type: "single_choice",
    options: ["Öğrenci", "Evhanımı", "Tam zamanlı çalışan", "Yarı zamanlı çalışan", "Serbest meslek", "İşsiz", "Emekli", "Diğer"]
  },
  {
    id: "diagnosis",
    title: "Yetkili bir tıp uzmanı/hekim tarafından size resmi olarak herhangi bir nörolojik veya psikiyatrik muayene tanısı konuldu mu?",
    type: "single_choice",
    options: ["Evet", "Hayır", "Belirtmek istemiyorum"]
  },
  {
    id: "country",
    title: "Şu an ikamet ettiğiniz ülke neresidir?",
    type: "single_choice",
    options: ["Türkiye", "Birleşik Krallık", "Almanya", "Amerika Birleşik Devletleri", "İsviçre", "Diğer"]
  },
  {
    id: "languages_count",
    title: "Günlük yaşamınızda aktif olarak kaç dil konuşuyor ve kullanıyorsunuz?",
    type: "single_choice",
    options: ["Sadece Türkçe", "Türkçe ve Türkçenin dışında en az bir veya daha fazla dil"]
  },

  // --- KOŞULLU SORULAR (Sadece Türkçe dışı dil bilenler için) ---
  {
    id: "other_languages",
    title: "Türkçe dışında hangi dilleri konuşabiliyorsunuz?",
    subtitle: "Konuştuğunuz tüm dilleri seçin.",
    type: "multiple_choice",
    condition: (answers) => answers.languages_count === "Türkçe ve Türkçenin dışında en az bir veya daha fazla dil",
    options: ["İngilizce", "Almanca", "Arapça", "Çerkezce", "Kürtçe", "Lazca", "Diğer"]
  },
  {
    id: "language_ages",
    title: "Aşağıdaki dilleri hangi yaşta öğrendiniz?",
    subtitle: "Yalnızca numara giriniz.",
    type: "inputs_per_language",
    condition: (answers) => answers.languages_count === "Türkçe ve Türkçenin dışında en az bir veya daha fazla dil"
  },
  {
    id: "language_percentages",
    title: "Zamanınızın yüzde kaçında Türkçe ve belirttiğiniz diğer dilleri konuşuyorsunuz?",
    subtitle: "Girilen değerler toplamı 100 olacak şekilde giriş yapınız.",
    type: "percentage_inputs",
    condition: (answers) => answers.languages_count === "Türkçe ve Türkçenin dışında en az bir veya daha fazla dil"
  },

  // --- PDF SONUNDAKİ LIKERT ÖLÇEKLİ DİL YETENEĞİ DERECELENDİRMESİ ---
  {
    id: "language_skills_matrix",
    title: "Dil Yeteneği Derecelendirmesi",
    subtitle: "Türkçe ve belirttiğiniz diğer diller konusunda ne kadar rahat olduğunuzu anlamak isteriz. Lütfen her beceri için 1-5 arası uygun puanı seçiniz.",
    type: "language_likert_matrix"
  }
];