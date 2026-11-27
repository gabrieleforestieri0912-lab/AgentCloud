# Fix layout.tsx
$f = 'c:\Users\Utente\Documents\Vertex\AgentCloud\src\app\layout.tsx'
$c = [System.IO.File]::ReadAllText($f)
$c = $c.Replace('https://www.linkedin.com/in/agent-cloud-323218431/', 'https://www.linkedin.com/company/agentcloud-agency/')
$c = $c.Replace('name: "Agenti AI per le aziende"', 'name: "AI agents for businesses"')
$c = $c.Replace('name: "Agenti AI AgentCloud"', 'name: "AgentCloud AI Agents"')
[System.IO.File]::WriteAllText($f, $c)
Write-Host "layout.tsx done"

# Fix Footer.tsx
$f = 'c:\Users\Utente\Documents\Vertex\AgentCloud\src\components\Footer.tsx'
$c = [System.IO.File]::ReadAllText($f)
$c = $c.Replace('https://www.linkedin.com/in/agent-cloud-323218431/', 'https://www.linkedin.com/company/agentcloud-agency/')

# Add "Coming soon" labels to CLI, extension, desktop, mobile
$c = $c.Replace(
  '{ label: dict.apps.cliTitle, href: "/cli" },',
  '{ label: `${dict.apps.cliTitle} (${dict.apps.soon})`, href: "/cli" },'
)
$c = $c.Replace(
  '{ label: dict.apps.extTitle, href: "/extension" },',
  '{ label: `${dict.apps.extTitle} (${dict.apps.soon})`, href: "/extension" },'
)
$c = $c.Replace(
  '{ label: dict.apps.desktopTitle, href: "/desktop" },',
  '{ label: `${dict.apps.desktopTitle} (${dict.apps.soon})`, href: "/desktop" },'
)
$c = $c.Replace(
  '{ label: dict.mobile.badge, href: "/mobile" },',
  '{ label: `${dict.mobile.badge} (${dict.apps.soon})`, href: "/mobile" },'
)

# Remove phone link, keep only email
$c = $c.Replace(
  '<a href="tel:+393519863021" className="py-1 transition-colors hover:text-[var(--ink)]">' + "`r`n" + ' {dict.footer.phone}' + "`r`n" + ' </a>' + "`r`n" + ' <a href="mailto:info@agentcloud.agency"',
  '<a href={`mailto:${dict.footer.email}`}'
)

# Add corporate legal info before bottom bar
$corporateBlock = @'
 {/* Corporate legal info — replace placeholders with real data */}
 <div className="border-t border-line-hair py-4 text-center text-xs text-[var(--ink-faint)]">
 <p>AgentCloud di Gabriele Forestieri &middot; P.IVA: IT00000000000 &middot; Via Example 1, 00100 Roma, Italia</p>
 </div>

 {/* Barra in basso: copyright e lingua a sinistra, social a destra */}
'@
$c = $c.Replace(
  ' {/* Barra in basso: copyright e lingua a sinistra, social a destra */}',
  $corporateBlock
)

[System.IO.File]::WriteAllText($f, $c)
Write-Host "Footer.tsx done"
