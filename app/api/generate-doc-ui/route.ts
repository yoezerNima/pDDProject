import { type NextRequest, NextResponse } from "next/server"
import { readFileSync } from "fs"
import { join } from "path"
import PizZip from "pizzip"
import Docxtemplater from "docxtemplater"

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json()

    const templatePath = join(process.cwd(), "public", "templates", "document.docx")
    const templateBuffer = readFileSync(templatePath)

    const templateData = {
      Title: body.Title || "",
      Problem: body.Problem || "",
      Objectives: body.Objectives || "",
      Requirements: body.Requirements || "",
      ManualSteps: body.ManualSteps || "",
      AutomationIdeas: body.AutomationIdeas || "",
    }

    const zip = new PizZip(templateBuffer)
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    })

    doc.render(templateData)
    const outputBuffer = doc.getZip().generate({
      type: "nodebuffer",
      compression: "DEFLATE",
    })

    // Return as file download for UI
    return new NextResponse(Buffer.from(outputBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": 'attachment; filename="generated.docx"',
      },
    })
  } catch (error) {
    console.error("[API] Error:", error)
    return NextResponse.json({ error: "Failed to generate document" }, { status: 500 })
  }
}
