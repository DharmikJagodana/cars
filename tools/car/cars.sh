# Draws every car except the see-through one, plus three wheels and a racing seat. Run all.sh first. See README.md in this folder.
# bash cars.sh [step in mm] [error in mm] [names]
cd "$(dirname "$0")"; export ST=${1:-8} ER=${2:-.9}; shift 2; mkdir -p out/t
export D=../../public/models/$(node -e "import('../../src/site.config.mjs').then(m=>console.log(m.default.files))")/parts
ALL="saloon liftback estate coupe convertible roadster shooting-brake crossover suv off-roader pickup mpv van city-car microcar limousine supercar camper fabric-roof-car hatchback steel-wheel aero-wheel multi-piece-wheel bucket-seat"
one(){ n=$1; case $n in
  hatchback) python3 hatch.py;;
  *-wheel|bucket-seat) python3 parts.py $n;;
  *) python3 gen.py $n $ST;;
 esac >/dev/null && node simplify-cars.mjs out/t/$n.glb out/t/$n.o.glb $ER && cp out/t/$n.o.glb.gz $D/$n.glbz; }
export -f one; echo ${@:-$ALL} | tr ' ' '\n' | xargs -P 3 -I{} bash -c 'one {}'
