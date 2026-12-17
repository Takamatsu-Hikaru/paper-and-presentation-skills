param([string]$Src,[string]$Mp4,[string]$Keep='1',[int]$Seconds=7)
# Export selected slides of a deck to MP4 with real PowerPoint, so motion (orbit, spin, morph, entrances) can be
# checked frame by frame:  ffmpeg -i out.mp4 -vf "fps=1,scale=640:-1" frames/f%02d.png
$ErrorActionPreference='Stop'
if (Test-Path -LiteralPath $Mp4) { throw 'Choose a new MP4 output path.' }
$d=$null
$tmp=Join-Path ([IO.Path]::GetTempPath()) (([guid]::NewGuid().ToString()) + '.pptx')
$mtx=New-Object System.Threading.Mutex($false,'Global\dkDeckRender'); [void]$mtx.WaitOne()
$app=New-Object -ComObject PowerPoint.Application
try {
  $d=$app.Presentations.Open($Src,-1,0,0)
  $d.SaveCopyAs($tmp); $d.Close(); $d=$null
  $d=$app.Presentations.Open($tmp,0,0,0)
  $keepList=$Keep -split ',' | ForEach-Object {[int]$_}
  if (-not ($keepList | Where-Object { $_ -ge 1 -and $_ -le $d.Slides.Count })) { throw 'Keep must select at least one existing slide.' }
  for($i=$d.Slides.Count;$i -ge 1;$i--){ if(-not ($keepList -contains $i)){ $d.Slides.Item($i).Delete() } }
  foreach($s in $d.Slides){ $s.SlideShowTransition.AdvanceOnTime=-1; $s.SlideShowTransition.AdvanceTime=$Seconds }
  $d.Save()
  $d.CreateVideo($Mp4,$true,$Seconds,720,24,60)
  while($d.CreateVideoStatus -eq 1 -or $d.CreateVideoStatus -eq 2){ Start-Sleep -Seconds 2 }
  Write-Output ('video status '+$d.CreateVideoStatus+' (3 = done)')
  if ($d.CreateVideoStatus -ne 3) { throw 'PowerPoint video export failed.' }
} finally {
  if ($null -ne $d) { $d.Saved=-1; $d.Close() }
  if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Force }
  if ($app.Presentations.Count -eq 0) { $app.Quit() }
  [System.Runtime.InteropServices.Marshal]::FinalReleaseComObject($app) | Out-Null
  $mtx.ReleaseMutex()
}
