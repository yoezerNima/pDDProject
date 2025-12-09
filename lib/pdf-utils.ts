export interface ProjectData {
  title: string
  problemStatement: string
  objectives: string[]
  processSteps: string[]
  requirements: string[]
  automationIdeas: string[]
}

export const formatObjectivesList = (objectives: string[]): string => {
  return objectives.length > 0 ? objectives.map((obj) => `• ${obj}`).join("\n") : "No objectives specified"
}

export const formatProcessSteps = (steps: string[]): string => {
  return steps.length > 0 ? steps.map((step, i) => `${i + 1}. ${step}`).join("\n") : "No steps specified"
}

export const formatRequirementsList = (requirements: string[]): string => {
  return requirements.length > 0 ? requirements.map((req) => `• ${req}`).join("\n") : "No requirements specified"
}

export const formatAutomationIdeas = (ideas: string[]): string => {
  return ideas.length > 0 ? ideas.map((idea) => `• ${idea}`).join("\n") : "No automation ideas specified"
}
