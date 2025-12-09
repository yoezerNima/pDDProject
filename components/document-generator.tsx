"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Spinner } from "@/components/ui/spinner"

interface FormData {
  Title: string
  ProblemStatement: string
  Objectives: string
  Requirements: string
  ManualSteps: string
  AutomationIdeas: string
}

export function DocumentGenerator() {
  const [formData, setFormData] = useState<FormData>({
    Title: "",
    ProblemStatement: "",
    Objectives: "",
    Requirements: "",
    ManualSteps: "",
    AutomationIdeas: "",
  })

  const [isGenerating, setIsGenerating] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")

  const handleFieldChange = (key: keyof FormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  const handleGenerateAndDownload = async () => {
    if (!Object.values(formData).some((v) => v.trim())) {
      alert("Please fill in at least one field")
      return
    }

    setIsGenerating(true)
    setSuccessMessage("")

    try {
      const response = await fetch("/api/generate-doc-ui", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error("Failed to generate document")
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${formData.Title || "generated"}.docx`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      setSuccessMessage("Document generated and downloaded successfully!")
      setTimeout(() => setSuccessMessage(""), 3000)
    } catch (error) {
      console.error("[v0] Error generating document:", error)
      alert("Error generating document. Please check your input and try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Document Generator</CardTitle>
        <CardDescription>Fill in the fields below to generate your document</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 flex-1 flex flex-col">
        <div className="space-y-4 flex-1 overflow-y-auto">
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-medium">
              Title
            </Label>
            <Input
              id="title"
              placeholder="Enter document title"
              value={formData.Title}
              onChange={(e) => handleFieldChange("Title", e.target.value)}
              className="bg-input border-border"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="problem-statement" className="text-sm font-medium">
              Problem Statement
            </Label>
            <Textarea
              id="problem-statement"
              placeholder="Enter problem statement"
              value={formData.ProblemStatement}
              onChange={(e) => handleFieldChange("ProblemStatement", e.target.value)}
              className="bg-input border-border min-h-24 resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="objectives" className="text-sm font-medium">
              Objectives
            </Label>
            <Textarea
              id="objectives"
              placeholder="Enter objectives"
              value={formData.Objectives}
              onChange={(e) => handleFieldChange("Objectives", e.target.value)}
              className="bg-input border-border min-h-24 resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="requirements" className="text-sm font-medium">
              Requirements
            </Label>
            <Textarea
              id="requirements"
              placeholder="Enter requirements"
              value={formData.Requirements}
              onChange={(e) => handleFieldChange("Requirements", e.target.value)}
              className="bg-input border-border min-h-24 resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="manual-steps" className="text-sm font-medium">
              Manual Steps
            </Label>
            <Textarea
              id="manual-steps"
              placeholder="Enter manual steps"
              value={formData.ManualSteps}
              onChange={(e) => handleFieldChange("ManualSteps", e.target.value)}
              className="bg-input border-border min-h-24 resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="automation-ideas" className="text-sm font-medium">
              Automation Ideas
            </Label>
            <Textarea
              id="automation-ideas"
              placeholder="Enter automation ideas"
              value={formData.AutomationIdeas}
              onChange={(e) => handleFieldChange("AutomationIdeas", e.target.value)}
              className="bg-input border-border min-h-24 resize-none"
            />
          </div>
        </div>

        {successMessage && (
          <div className="p-3 bg-green-50 border border-green-200 rounded text-green-700 text-sm">{successMessage}</div>
        )}

        <div className="border-t border-border pt-4">
          <Button
            onClick={handleGenerateAndDownload}
            disabled={isGenerating}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {isGenerating ? (
              <>
                <Spinner className="mr-2 h-4 w-4" />
                Generating...
              </>
            ) : (
              "Generate & Download DOCX"
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
