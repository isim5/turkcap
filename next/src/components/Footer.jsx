"use client"

import { usePathname } from "next/navigation"
import { ExternalLink } from "lucide-react"

export default function Footer({ handleSignIn }) {
  const pathname = usePathname()

  if (pathname?.startsWith("/dashboard")) return null

  return (
    <footer className="w-full border-t border-border bg-card mt-auto py-12">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
        
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="font-bold tracking-tight text-base">TurkCap</span>
          </div>
          <p className="text-muted-foreground text-xs leading-relaxed max-w-xs">
            Türk Kültürüne Duyarlı Veri Seti Toplama ve Etiketleme Platformu.
          </p>
        </div>

        <div className="space-y-2">
          <h4 className="font-semibold text-foreground">Hızlı Bağlantılar</h4>
          <ul className="space-y-1.5 text-xs text-muted-foreground">
            <li><a href="#proje-hakkinda" className="hover:text-primary transition-colors">Hakkımızda</a></li>
            <li><a href="#nasil-calisir" className="hover:text-primary transition-colors">Nasıl Çalışır?</a></li>
            <li><a href="#sss" className="hover:text-primary transition-colors">SSS</a></li>
          </ul>
        </div>

        <div className="space-y-2">
          <h4 className="font-semibold text-foreground">İletişim & Katkı</h4>
          <p className="text-xs text-muted-foreground">
            Proje hakkında sorularınız veya iş birliği talepleriniz için iletişime geçebilirsiniz.
          </p>
          <form action={handleSignIn} className="pt-1">
            <button type="submit" className="text-xs text-primary font-medium inline-flex items-center gap-1 hover:underline">
              <span>Ankete / Panele Git</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </form>
        </div>

      </div>

      <div className="container mx-auto px-4 border-t border-border/50 mt-8 pt-6 text-center text-xs text-muted-foreground">
        © 2026 TurkCap Projesi. Tüm hakları saklıdır.
      </div>
    </footer>
  )
}