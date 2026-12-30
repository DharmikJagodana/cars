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
