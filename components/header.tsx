export function Header() {
  return (
    <header className="bg-card border-b border-border shadow-sm">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-lg">D</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Document Generator</h1>
            <p className="text-sm text-muted-foreground">Create professional documents from templates</p>
          </div>
        </div>
      </div>
    </header>
  )
}
