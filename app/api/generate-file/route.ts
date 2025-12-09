import { type NextRequest, NextResponse } from "next/server"
import { PDFDocument, rgb } from "pdf-lib"

interface ProjectData {
  title: string
  problemStatement: string
  objectives: string[]
  processSteps: string[]
  requirements: string[]
  automationIdeas: string[]
}

function validateProjectData(data: unknown): data is ProjectData {
  if (!data || typeof data !== "object") return false

  const obj = data as Record<string, unknown>

  return (
    typeof obj.title === "string" &&
    typeof obj.problemStatement === "string" &&
    Array.isArray(obj.objectives) &&
    obj.objectives.every((item) => typeof item === "string") &&
    Array.isArray(obj.processSteps) &&
    obj.processSteps.every((item) => typeof item === "string") &&
    Array.isArray(obj.requirements) &&
    obj.requirements.every((item) => typeof item === "string") &&
    Array.isArray(obj.automationIdeas) &&
    obj.automationIdeas.every((item) => typeof item === "string")
  )
}

function generateTemplate(data: ProjectData): string {
  const objectivesList = data.objectives.map((obj) => `• ${obj}`).join("\n")
  const stepsList = data.processSteps.map((step, i) => `${i + 1}. ${step}`).join("\n")
  const requirementsList = data.requirements.map((req) => `• ${req}`).join("\n")
  const automationList = data.automationIdeas.map((idea) => `• ${idea}`).join("\n")

  return `PROJECT DOCUMENTATION

TITLE
${data.title}

PROBLEM STATEMENT
${data.problemStatement}

OBJECTIVES
${objectivesList || "No objectives specified"}

PROCESS STEPS
${stepsList || "No steps specified"}

REQUIREMENTS
${requirementsList || "No requirements specified"}

AUTOMATION IDEAS
${automationList || "No automation ideas specified"}`
}

async function generatePDF(templateText: string): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create()
  const page = pdfDoc.addPage([612, 792]) // Standard letter size

  const fontSize = 11
  const lineHeight = 14
  const marginLeft = 40
  const marginTop = 40
  const marginRight = 40
  const pageWidth = 612
  const pageHeight = 792
  const maxWidth = pageWidth - marginLeft - marginRight

  const lines = templateText.split("\n")
  let currentY = pageHeight - marginTop

  for (const line of lines) {
    // Word wrapping for long lines
    const wrappedLines = wrapText(line, maxWidth, fontSize)

    for (const wrappedLine of wrappedLines) {
      if (currentY < 40) {
        // Create new page if needed
        currentY = pageHeight - marginTop
        pdfDoc.addPage([612, 792])
      }

      page.drawText(wrappedLine, {
        x: marginLeft,
        y: currentY,
        size: fontSize,
        color: rgb(0, 0, 0),
      })

      currentY -= lineHeight
    }
  }

  return Buffer.from(await pdfDoc.save())
}

function wrapText(text: string, maxWidth: number, fontSize: number): string[] {
  const charWidth = fontSize * 0.5 // Approximate character width
  const charsPerLine = Math.floor(maxWidth / charWidth)
  const lines: string[] = []
  let currentLine = ""

  for (const word of text.split(" ")) {
    if ((currentLine + word).length > charsPerLine) {
      if (currentLine) lines.push(currentLine)
      currentLine = word
    } else {
      currentLine += (currentLine ? " " : "") + word
    }
  }

  if (currentLine) lines.push(currentLine)
  return lines
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    if (!validateProjectData(data)) {
      return NextResponse.json(
        {
          error:
            "Invalid request data. Required fields: title, problemStatement, objectives, processSteps, requirements, automationIdeas",
        },
        { status: 400 },
      )
    }

    // Generate template content
    const templateContent = generateTemplate(data)

    // Generate PDF
    const pdfBuffer = await generatePDF(templateContent)

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="project-document.pdf"',
        "Access-Control-Allow-Origin": "*",
      },
    })
  } catch (error) {
    console.error("[v0] Error generating file:", error)
    return NextResponse.json(
      {
        error: "Failed to generate file",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
