# Legt den Zugangscode für die veröffentlichte Website fest (oder ändert ihn).
# Ausführen im Projektordner:  .\zugangscode-setzen.ps1
# Der Code wird nirgends gespeichert, nur sein Prüfwert (SHA-256) in js/zugang.js.
# Leere Eingabe schaltet die Abfrage aus.

$datei = Join-Path $PSScriptRoot 'js\zugang.js'

function Lies-Code($frage) {
  $sicher = Read-Host $frage -AsSecureString
  $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sicher)
  try { [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
}

$code = (Lies-Code 'Neuer Zugangscode (leer = Abfrage ausschalten)').Trim()
if ($code -ne '') {
  $nochmal = (Lies-Code 'Code wiederholen').Trim()
  if ($code -ne $nochmal) { Write-Host 'Die beiden Eingaben stimmen nicht überein. Nichts geändert.' -ForegroundColor Red; exit 1 }
  $sha = [Security.Cryptography.SHA256]::Create()
  $bytes = $sha.ComputeHash([Text.Encoding]::UTF8.GetBytes('fliegerhorst|' + $code))
  $hash = -join ($bytes | ForEach-Object { $_.ToString('x2') })
} else { $hash = '' }

$text = [IO.File]::ReadAllText($datei, [Text.Encoding]::UTF8)
$neu = [Text.RegularExpressions.Regex]::Replace($text, "const ZUGANG_HASH='[0-9a-f]*';", "const ZUGANG_HASH='$hash';")
[IO.File]::WriteAllText($datei, $neu, (New-Object Text.UTF8Encoding $false))

if ($hash) { Write-Host 'Zugangscode gesetzt. Jetzt in GitHub Desktop committen und hochladen.' -ForegroundColor Green }
else { Write-Host 'Abfrage ausgeschaltet.' -ForegroundColor Yellow }
