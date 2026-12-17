param([string]$DeckPath,[string]$RenderDir,[string]$PdfPath='',[string]$Slides='')
# Render a deck with real PowerPoint: PNG per slide (1600x900), optional PDF, and animation counts.
$ErrorActionPreference='Stop'
New-Item -ItemType Directory -Path $RenderDir -Force | Out-Null
if (Get-ChildItem -LiteralPath $RenderDir -Filter "slide-*.png" -File) { throw "Choose a fresh RenderDir to preserve existing slides." }
# PowerPoint is single-instance: serialize renders across parallel agents
$mtx=New-Object System.Threading.Mutex($false,'Global\dkDeckRender')
[void]$mtx.WaitOne()
$app=New-Object -ComObject PowerPoint.Application
$deck=$null
try {
  $deck=$app.Presentations.Open($DeckPath,-1,0,0)
  $info=@()
  foreach($sl in $deck.Slides){
    $i=[int]$sl.SlideIndex
    if($Slides -ne '' -and -not (($Slides -split ',') -contains "$i")){ continue }
    $sl.Export((Join-Path $RenderDir ('slide-{0:D2}.png' -f $i)),'PNG',1600,900)
    $info+=[pscustomobject]@{slide=$i;shapes=[int]$sl.Shapes.Count;anims=[int]$sl.TimeLine.MainSequence.Count;transition=[int]$sl.SlideShowTransition.EntryEffect}
  }
  if ($PdfPath) { $deck.SaveCopyAs($PdfPath,32) }
  $info | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $RenderDir 'slides.json') -Encoding UTF8
  Write-Output ('PowerPoint rendered '+$info.Count+' of '+$deck.Slides.Count+' slides')
} finally {
  if($null -ne $deck){$deck.Close()}
  if($app.Presentations.Count -eq 0){ $app.Quit() }
  [System.Runtime.InteropServices.Marshal]::FinalReleaseComObject($app) | Out-Null
  $mtx.ReleaseMutex()
}
