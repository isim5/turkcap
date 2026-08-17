import { prisma } from "../src/lib/prisma.js";

async function main() {
  console.log("Seed işlemi başlatılıyor...");

  // 1. Örnek Kategori Oluştur
  const category = await prisma.category.create({
    data: {
      name: "Genel Nesneler ve Doğa",
    },
  });

  // 2. Örnek Resimler ve Sorular
  const dummyImages = [
    {
      url: "https://picsum.photos/id/10/800/600",
      question: "Fotoğraftaki manzaranın atmosferini ve ana ögelerini tanımlayınız.",
      categoryId: category.id,
    },
    {
      url: "https://picsum.photos/id/1060/800/600",
      question: "Görseldeki nesnenin kullanım amacını ve ortamı tarif ediniz.",
      categoryId: category.id,
    },
    {
      url: "https://picsum.photos/id/237/800/600",
      question: "Görseldeki canlıyı ve bulunduğu çevreyi detaylandırınız.",
      categoryId: category.id,
    },
  ];

  for (const img of dummyImages) {
    await prisma.image.create({ data: img });
  }

  console.log("Seed başarıyla tamamlandı! 1 kategori ve 3 resim eklendi.");
}

main()
  .catch((e) => {
    console.error("Seed hatası:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });