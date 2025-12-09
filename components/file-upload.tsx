"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface FileUploadProps {
  onTemplateLoaded: (content: string) => void
}

export function FileUpload({ onTemplateLoaded }: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) {
      processFile(file)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      processFile(file)
    }
  }

  const processFile = async (file: File) => {
    setSelectedFile(file)
    setIsLoading(true)

    try {
      const content = await file.text()
      onTemplateLoaded(content)
    } catch (error) {
      console.error("[v0] Error reading file:", error)
      alert("Error reading file. Please ensure it's a valid text-based format.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Step 1: Upload Template</CardTitle>
        <CardDescription>Upload your document template with placeholder fields</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragging ? "border-primary bg-primary/5" : "border-border bg-muted/30 hover:bg-muted/50"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="space-y-2">
            <svg
              className="w-12 h-12 mx-auto text-muted-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <p className="text-foreground font-medium">Drag and drop your template here</p>
            <p className="text-sm text-muted-foreground">or click to browse files</p>
          </div>
          <input
            type="file"
            onChange={handleFileChange}
            className="hidden"
            id="file-input"
            accept=".txt,.docx,.pdf,.html"
            disabled={isLoading}
          />
        </div>

        <label htmlFor="file-input">
          <Button asChild variant="outline" className="w-full cursor-pointer bg-transparent" disabled={isLoading}>
            <span>{isLoading ? "Loading..." : "Browse Files"}</span>
          </Button>
        </label>

        {selectedFile && (
          <div className="p-4 bg-accent/10 border border-accent rounded-lg">
            <p className="text-sm font-medium text-accent-foreground">Selected: {selectedFile.name}</p>
            <p className="text-xs text-muted-foreground mt-1">{(selectedFile.size / 1024).toFixed(2)} KB</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelectedFile(null)
                onTemplateLoaded("")
              }}
              className="mt-2 text-destructive hover:text-destructive"
            >
              Remove
            </Button>
          </div>
        )}

        <div className="p-4 bg-muted rounded-lg">
          <h4 className="text-sm font-semibold text-foreground mb-2">Template Format</h4>
          <p className="text-xs text-muted-foreground leading-relaxed mb-2">
            Use double curly brace placeholders for dynamic fields:
          </p>
          <code className="text-xs bg-background px-2 py-1 rounded text-primary block overflow-x-auto">
            {`{{Title}} {{Problem}} {{Objectives}} {{Requirements}} {{Steps}}`}
          </code>
          <p className="text-xs text-muted-foreground leading-relaxed mt-2">
            All content will be replaced EXACTLY as entered. Formatting and line breaks are preserved.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
