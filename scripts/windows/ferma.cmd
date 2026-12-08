@echo off
cd /d "%~dp0..\.."
for /f %%t in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmmss"') do set "file=backups\garage-%%t.dump"
docker compose exec -T db pg_dump -U garage -d garage --format=custom -f /tmp/garage.dump && docker compose cp db:/tmp/garage.dump "%file%" && echo Backup salvato in %file% || (echo Backup non riuscito: Garage era gia fermo? & pause)
for /f "skip=5" %%f in ('dir /b /o-n backups\garage-*.dump') do del "backups\%%f"
docker compose stop
