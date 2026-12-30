# The site's own cars

Every car on the site, its cabin, and most of the single parts are drawn by these scripts. Nothing in them comes from another model or copies a real car.

The see-through five-door on the front page:

- `body.py`: the shape of the body, as formulas
- `outline.py`: the lines of the doors, windows and lamps
- `make.py`, `extra.py`: cut the body into panels and add wheels, mirrors, handles, lamps and grille
- `inside.py`: seats, dashboard, steering wheel, pedals and trims
- `all.sh`: runs all of this

All the other cars, from the city car to the limousine:

- `types_.py`: the measures of each car. Start here to change one or to add a new type
- `gen.py`: turns the measures into a body
- `panels.py`: cuts it into doors, glass, lids, lamps and bumpers
- `fit.py`, `wheel.py`: lamps, mirrors, handles, wheels
- `cabin.py`: puts the seats and dashboard of the five-door into each car, with a floor and trims that follow its body
- `hatch.py`: the five-door with doors that move
- `parts.py`: three wheels and the racing seat
- `cars.sh`, `simplify-cars.mjs`: builds them all and puts them in `public/models`

Needs Python with numpy, scipy, scikit-image, shapely and matplotlib, and `npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions`.
