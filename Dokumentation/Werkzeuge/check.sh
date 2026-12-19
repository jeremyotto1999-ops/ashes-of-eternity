set -eo pipefail
python make.py && node --check build.mjs 2>&1 |cut -c1-170|head
