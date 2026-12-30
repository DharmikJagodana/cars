# the five-door of the front page in the same form as the other cars, with its doors and tailgate as pieces that move
import pickle,numpy as np
from body import M,join
from glb import car
D={**pickle.load(open('out/skin.pkl','rb')),**pickle.load(open('out/inside.pkl','rb'))}
from types_ import CARS
MT=dict(paint=('e9e6dd',.1,.38),black=('1b1c1f',.1,.6),gloss=('0c0d0f',.2,.2),glass=('11181b',0,.04,.62),lens=('e6ebee',0,.05,.34),lens_red=('b3121a',.05,.12,.7),lamp_red=('b3121a',.05,.14),lamp_amber=('d9781a',.05,.16),led=('ffffff',.1,.2),bowl=('b9bdc3',.8,.25),under=('1d1e20',.2,.8),lining=('b7b4ac',0,.95),trim=('26282c',0,.8),seat=('d6cab4',0,.85),seat2=('6f6a63',0,.9),dark=('202226',0,.75),screen=('0b1016',.2,.15),metal=('b9bdc3',.8,.35),tire=('1a1b1d',0,.85),tire_rim=('b9bdc3',.85,.33))
R=dict(tyre='tire',rim='tire_rim',lensr='lens_red',signal='lamp_red',tail='lamp_red',headlight='led',amber='lamp_amber',trim2='seat2',floor='trim')
P={}
for k,(v,n,t) in D.items():
    a,m=k.split('__');m=R.get(m,m);m='bowl' if a=='lampF' and m=='metal' else m;P[a+'__'+m]=join(P.get(a+'__'+m),M(v.astype(float),n.astype(float),t.astype(int)))
PC=dict(doorFL='dfl',doorFR='dfr',doorRL='drl',doorRR='drr',tailgate='tailgate',mirrorL='dfl',mirrorR='dfr')
WH=[(s*814,363,z,s<0) for s in(1,-1) for z in(1484,-1316)]
car('out/t/hatchback.glb',P,WH,MT,PC);print('hatchback',sum(len(m.t) for m in P.values()))
