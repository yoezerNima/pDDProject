export interface DocumentPayload {
  Title: string
  ProblemStatement: string
  Objectives: string
  Requirements: string
  ManualSteps: string
  AutomationIdeas: string
}

export interface DocumentResponse {
  fileName: string
  fileBase64: string
}

/**
 * Generate document for Power Automate integration
 * Returns base64-encoded DOCX suitable for Power Automate workflows
 */
export async function generateDocumentForPowerAutomate(
  payload: DocumentPayload,
  apiKey?: string,
): Promise<DocumentResponse> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  }

  if (apiKey) {
    headers["x-api-key"] = apiKey
  }

  const response = await fetch("/api/generate-doc", {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`)
  }

  return response.json()
}

/**
 * Generate document for direct download from UI
 * Returns blob for immediate file download
 */
export async function generateDocumentForDownload(payload: DocumentPayload): Promise<Blob> {
  const response = await fetch("/api/generate-doc-ui", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error(`Failed to generate document: ${response.statusText}`)
  }

  return response.blob()
}
