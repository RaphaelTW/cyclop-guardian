"""Run on a Mac with Xcode after npm run native:prepare."""
from pathlib import Path
import shutil
import subprocess
root = Path(__file__).resolve().parents[1]
target = root / '.vendor' / 'swift-validation'
(target/'Sources/GuardianCrypto').mkdir(parents=True,exist_ok=True)
(target/'Tests/GuardianCryptoTests').mkdir(parents=True,exist_ok=True)
for source,destination in [
    ('tests/native-swift/Package.swift','Package.swift'),
    ('modules/guardian-security/ios/BackupCrypto.swift','Sources/GuardianCrypto/BackupCrypto.swift'),
    ('tests/native-swift/BackupCryptoTests.swift','Tests/GuardianCryptoTests/BackupCryptoTests.swift'),
    ('tests/fixtures/interop.json','Tests/GuardianCryptoTests/interop.json')]:
    shutil.copyfile(root/source,target/destination)
subprocess.run(['swift','test','--package-path',str(target)],check=True)
