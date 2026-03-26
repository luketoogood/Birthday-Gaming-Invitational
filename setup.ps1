$env:PATH = "C:\Program Files\nodejs;" + $env:PATH
Set-Location "C:\Users\Luke\Documents\LukesBirthdayWebsite\gaming-invitational"
$env:DATABASE_URL = "postgres://placeholder:placeholder@localhost/placeholder"
npm run build 2>&1
Write-Host "Exit code: $LASTEXITCODE"
