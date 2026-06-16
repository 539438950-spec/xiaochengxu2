# 修复重新导出文件中的导入路径（去掉 .tsx 扩展名）

$uiPath = "<PROJECT_ROOT>\src\components\ui"

Get-ChildItem -Path "$uiPath\*.tsx" | ForEach-Object {
    $file = $_.FullName
    $content = Get-Content $file -Raw -Encoding UTF8
    
    # 去掉导入路径中的 .tsx
    $newContent = $content -replace "\.tsx'", "'"
    
    if ($content -ne $newContent) {
        Set-Content -Path $file -Value $newContent -NoNewline -Encoding UTF8
        Write-Host "Fixed: $($_.Name)"
    }
}

Write-Host "All re-export files fixed!"
