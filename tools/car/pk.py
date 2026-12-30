import pickle;from glb import write
a=pickle.load(open('out/skin.pkl','rb'));b=pickle.load(open('out/inside.pkl','rb'));assert not set(a)&set(b),set(a)&set(b)
write('out/hatch-car.glb',{**a,**b});write('out/cabin.glb',pickle.load(open('out/cabin.pkl','rb')))
