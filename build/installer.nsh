; Registers Glance with Windows so it shows up in Settings > Apps > Default apps
; and in "Open with". electron-builder's fileAssociations only adds the file types.
; SHCTX is HKCU here because the installer is per-user.

!macro customInstall
  WriteRegStr SHCTX "Software\Glance\Capabilities" "ApplicationName" "Glance"
  WriteRegStr SHCTX "Software\Glance\Capabilities" "ApplicationDescription" "View, mark up and sign PDFs and photos"
  WriteRegStr SHCTX "Software\Glance\Capabilities" "ApplicationIcon" "$INSTDIR\Glance.exe,0"
  WriteRegStr SHCTX "Software\Glance\Capabilities\FileAssociations" ".pdf" "Glance.PDF"
  WriteRegStr SHCTX "Software\Glance\Capabilities\FileAssociations" ".png" "Glance.Image"
  WriteRegStr SHCTX "Software\Glance\Capabilities\FileAssociations" ".jpg" "Glance.Image"
  WriteRegStr SHCTX "Software\Glance\Capabilities\FileAssociations" ".jpeg" "Glance.Image"
  WriteRegStr SHCTX "Software\Glance\Capabilities\FileAssociations" ".webp" "Glance.Image"
  WriteRegStr SHCTX "Software\Glance\Capabilities\FileAssociations" ".gif" "Glance.Image"
  WriteRegStr SHCTX "Software\Glance\Capabilities\FileAssociations" ".bmp" "Glance.Image"
  WriteRegStr SHCTX "Software\RegisteredApplications" "Glance" "Software\Glance\Capabilities"

  WriteRegStr SHCTX "Software\Classes\Applications\Glance.exe" "FriendlyAppName" "Glance"
  WriteRegStr SHCTX "Software\Classes\Applications\Glance.exe\DefaultIcon" "" "$INSTDIR\Glance.exe,0"
  WriteRegStr SHCTX "Software\Classes\Applications\Glance.exe\shell\open\command" "" '"$INSTDIR\Glance.exe" "%1"'
  WriteRegStr SHCTX "Software\Classes\Applications\Glance.exe\SupportedTypes" ".pdf" ""
  WriteRegStr SHCTX "Software\Classes\Applications\Glance.exe\SupportedTypes" ".png" ""
  WriteRegStr SHCTX "Software\Classes\Applications\Glance.exe\SupportedTypes" ".jpg" ""
  WriteRegStr SHCTX "Software\Classes\Applications\Glance.exe\SupportedTypes" ".jpeg" ""
  WriteRegStr SHCTX "Software\Classes\Applications\Glance.exe\SupportedTypes" ".webp" ""
  WriteRegStr SHCTX "Software\Classes\Applications\Glance.exe\SupportedTypes" ".gif" ""
  WriteRegStr SHCTX "Software\Classes\Applications\Glance.exe\SupportedTypes" ".bmp" ""

  ; Tell Explorer the associations changed.
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
!macroend

!macro customUnInstall
  DeleteRegValue SHCTX "Software\RegisteredApplications" "Glance"
  DeleteRegKey SHCTX "Software\Glance\Capabilities"
  DeleteRegKey /ifempty SHCTX "Software\Glance"
  DeleteRegKey SHCTX "Software\Classes\Applications\Glance.exe"
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
!macroend
