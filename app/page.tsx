"use client"

import { Header } from "@/components/header"
import { DocumentGenerator } from "@/components/document-generator"

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-background to-muted">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <DocumentGenerator />
        </div>
      </div>
    </main>
  )
}
