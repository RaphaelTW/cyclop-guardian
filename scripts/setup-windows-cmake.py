"""Official Android SDK CMake, kept local. No SDK/registry replacement or admin needed."""
from pathlib import Path
import hashlib
import urllib.request
import zipfile

root = Path(__file__).resolve().parents[1]
archive = root / '.vendor/cmake-3.31.6-windows.zip'
target = root / '.vendor/cmake-3.31.6'
digest = 'dd54cc866afbd2cfc46189dd4864cdfb5bf8e2a34ec56e80188da0a138567b5e'
archive.parent.mkdir(parents=True, exist_ok=True)
if not archive.exists():
    archive.write_bytes(urllib.request.urlopen('https://dl.google.com/android/repository/cmake-3.31.6-windows.zip').read())
if hashlib.sha256(archive.read_bytes()).hexdigest() != digest:
    raise RuntimeError('Official CMake archive integrity mismatch')
target.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(archive) as z:
    for info in z.infolist():
        path = (target / info.filename).resolve()
        if not path.is_relative_to(target.resolve()):
            raise RuntimeError('Archive path outside dedicated tool directory')
    z.extractall(target)
print('Local official CMake 3.31.6 verified and prepared. Run Expo prebuild again.')
