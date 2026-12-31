import Link from "next/link"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background">
      <Header backHref="/" />
      <main className="max-w-4xl mx-auto px-6 py-24 text-center">
        <h1 className="text-3xl font-semibold mb-3">Page not found</h1>
        <p className="text-muted-foreground mb-8">
          This page doesn&apos;t exist or was removed. Check the link, or go back to the home page.
        </p>
        <Button asChild>
          <Link href="/">Go to the home page</Link>
        </Button>
      </main>
      <Footer />
    </div>
  )
}
