import { z } from "zod";

export const labelSchema = z.object({
  imageId: z.string().min(1, "Görsel ID boş olamaz."),
  description: z
    .string()
    .trim()
    .min(1, "Açıklama alanı boş bırakılamaz.")
    .refine(
      (text) => {
        // Kelime sayısını hesaplama (fazla boşlukları temizler)
        const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
        return wordCount >= 8 && wordCount <= 20;
      },
      {
        message: "Açıklama cümlesi 8 ile 20 kelime arasında olmalıdır.",
      }
    ),
  keywords: z
    .array(z.string().trim().min(1, "Anahtar kelime boş olamaz."))
    .length(3, "Tam olarak 3 adet anahtar kelime girmelisiniz."),
});