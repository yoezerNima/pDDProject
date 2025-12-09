# Power Automate Integration Guide

## Overview
This document generator API is designed to work seamlessly with Microsoft Power Automate. The API accepts HTTP requests with document data and returns base64-encoded DOCX files.

## API Endpoint
- **Base URL**: `https://your-vercel-deployment.vercel.app`
- **Endpoint**: `/api/generate-doc`
- **Method**: `POST`
- **Content-Type**: `application/json`

## Request Payload
\`\`\`json
{
  "Title": "Document Title",
  "Problem": "Problem statement here...",
  "Objectives": "Objectives text...",
  "Requirements": "Requirements text...",
  "Steps": "Steps text..."
}
\`\`\`

### Field Specifications
- **Title** (string): Main document title
- **Problem** (string): Problem statement or context
- **Objectives** (string): Objectives or goals
- **Requirements** (string): Requirements or specifications
- **Steps** (string): Detailed steps or procedures

All fields are optional. Empty fields will leave placeholders blank in the template.

## Response Format
\`\`\`json
{
  "fileName": "generated.docx",
  "fileBase64": "<base64-encoded-docx-binary>"
}
\`\`\`

## Power Automate Setup Steps

### Step 1: Create HTTP Action
1. In Power Automate, add an **HTTP** action
2. Configure:
   - **Method**: `POST`
   - **URI**: `https://your-vercel-deployment.vercel.app/api/generate-doc`
   - **Headers**: 
     \`\`\`
     Content-Type: application/json
     \`\`\`
   - **Body**:
     \`\`\`json
     {
       "Title": "Your Title Here",
       "Problem": "Your Problem Here",
       "Objectives": "Your Objectives Here",
       "Requirements": "Your Requirements Here",
       "Steps": "Your Steps Here"
     }
     \`\`\`

### Step 2: Parse Response
Add a **Parse JSON** action to parse the HTTP response:
\`\`\`json
{
  "type": "object",
  "properties": {
    "fileName": {
      "type": "string"
    },
    "fileBase64": {
      "type": "string"
    }
  }
}
\`\`\`

### Step 3: Create File
Use a **Create file** action (SharePoint, OneDrive, etc.):
- **File name**: `@{body('Parse_JSON')['fileName']}`
- **File content**: `@{base64ToBinary(body('Parse_JSON')['fileBase64'])}`

## Authentication (Optional)
To enable API key authentication:

1. Set environment variable in Vercel:
   \`\`\`
   DOCX_API_KEY=your-secret-key
   \`\`\`

2. Add header to Power Automate HTTP action:
   \`\`\`
   x-api-key: your-secret-key
   \`\`\`

## Example Power Automate Flow

\`\`\`
HTTP (POST)
  ↓
Parse JSON
  ↓
Create File (base64 decoded)
  ↓
Success
\`\`\`

## Error Handling

The API returns standard HTTP status codes:
- `200`: Success
- `400`: Invalid input (missing or malformed JSON)
- `401`: Unauthorized (invalid API key)
- `413`: Request too large (>1MB)
- `500`: Server error

Example error response:
\`\`\`json
{
  "error": "Error message describing the issue"
}
\`\`\`

## Testing

### Using cURL
\`\`\`bash
curl -X POST https://your-vercel-deployment.vercel.app/api/generate-doc \
  -H "Content-Type: application/json" \
  -d '{
    "Title": "Test Document",
    "Problem": "This is a test",
    "Objectives": "Testing the API",
    "Requirements": "None",
    "Steps": "Step 1, Step 2"
  }'
\`\`\`

### Using Postman
1. Create new POST request
2. URL: `https://your-vercel-deployment.vercel.app/api/generate-doc`
3. Headers: `Content-Type: application/json`
4. Body (raw JSON): Use payload example above
5. Send and check response

## Template Setup

1. Create a Word document (.docx) with placeholders:
   \`\`\`
   {{Title}}
   {{Problem}}
   {{Objectives}}
   {{Requirements}}
   {{Steps}}
   \`\`\`

2. Save as `/public/templates/document.docx`

3. Redeploy to Vercel

## Deployment Checklist

- [ ] Template file placed at `/public/templates/document.docx`
- [ ] API route tested locally with `npm run dev`
- [ ] Deployed to Vercel
- [ ] Test API with sample payload
- [ ] Configure Power Automate with correct endpoint URL
- [ ] Test end-to-end flow in Power Automate
- [ ] Optional: Enable API key authentication in Vercel environment variables
