@echo off

rem Sample call from Command Prompt, saving the results to a CSV file:
rem apache-benchmarks.bat > results.csv
rem Edit AB_DIR, AB_NEW, AB_BASE, AB_REQUESTS, AB_CONCURRENCY, and AB_SCRIPTS below before running.

setlocal EnableExtensions DisableDelayedExpansion

rem Keep a trailing slash on both base URLs. URL 2 is the baseline.
set "AB_DIR=C:\xampp\apache\bin"
set "AB_NEW=http://localhost/ar-php/examples/"
set "AB_BASE=http://localhost/ar-php-7.0.0/examples/"
set "AB_REQUESTS=1000"
set "AB_CONCURRENCY=50"

rem List the PHP scripts in the order you want to test them.
set "AB_SCRIPTS=ar_dialects.php ar_query.php ar_sentiment.php ar_similarity.php ar_spell.php"
set "AB_SCRIPTS=%AB_SCRIPTS% ar_summarize.php ar_transliteration.php date.php en_transliteration.php gender.php"
set "AB_SCRIPTS=%AB_SCRIPTS% glyphs_gd.php identifier.php keyswap.php mktime.php numbers.php"
set "AB_SCRIPTS=%AB_SCRIPTS% salat.php soundex.php standard.php strtotime.php"

set "AB_OPTIONS=-q -l -n %AB_REQUESTS% -c %AB_CONCURRENCY%"

echo Script,NEW req/s,Change vs BASE
for %%S in (%AB_SCRIPTS%) do (
    for /f "tokens=1-4" %%A in ('""%AB_DIR%\ab.exe" %AB_OPTIONS% "%AB_NEW%%%S""') do if "%%A %%B %%C"=="Requests per second:" (
        for /f "tokens=1-4" %%E in ('""%AB_DIR%\ab.exe" %AB_OPTIONS% "%AB_BASE%%%S""') do if "%%E %%F %%G"=="Requests per second:" (
            call :report "%%S" %%D %%H
        )
    )
)
exit /b

:report
rem Convert ApacheBench's two decimal places to integers for SET /A.
for /f "tokens=1,2 delims=." %%I in ("%~2") do set /a "rate1=100*%%I+1%%J-100"
for /f "tokens=1,2 delims=." %%I in ("%~3") do set /a "rate2=100*%%I+1%%J-100"

set /a "scaled=(rate1-rate2)*100"
set "sign=+"
if %scaled% lss 0 (
    set "sign=-"
    set /a "scaled=-scaled"
)
set /a "percent=scaled/rate2, hundredths=100+(scaled%%rate2)*100/rate2"
echo %~1,%~2,%sign%%percent%.%hundredths:~-2%%%
exit /b
