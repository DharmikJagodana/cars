import json,struct,numpy as np
def write(path,parts):
    """parts: name -> (v,n,t)"""
    js=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[])],nodes=[],meshes=[],accessors=[],bufferViews=[],materials=[dict(name='m')]);B=bytearray()
    def acc(a,ct,ty,mm=False,tg=34962):
        js['bufferViews'].append(dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes,target=tg));B.extend(a.tobytes());B.extend(b'\0'*(-len(B)%4))
        d=dict(bufferView=len(js['bufferViews'])-1,componentType=ct,count=len(a) if ty!='SCALAR' else a.size,type=ty)
        if mm:d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
        js['accessors'].append(d);return len(js['accessors'])-1
    for k,(v,n,t) in parts.items():
        if not len(t):continue
        js['meshes'].append(dict(name=k,primitives=[dict(attributes=dict(POSITION=acc(v.astype('f4'),5126,'VEC3',True),NORMAL=acc(n.astype('f4'),5126,'VEC3')),indices=acc(t.astype('u4').ravel(),5125,'SCALAR',tg=34963),material=0)]))
        js['nodes'].append(dict(name=k,mesh=len(js['meshes'])-1));js['scenes'][0]['nodes'].append(len(js['nodes'])-1)
    js['buffers']=[dict(byteLength=len(B))];j=json.dumps(js).encode();j+=b' '*(-len(j)%4)
    open(path,'wb').write(struct.pack('<III',0x46546c67,2,28+len(j)+len(B))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(B),0x4e4942)+bytes(B))
def car(path,P,WH,MAT,pieces):
    """a whole car: every mesh gets the material of its kind; panels that move are marked name@piece"""
    from body import join
    G={}
    for k,m in P.items():
        a,mt=k.split('__')
        if a=='wheel': continue
        G.setdefault(mt+('@'+pieces[a] if a in pieces else ''),[]).append(m)
    G={k:join(*L) for k,L in G.items()}
    js=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[])],nodes=[],meshes=[],accessors=[],bufferViews=[],materials=[]);B=bytearray();ML={}
    def acc(a,ct,ty,mm=False,tg=34962):
        js['bufferViews'].append(dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes,target=tg));B.extend(a.tobytes());B.extend(b'\0'*(-len(B)%4))
        d=dict(bufferView=len(js['bufferViews'])-1,componentType=ct,count=len(a) if ty!='SCALAR' else a.size,type=ty)
        if mm:d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
        js['accessors'].append(d);return len(js['accessors'])-1
    lin=lambda h:[((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(0,2,4)]
    def mat(n):
        if n not in ML:
            q=MAT[n.split('@')[0]];d=dict(name=n,doubleSided=True,pbrMetallicRoughness=dict(baseColorFactor=lin(q[0])+[q[3] if len(q)>3 else 1],metallicFactor=q[1],roughnessFactor=q[2]))
            if len(q)>3:d['alphaMode']='BLEND'
            js['materials'].append(d);ML[n]=len(js['materials'])-1
        return ML[n]
    def mesh(n,m,mt):
        js['meshes'].append(dict(name=n,primitives=[dict(attributes=dict(POSITION=acc(m.v.astype('f4'),5126,'VEC3',True),NORMAL=acc(m.n.astype('f4'),5126,'VEC3')),indices=acc(m.t.astype('u4').ravel(),5125,'SCALAR',tg=34963),material=mat(mt))]));return len(js['meshes'])-1
    def node(**k): js['nodes'].append(k);js['scenes'][0]['nodes'].append(len(js['nodes'])-1)
    for k,m in G.items():
        if len(m.t): node(name=k,mesh=mesh(k,m,k))
    for k,m in P.items():
        if k.startswith('wheel'):
            i=mesh(k,m,k.split('__')[1])
            for x,y,z,f in WH: node(name=k,mesh=i,translation=[x,y,z],rotation=[0,1,0,0] if f else [0,0,0,1])
    js['buffers']=[dict(byteLength=len(B))];j=json.dumps(js).encode();j+=b' '*(-len(j)%4)
    open(path,'wb').write(struct.pack('<III',0x46546c67,2,28+len(j)+len(B))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(B),0x4e4942)+bytes(B))
