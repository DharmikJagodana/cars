# Redraws the see-through car and the cabin from scratch. See README.md in this folder.
set -e
cd "$(dirname "$0")"; mkdir -p out
python3 make.py ${1:-7}   # the outside, cut into panels
python3 inside.py         # seats, dashboard, doors from inside, trims
python3 pk.py             # both as .glb
node simplify.mjs out/hatch-car.glb out/h.glb ${2:-.6}
node simplify.mjs out/cabin.glb out/c.glb .6
V=$(node -e "import('../../src/site.config.mjs').then(m=>console.log(m.default.files))")
cp out/h.glb.gz ../../public/models/$V/hatch-car.glbz; cp out/c.glb.gz ../../public/models/$V/parts/cabin.glbz
