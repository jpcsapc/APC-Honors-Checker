# Quick Setup Script for Feedback System

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "APC Honors Checker - Feedback System Setup" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env.local exists
if (Test-Path ".env.local") {
    Write-Host "✓ .env.local file found" -ForegroundColor Green
    
    # Check if GITHUB_TOKEN is set
    $content = Get-Content ".env.local" -Raw
    if ($content -match "GITHUB_TOKEN=(ghp_|github_pat_)") {
        Write-Host "✓ GITHUB_TOKEN appears to be configured" -ForegroundColor Green
        Write-Host ""
        Write-Host "Setup appears complete! To test:" -ForegroundColor Yellow
        Write-Host "1. Run: npm run dev" -ForegroundColor White
        Write-Host "2. Open: http://localhost:3000/feedback" -ForegroundColor White
        Write-Host "3. Submit a test feedback" -ForegroundColor White
    } elseif ($content -match "GITHUB_TOKEN=your_github") {
        Write-Host "⚠ GITHUB_TOKEN needs to be configured" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Steps to configure:" -ForegroundColor Yellow
        Write-Host "1. Go to: https://github.com/settings/personal-access-tokens" -ForegroundColor White
        Write-Host "2. Generate a fine-grained token for this repository only" -ForegroundColor White
        Write-Host "3. Set the Issues permission to read and write" -ForegroundColor White
        Write-Host "4. Copy the generated token" -ForegroundColor White
        Write-Host "5. Edit .env.local and replace 'your_github_token_here' with your token" -ForegroundColor White
    } else {
        Write-Host "⚠ GITHUB_TOKEN not found in .env.local" -ForegroundColor Yellow
        Write-Host "Please add: GITHUB_TOKEN=your_token_here" -ForegroundColor White
    }
} else {
    Write-Host "✗ .env.local file not found" -ForegroundColor Red
    Write-Host ""
    Write-Host "Creating .env.local from template..." -ForegroundColor Yellow
    
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env.local"
        Write-Host "✓ .env.local created successfully" -ForegroundColor Green
        Write-Host ""
        Write-Host "Next steps:" -ForegroundColor Yellow
        Write-Host "1. Go to: https://github.com/settings/personal-access-tokens" -ForegroundColor White
        Write-Host "2. Generate a fine-grained token for this repository, with Issues set to read and write" -ForegroundColor White
        Write-Host "3. Edit .env.local and add your token" -ForegroundColor White
    } else {
        Write-Host "✗ .env.example not found" -ForegroundColor Red
        Write-Host "Please create .env.local manually with:" -ForegroundColor White
        Write-Host "GITHUB_TOKEN=your_token_here" -ForegroundColor White
        Write-Host "GITHUB_OWNER=jpcsapc" -ForegroundColor White
        Write-Host "GITHUB_REPO=APC-Honors-Checker" -ForegroundColor White
    }
}

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "For detailed instructions, see:" -ForegroundColor Cyan
Write-Host "  - FEEDBACK_DOCUMENTATION.md" -ForegroundColor White
Write-Host "==================================" -ForegroundColor Cyan
