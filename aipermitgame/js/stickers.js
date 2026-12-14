/* One rear-window decal per completed practice topic. The same artwork
 * appears in the answer and in the drive, including after a reload. */
RT.topicSticker = function (category) {
  const [canvas,g]=RT.Build.canvas(256,256);
  const palette={
    prompting:['#37b7fb','#1558b6','M-5 3.5h-2.5v-9h15v9h-7L-5 7z M-4 -2h8 M-4 .5h4'],
    privacy:['#b994fc','#6920b6','M-4 -2v-2a4 4 0 0 1 8 0v2 M-6.5 -2h13v9h-13z M0 1v2.5'],
    verification:['#43ca80','#086537','M4.5 -1.5a6 6 0 1 0-12 0a6 6 0 1 0 12 0 M3 3l5 5 M-4 -1.5l1.5 2L1 -3'],
    ethics:['#ffae49','#bc410b','M0 -7v14 M-4 7h8 M-6 -4h12 M-6 -4l-3 6h6z M6 -4l-3 6h6z']
  };
  const [top,bottom,path]=palette[category.id];
  const paint=g.createLinearGradient(32,7,171,224);
  paint.addColorStop(0,top);paint.addColorStop(1,bottom);
  for(const [r,c] of [[125,'#0c2541'],[120,'#fffcf5'],[105,paint]]) {
    g.beginPath();g.arc(128,128,r,0,2*Math.PI);g.fillStyle=c;g.fill();
  }
  g.translate(128,128);g.scale(10,10);
  g.lineJoin=g.lineCap='round';
  g.strokeStyle='#fff';g.lineWidth=2.05;
  g.stroke(new Path2D(path));
  canvas.className='topic-sticker';
  canvas.setAttribute('aria-hidden','true');
  return canvas;
};

RT.createHatchStickers = function(model) {
  const T=THREE, categories=window.ROAD_TEST_CATEGORIES;
  const [strip,g]=RT.Build.canvas(256*categories.length,256);
  const map=RT.Build.toTexture(strip);
  const glass=model.body.children.find(m=>m.userData.finish==='HeroGlass');
  let shape;
  if(glass) {
    // Copy the rear glass surface. Its curved lower edge stays in contact
    // even when the car leans into a turn or the camera moves to the side.
    const geo=glass.geometry, p=geo.attributes.position, verts=[],uv=[];
    const count=geo.index?.count||p.count;
    for (let i=0;i<count;i+=3) {
      const indices=[i,i+1,i+2].map(k=>geo.index ? geo.index.getX(k) : k);
      if(indices.some(k=>p.getZ(k)>-1.38))continue;
      for(const k of indices) {
        const x=p.getX(k), y=p.getY(k), z=p.getZ(k);
        verts.push(x,y+.002,z-.003);
        uv.push(.5-x/1.21,.5+(y-1.222)/.243);
      }
    }
    shape=new T.BufferGeometry();
    shape.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  } else {
    shape=new T.PlaneGeometry(1.21,.30).rotateX(-.59).rotateY(Math.PI).translate(0,1.20,-1.69);
  }
  const decals=new T.Mesh(shape,new T.MeshBasicMaterial({map,alphaTest:.45,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2}));
  decals.name='Practice stickers';
  decals.visible=false;
  model.body.add(decals);
  let mask=0;
  return (credits,goal)=>{
    const earned=categories.reduce((n,c,k)=>credits[c.id]>=goal ? n|(1<<k) : n,0);
    if(mask===earned)return;
    mask=earned;
    decals.visible=!!earned;
    g.clearRect(0,0,strip.width,strip.height);
    categories.forEach((c,k)=>{
      if(!(earned&(1<<k)))return;
      g.save();g.translate(k*256+128,128);
      g.rotate([-.065,.027,-.04,.08][k]);
      g.drawImage(RT.topicSticker(c),-128,-128);g.restore();
    });
    map.needsUpdate=true;
  };
};
