"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Sun, Moon, Globe, LogOut, LayoutDashboard } from "lucide-react"

export default function Navbar({ session, handleSignIn, handleSignOut }) {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  
  return (
    <header className="w-full border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* Sol: Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/30">
            <span className="text-xs font-black text-primary">TC</span> 
          </div>
          <span>TurkCap</span>
        </Link>

        {/* Orta: Sayfa İçi Kaydırma Linkleri */}
        <nav className="hidden md:flex items-center gap-1 bg-secondary/40 p-1 rounded-lg border border-border/50">
          <a href="#proje-hakkinda" className="px-3 py-1.5 text-sm font-medium hover:bg-background rounded-md transition-all">
            Hakkımızda
          </a>
          <a href="#nasil-calisir" className="px-3 py-1.5 text-sm font-medium hover:bg-background rounded-md transition-all">
            Nasıl Çalışır?
          </a>
          <a href="#sss" className="px-3 py-1.5 text-sm font-medium hover:bg-background rounded-md transition-all">
            SSS
          </a>
        </nav>

        {/* Sağ: Tema, Dil & Dinamik Giriş/Çıkış */}
        <div className="flex items-center gap-3">
          <button className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
            <Globe className="w-4 h-4" />
            <span>TR</span>
          </button>

          {/* Tema Değiştirme Butonu */}
          <Button 
            variant="ghost" 
            size="icon" 
            className="w-9 h-9"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {mounted && theme === "dark" ? (
              <Sun className="w-4 h-4 text-yellow-400 transition-all" />
            ) : (
              <Moon className="w-4 h-4 transition-all" />
            )}
            <span className="sr-only">Tema Değiştir</span>
          </Button>

          {/* OTURUM DURUMUNA GÖRE DEĞİŞEN ALAN */}
          {session ? (
            <div className="flex items-center gap-2">
              <Link href="/dashboard">
                <Button size="sm" variant="outline" className="gap-2">
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Panel</span>
                </Button>
              </Link>

              <form action={handleSignOut}>
                <Button type="submit" size="sm" variant="destructive" className="gap-2">
                  <LogOut className="w-4 h-4" />
                  <span>Çıkış</span>
                </Button>
              </form>
            </div>
          ) : (
            <form action={handleSignIn}>
              <Button type="submit" size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                Giriş Yap
              </Button>
            </form>
          )}

        </div>

      </div>
    </header>
  )
}