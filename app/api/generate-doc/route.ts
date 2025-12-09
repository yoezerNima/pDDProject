import { type NextRequest, NextResponse } from "next/server"
import { readFileSync } from "fs"
import { join } from "path"
import PizZip from "pizzip"
import Docxtemplater from "docxtemplater"

// Type definitions for API request/response
interface DocumentRequest {
  Title?: string
  ProblemStatement?: string
  Objectives?: string
  Requirements?: string
  ManualSteps?: string
  AutomationIdeas?: string
}

interface DocumentResponse {
  fileName: string
  fileBase64: string
}

// Validation schema for input
const validateInput = (data: unknown): data is DocumentRequest => {
  if (typeof data !== "object" || data === null) return false
  const obj = data as Record<string, unknown>
  // All fields are optional but should be strings if present
  for (const key of Object.keys(obj)) {
    if (typeof obj[key] !== "string" && obj[key] !== null && obj[key] !== undefined) {
      return false
    }
  }
  return true
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // Check API key authentication if configured
    const apiKey = request.headers.get("x-api-key")
    const expectedApiKey = process.env.DOCX_API_KEY

    if (expectedApiKey && apiKey !== expectedApiKey) {
      return NextResponse.json({ error: "Unauthorized: Invalid API key" }, { status: 401 })
    }

    // Parse request body
    let body: DocumentRequest
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: "Invalid JSON in request body" }, { status: 400 })
    }

    // Validate input
    if (!validateInput(body)) {
      return NextResponse.json({ error: "Invalid input: all fields must be strings" }, { status: 400 })
    }

    // Check request size (limit to 1MB)
    const contentLength = request.headers.get("content-length")
    if (contentLength && Number.parseInt(contentLength) > 1_000_000) {
      return NextResponse.json({ error: "Request payload too large (max 1MB)" }, { status: 413 })
    }

    // Load template file from /templates directory
    const templatePath = join(process.cwd(), "public", "Template.pdf")
    let templateBuffer: Buffer
    try {
      templateBuffer = readFileSync(templatePath)
    } catch (error) {
      console.error("[v0] Template file not found at:", templatePath)
      return NextResponse.json({ error: "Template file not found" }, { status: 500 })
    }

    // Create template data with exact input values (no modification)
    const templateData = {
      Title: body.Title || "",
      ProblemStatement: body.ProblemStatement || "",
      Objectives: body.Objectives || "",
      Requirements: body.Requirements || "",
      ManualSteps: body.ManualSteps || "",
      AutomationIdeas: body.AutomationIdeas || "",
    }

    // Process template using docxtemplater
    const zip = new PizZip(templateBuffer)
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    })

    // Inject data EXACTLY as received - no interpretation or modification
    doc.render(templateData)

    // Generate output document
    const outputBuffer = doc.getZip().generate({
      type: "nodebuffer",
      compression: "DEFLATE",
    })

    // Convert to base64 for Power Automate
    const fileBase64 = outputBuffer.toString("base64")

    // Return Power Automate–compatible JSON response
    const response: DocumentResponse = {
      fileName: "generated.docx",
      fileBase64: fileBase64,
    }

    return NextResponse.json(response, { status: 200 })
  } catch (error) {
    console.error("[v0] Error generating document:", error)
    return NextResponse.json({ error: "Internal server error while generating document" }, { status: 500 })
  }
}

// GET endpoint for health check
export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    status: "ok",
    message: "DOCX Generator API is running",
    version: "1.0.0",
  })
}
