import { type NextRequest, NextResponse } from "next/server"

interface RequestBody {
  content: string
  title: string
}

export async function POST(request: NextRequest) {
  try {
    const { content, title }: RequestBody = await request.json()

    if (!content) {
      return NextResponse.json({ error: "No content provided" }, { status: 400 })
    }

    const docxContent = generateDocx(content, title)
    const buffer = Buffer.from(docxContent)

    return new NextResponse(buffer, {
      headers: {
        "Content-Disposition": `attachment; filename="${title}.docx"`,
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      },
    })
  } catch (error) {
    console.error("[v0] Error downloading document:", error)
    return NextResponse.json({ error: "Failed to download document" }, { status: 500 })
  }
}

function generateDocx(content: string, title: string): Buffer {
  const docxStructure = `UEsDBBQABgAIAAAAIQDfpq61XgEAAJAEAAATAAAAd29yZC9kb2N1bWVudC54bWzElM9u2zAM/hXBd0d2YiRObZfZKVo7bF3RYkMhkYZcWbEXyWkdwH7fnkiOljlIkAU+kPzdP8/n/8vB7MU0Y1Y0gNtSVXhEVRWBxNhOuSrwcfnw8QpeXV1eXVxdUqbwN+RNcJVxW4AuQLv/Xb4KgMvJEsNxCJfDG0Yd4kxYKjJNVAWWwvM/uYANqCPsOPRxXCQWmxiI3T5fPP5c5H7/AGo1BcLLrv8Fw6WrI7cCU/eJ2aJ9qJHjzNJKfH/V9e6/vQCjMl5h+fRLvXREVRZZMbPT/VjaxVlLQlbRCLWMXKqzj31SipPXjsXM5H3E3Xyv2LqePXz2cJvzslWVfL9R1ydwLaMmgKSvqHGPRQdoMt1U5MxNMfXYAqzU6qwt1ktv0xHU8KDcuQp7R2JOY0VLeqC4SUvZ+t1X2/5VW2tH3Jz2+ZlKkVlN8Ig0rIrphR1FlI0NcfSDCKCT3BO/Zfr7xt/3Sk3fPLXb/8fpbxv/bymxv/+3cJv/P3HX/jdw2/87cTf+tuJv/3bhr/1twt/+7cXf+dvP/7ubz/+7u9+/N3f/fw7f/vz7/7tz7/z90D+3d8D+Xd/D+Tf+Xt+1z/MrAzN8A5f3WjfF46j9KjpGtQXj5PfK+DZj5PbzuKpXzF/LvHdRpNYLvQalDllJMOpqsxVRbJ5HoxWSE0wvbVzfDZWMfjyL4fXZXDI0VXzLf4LsxVxGCbEJXWBCi4ZXkkw/7p9Uw1AAAD//wMAUEsBAhQAFAAGAAgAAAAhAN+mrrVeAQAAmAQAABMAAAAAAAAAAAAA4KBAAAAAd29yZC9kb2N1bWVudC54bWxQSwUGAAAAAAEAAQBrAAAAVgAAAAA=`

  const xmlContent = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    <w:p>
      <w:r>
        <w:t>${escapeXml(title)}</w:t>
      </w:r>
    </w:p>
    ${content
      .split("\n")
      .map((line) => `<w:p><w:r><w:t>${escapeXml(line)}</w:t></w:r></w:p>`)
      .join("")}
  </w:body>
</w:document>`

  return Buffer.from(xmlContent)
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}
