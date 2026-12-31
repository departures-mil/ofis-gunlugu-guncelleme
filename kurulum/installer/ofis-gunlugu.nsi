; Ofis Günlüğü - Windows kurulum sihirbazı (Türkçe / English / العربية)
; Derleme: makensis -DSRC=<win-unpacked klasörü> -DOUT=<çıktı.exe> ofis-gunlugu.nsi
Unicode true
SetCompressor /SOLID lzma
RequestExecutionLevel user

!define PRODUCT "Ofis Günlüğü v14"
!define DATANAME "Ofis Günlüğü"
!define EXE "Ofis Günlüğü v14.exe"
!define VERSION "14.0.0"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\OfisGunlugu"

Name "${PRODUCT}"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\Ofis Gunlugu"
InstallDirRegKey HKCU "Software\OfisGunlugu" "InstallDir"
BrandingText "${PRODUCT} ${VERSION}"
VIProductVersion "14.0.0.0"
VIAddVersionKey /LANG=1033 "ProductName" "${PRODUCT}"
VIAddVersionKey /LANG=1033 "FileDescription" "${PRODUCT} Kurulum / Setup"
VIAddVersionKey /LANG=1033 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1033 "LegalCopyright" "${PRODUCT}"

!include MUI2.nsh
!include LogicLib.nsh

!define MUI_ICON "..\assets\icon.ico"
!define MUI_UNICON "..\assets\icon.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "wizard.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "wizard.bmp"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_BITMAP "header.bmp"
!define MUI_HEADERIMAGE_RIGHT
!define MUI_ABORTWARNING
!define MUI_LANGDLL_ALLLANGUAGES
!define MUI_LANGDLL_REGISTRY_ROOT HKCU
!define MUI_LANGDLL_REGISTRY_KEY "Software\OfisGunlugu"
!define MUI_LANGDLL_REGISTRY_VALUENAME "InstallerLanguage"
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "Turkish"
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "Arabic"
!insertmacro MUI_RESERVEFILE_LANGDLL

LangString AppLang ${LANG_TURKISH} "tr"
LangString AppLang ${LANG_ENGLISH} "en"
LangString AppLang ${LANG_ARABIC} "ar"

Function .onInit
  ; v1.0.31: program içinden gelen güncelleme sessiz kurar (/S /RUN): dil sorulmaz
  ${IfNot} ${Silent}
    !insertmacro MUI_LANGDLL_DISPLAY
  ${EndIf}
FunctionEnd

; Sessiz güncellemeden sonra program yeniden açılır
Function .onInstSuccess
  ${If} ${Silent}
    Exec '"$INSTDIR\${EXE}"'
  ${EndIf}
FunctionEnd

Function un.onInit
  !insertmacro MUI_UNGETLANGUAGE
FunctionEnd

Section "Install"
  SetShellVarContext current
  ; v1.0.31: üzerine temiz kurulum — programın kapanması beklenir, eski sürümün program dosyaları (eski adlı exe, resources) silinir.
  ; Kayıtlar (Belgeler\Ofis Günlüğü), ayarlar/yedekler/eşitleme (%APPDATA%\Ofis Günlüğü) kurulum klasörünün DIŞINDADIR; dokunulmaz.
  ${If} ${Silent}
    Sleep 2500
  ${EndIf}
  Delete "$INSTDIR\Ofis Günlüğü v*.exe"
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  SetOutPath "$INSTDIR"
  File /r "${SRC}\*.*"
  File "..\assets\icon.ico"
  ; Uygulamanın ilk dili = kurulum dili (ayar yoksa)
  ${IfNot} ${FileExists} "$APPDATA\${DATANAME}\ayarlar.json"
    CreateDirectory "$APPDATA\${DATANAME}"
    FileOpen $0 "$APPDATA\${DATANAME}\ayarlar.json" w
    FileWrite $0 '{"lang":"$(AppLang)"}'
    FileClose $0
  ${EndIf}
  CreateShortCut "$DESKTOP\${PRODUCT}.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\icon.ico"
  CreateDirectory "$SMPROGRAMS\${PRODUCT}"
  CreateShortCut "$SMPROGRAMS\${PRODUCT}\${PRODUCT}.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\icon.ico"
  CreateShortCut "$SMPROGRAMS\${PRODUCT}\Kaldır - Uninstall.lnk" "$INSTDIR\Uninstall.exe"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "Software\OfisGunlugu" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "${PRODUCT}"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "${PRODUCT}"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  ; Kayıtlar (Belgeler\Ofis Günlüğü) silinmez
  Delete "$DESKTOP\${PRODUCT}.lnk"
  RMDir /r "$SMPROGRAMS\${PRODUCT}"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${UNKEY}"
  DeleteRegKey HKCU "Software\OfisGunlugu"
SectionEnd
