# Component reorganization script - Backward compatible version
# Function: Move components to subfolders, create re-export files in original location

$uiPath = "<PROJECT_ROOT>\src\components\ui"

# Define categories
$formComponents = @(
  "button.tsx", "button-group.tsx", "checkbox.tsx", "input.tsx", 
  "input-group.tsx", "input-otp.tsx", "label.tsx", "radio-group.tsx", 
  "select.tsx", "slider.tsx", "switch.tsx", "text-area.tsx", 
  "toggle.tsx", "toggle-group.tsx", "field.tsx"
)

$layoutComponents = @(
  "card.tsx", "separator.tsx", "scroll-area.tsx", "resizable.tsx", "aspect-ratio.tsx"
)

$feedbackComponents = @(
  "alert.tsx", "alert-dialog.tsx", "toast.tsx", "sonner.tsx", 
  "progress.tsx", "skeleton.tsx", "dialog.tsx", "drawer.tsx", 
  "sheet.tsx", "tooltip.tsx", "popover.tsx", "hover-card.tsx"
)

$dataDisplayComponents = @(
  "avatar.tsx", "badge.tsx", "calendar.tsx", "carousel.tsx", 
  "table.tsx", "code-block.tsx", "pagination.tsx", "tabs.tsx", 
  "accordion.tsx", "collapsible.tsx"
)

$navigationComponents = @(
  "breadcrumb.tsx", "dropdown-menu.tsx", "context-menu.tsx", 
  "command.tsx", "menubar.tsx", "navigation-menu.tsx"
)

$overlayComponents = @(
  "portal.tsx"
)

# Move file and create re-export
function Move-Component($file, $category) {
  $source = Join-Path $uiPath $file
  $destDir = Join-Path $uiPath $category
  $destFile = Join-Path $destDir $file
  
  if (Test-Path $source) {
    # Move file
    Move-Item -Path $source -Destination $destFile -Force
    Write-Host "Moved: $file -> $category/"
    
    # Create re-export file (using export * syntax)
    $exportContent = "export * from './$category/$file';"
    Set-Content -Path $source -Value $exportContent -Encoding UTF8
    Write-Host "Created re-export: $file"
  } else {
    Write-Warning "File not found: $source"
  }
}

Write-Host "Starting component reorganization..."

# Move components by category
Write-Host "`nMoving form components to form/..."
foreach ($file in $formComponents) { Move-Component $file "form" }

Write-Host "`nMoving layout components to layout/..."
foreach ($file in $layoutComponents) { Move-Component $file "layout" }

Write-Host "`nMoving feedback components to feedback/..."
foreach ($file in $feedbackComponents) { Move-Component $file "feedback" }

Write-Host "`nMoving data display components to data-display/..."
foreach ($file in $dataDisplayComponents) { Move-Component $file "data-display" }

Write-Host "`nMoving navigation components to navigation/..."
foreach ($file in $navigationComponents) { Move-Component $file "navigation" }

Write-Host "`nMoving overlay components to overlay/..."
foreach ($file in $overlayComponents) { Move-Component $file "overlay" }

Write-Host "`nDone! All components moved to subfolders, re-export files created in original location."
