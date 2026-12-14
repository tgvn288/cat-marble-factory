"""One-time developer setup. Released builds never download the SDK."""
import hashlib
import os
from pathlib import Path
import tempfile
import urllib.request

version = '1.0.4370.26'
sha = '1c0dacac84b70109b3fd42f90c53a0ba942abc3a87590d7a4e0ccd86e4a06cf4'
folder = Path(__file__).resolve().parents[1] / 'vendor'
package = folder / f'Microsoft.Web.WebView2.{version}.nupkg'
url = f'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/{version}/{package.name.lower()}'

def prepare():
    if package.is_file() and hashlib.sha256(package.read_bytes()).hexdigest() == sha:
        print('SDK ready:', package.name)
        return
    folder.mkdir(exist_ok=True)
    with urllib.request.urlopen(url, timeout=90) as response:
        data = response.read(16 * 1024 * 1024)
    if hashlib.sha256(data).hexdigest() != sha:
        raise SystemExit('WebView2 SDK checksum mismatch. Existing files are unchanged.')
    with tempfile.NamedTemporaryFile(dir=folder, delete=False) as handle:
        handle.write(data)
    os.replace(handle.name, package)
    print('SDK verified:', package.name)

if __name__ == '__main__':
    prepare()
