# PowerShell 7. Run locally after reviewing the original submission and payment.
$ErrorActionPreference = 'Stop'
$submission = (Read-Host 'Netlify submission ID (24 hex characters)').Trim()
$session = (Read-Host 'Paid Stripe Checkout Session ID (cs_live_...)').Trim()
if ($submission -cnotmatch '^[a-f0-9]{24}$' -or $session -cnotmatch '^cs_live_[A-Za-z0-9]{10,150}$') { throw 'Check IDs' }
$path = Read-Host 'Private UTF-8 file containing only the reviewed project-brief JSON from Netlify'
$raw = [IO.File]::ReadAllText($path,[Text.UTF8Encoding]::new($false,$true))
if ((Read-Host 'Confirm payment, customer, package, consent and brief reviewed. Type SEND') -cne 'SEND') { return }
$token = Read-Host 'Operator key from the agency password manager' -AsSecureString
try {
  $result = Invoke-RestMethod -Method Post -Uri 'https://www.2b1creative.com/.netlify/functions/deliver-brief' -Authentication Bearer -Token $token -MaximumRedirection 0 -Body (@{submission=$submission; session=$session;brief=$raw} | ConvertTo-Json -Compress -EscapeHandling EscapeNonAscii) -ContentType 'application/json' -SkipHttpErrorCheck
  Write-Output $result.result
} finally { $token.Dispose() }
