@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo  ===== Abonem - C asamasini GitHub'a (ABONEM) yukle =====
echo.
where git >nul 2>nul
if errorlevel 1 (
  echo  HATA: Git bulunamadi. https://git-scm.com adresinden Git'i kur, sonra tekrar calistir.
  goto son
)
if exist "github-gecici" (
  if not exist ".github" mkdir ".github"
  xcopy "github-gecici\*" ".github\" /E /I /Y >nul
  rmdir /S /Q "github-gecici"
  echo  [1/5] .github klasoru hazirlandi.
) else (
  echo  [1/5] .github klasoru zaten hazir.
)
if exist "GITHUB_KLASORUNU_TAMAMLA.bat" del "GITHUB_KLASORUNU_TAMAMLA.bat"
git config user.name >nul 2>nul || git config user.name "Hazal Bozan"
git config user.email >nul 2>nul || git config user.email "Hazalb06@users.noreply.github.com"
git remote get-url origin >nul 2>nul && git remote set-url origin https://github.com/Hazalb06/ABONEM.git || git remote add origin https://github.com/Hazalb06/ABONEM.git
git branch -M main
echo  [2/5] Depo adresi: https://github.com/Hazalb06/ABONEM
git add -A
git commit -m "docs(asama-c): 20 fazlik yol haritasi, teknoloji surumleri ve AI kurallari" >nul 2>nul
echo  [3/5] Degisiklikler commit edildi.
git ls-remote --exit-code --heads origin main >nul 2>nul
if errorlevel 1 (
  echo  [4/5] GitHub deposu bos, birlestirme gerekmiyor.
) else (
  git pull origin main --allow-unrelated-histories --no-edit -X ours
  if errorlevel 1 (
    echo  HATA: GitHub'dan cekme basarisiz. Bu pencerenin ekran goruntusunu Claude'a at.
    goto son
  )
  echo  [4/5] GitHub'daki dosyalarla birlestirildi.
)
git push -u origin main
if errorlevel 1 (
  echo  HATA: Gonderme basarisiz. GitHub girisi istendiyse giris yapip tekrar calistir.
  goto son
)
echo.
echo  [5/5] TAMAM! C asamasi GitHub'a yuklendi: https://github.com/Hazalb06/ABONEM
:son
echo.
pause
