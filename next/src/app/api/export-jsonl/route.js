import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    // İsteğe göre belirli bir kategori ID'si ile filtreleme (URL Query Param)
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("categoryId");

    const whereCondition = {
      status: "COMPLETED",
      ...(categoryId ? { image: { categoryId } } : {}),
    };

    // Tamamlanmış tüm etiketleri resim ve kategori bilgisiyle çek
    const labels = await prisma.label.findMany({
      where: whereCondition,
      include: {
        image: {
          select: {
            url: true,
            question: true,
            category: { select: { name: true } },
          },
        },
        user: {
          select: {
            username: true,
          },
        },
      },
    });

    if (labels.length === 0) {
      return NextResponse.json(
        { error: "İndirilecek tamamlanmış veri bulunamadı." },
        { status: 404 }
      );
    }

    // JSONL Satırlarını Oluşturma
    const jsonlLines = labels.map((item) =>
      JSON.stringify({
        image_url: item.image.url,
        category: item.image.category.name,
        question: item.image.question,
        description: item.description,
        keywords: item.keywords,
        labeled_by: item.user?.username || "Anonymous",
        created_at: item.createdAt,
      })
    );

    const jsonlContent = jsonlLines.join("\n");

    // Dosya olarak indirtme yanıtı
    return new NextResponse(jsonlContent, {
      status: 200,
      headers: {
        "Content-Type": "application/x-jsonlines; charset=utf-8",
        "Content-Disposition": `attachment; filename="labeled_dataset_${Date.now()}.jsonl"`,
      },
    });
  } catch (error) {
    console.error("JSONL Aktarım Hatası:", error);
    return NextResponse.json(
      { error: "Veri dışa aktarılırken sunucu hatası oluştu." },
      { status: 500 }
    );
  }
}