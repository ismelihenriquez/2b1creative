# PowerShell 7. Only uses the local email templates and a short-lived Resend sending key.
param([switch]$DryRun)
$ErrorActionPreference = 'Stop'
$receiver = 'hello@2b1creative.com'
$site = Join-Path $PSScriptRoot '..'
Push-Location -LiteralPath $site
try {
  $json = @'
import {welcome,message} from './netlify/lib/brief-email.mjs';
const email='hello@2b1creative.com';
const brief={
  contact:{name:'Alex Example',business:'Paper Studio (synthetic test)',email:'owner@example.invalid',phone:'+1 202 555 0119'},
  company:{types:['Service-based business'],industry:'Design'},
  actions:{actions:['Contact our team'],priority:'Contact our team'},
  team:{contacts:[{name:'Sample Contact',email:'other@example.invalid',method:'Contact me first',role:'Design'}]},
  support:{extra:'Synthetic test only. No project, payment or invitation.'},
  package:{tier:'experience'},review:{agreement:true,consent:true}
};
// Carry only ASCII across Windows console code pages.
console.log(Buffer.from(JSON.stringify([welcome('experience',email),message(brief,'experience',email)]),'utf8').toString('base64'));
'@ | node --input-type=module
  if ($LASTEXITCODE -ne 0) { throw 'Unable to load templates.' }
} finally { Pop-Location }
$utf8 = [Text.UTF8Encoding]::new($false,$true)
$messages = $utf8.GetString([Convert]::FromBase64String($json)) | ConvertFrom-Json
if ($messages.Count -ne 2) { throw 'Expected exactly two templates.' }
$batch = @()
foreach ($m in $messages) {
  if ($m.to.Count -ne 1 -or $m.to[0] -cne $receiver -or $m.reply_to -cne $receiver -or $m.from -cne '2B1 Creative <briefs@updates.2b1creative.com>') { throw 'Address mismatch.' }
  $batch += [ordered]@{
    from='2B1 Creative <briefs@updates.2b1creative.com>'
    to=@('hello@2b1creative.com')
    reply_to='hello@2b1creative.com'
    subject="[2B1 QA ONLY] $($m.subject)"
    html=$m.html.Replace('<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">','<div style="background:#101010;color:white;text-align:center;padding:10px">INTERNAL TEST ONLY · No purchase or booking</div><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">')
    text="INTERNAL TEST ONLY - No purchase or booking.`n`n$($m.text)"
  }
}
Write-Host "Two internal tests only. To and Reply-To $receiver"
$batch | ForEach-Object { Write-Host $_.subject }
foreach ($mail in $batch) {
  $wire = $utf8.GetBytes(($mail | ConvertTo-Json -Compress))
  $decoded = $utf8.GetString($wire) | ConvertFrom-Json
  if ($decoded.html -notmatch "We’ll" -or $decoded.html -notmatch '14–30' -or $decoded.html -notmatch ' · ' -or
      $decoded.text -notmatch '14–30' -or $decoded.html -match 'ΓÇ|┬╖|�|â€|Ã' -or $decoded.subject -match 'Γ|┬|�') {
    throw 'UTF-8 round trip failed. No messages sent.'
  }
}
if (!$batch[0].html.Contains('↗') -or !$batch[0].subject.Contains(' · ')) { throw 'Check welcome symbols' }
if ($DryRun) { Write-Host 'Both UTF-8 payloads passed. No network activity.'; return }
$token=Read-Host 'Paste your temporary domain-restricted Resend sending key here (hidden), then press Enter. Ctrl+C cancels' -AsSecureString
try {
  if ($token.Length -lt 16) {throw 'No valid key entered.'}
  for ($i=0;$i -lt 2;$i++) {
    $body=$utf8.GetBytes(($batch[$i] | ConvertTo-Json -Compress))
    $sha=[Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($body))
    $result=Invoke-RestMethod -Uri 'https://api.resend.com/emails' -Method Post -Authentication Bearer -Token $token -Body $body -ContentType 'application/json; charset=utf-8' -MaximumRedirection 0 -TimeoutSec 20 -SkipHttpErrorCheck -StatusCodeVariable code -Headers @{'Idempotency-Key'="2b1-qa-$sha"}
    if ($code -ge 300 -or !$result.id) {throw "Resend returned HTTP $code. Check the Resend dashboard before retrying."}
    Write-Host "Resend accepted test $($i+1). Check your inbox for delivery."
    Start-Sleep -Seconds 1
  }
} finally { $token.Dispose() }
