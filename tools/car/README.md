# The site's own car

The see-through car and its cabin are drawn by these scripts. Nothing in them comes from another model or copies a real car.

- `body.py`: the shape of the body, as formulas
- `outline.py`: the lines of the doors, windows and lamps
- `make.py`, `extra.py`: cut the body into panels and add wheels, mirrors, handles, lamps and grille
- `inside.py`: seats, dashboard, steering wheel, pedals and trims
- `all.sh`: runs everything and puts the two models in `public/models`

Needs Python with numpy, scipy, scikit-image, shapely and matplotlib, and `npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions`.
