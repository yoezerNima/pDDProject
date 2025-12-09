import { type NextRequest, NextResponse } from "next/server"

interface RequestBody {
  template: string
  fields: Record<string, string>
}

export async function POST(request: NextRequest) {
  try {
    const { template, fields }: RequestBody = await request.json()

    if (!template) {
      return NextResponse.json({ error: "No template provided" }, { status: 400 })
    }

    let content = template
    Object.entries(fields).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`
      if (value.trim()) {
        content = content.split(placeholder).join(value)
      } else {
        // Leave blank if field is empty
        content = content.split(placeholder).join("")
      }
    })

    return NextResponse.json({ content })
  } catch (error) {
    console.error("[v0] Error generating document:", error)
    return NextResponse.json({ error: "Failed to generate document" }, { status: 500 })
  }
}
