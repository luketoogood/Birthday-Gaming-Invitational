$env:PATH = "C:\Program Files\nodejs;" + $env:PATH
Set-Location "C:\Users\Luke\Documents\LukesBirthdayWebsite\gaming-invitational"
Write-Host "--- Vercel CLI version ---"
npx vercel --version
Write-Host "--- Vercel project link status ---"
Get-Content ".vercel\project.json" -ErrorAction SilentlyContinue
