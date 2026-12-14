/* Stage the assisted maneuver on an open part of this block, away from
 * junctions and crossings. Distances are in metres. +X is the driver's left
 * in local car space. Keep this math usable without a renderer. */
RT.pullOverSite = function(map, s, approach) {
  const U = RT.U;
  const loc = map.locate(s.x,s.z);
  const current = loc.seg;
  const preferred = current === map.closedSegment ? null : current || approach?.seg;
  let best;
  for (const seg of map.segments) {
    if (seg === map.closedSegment) continue;
    const along = seg.axis === 'x' ? Math.sin(s.heading) : Math.cos(s.heading);
    const travel = seg === approach?.seg && Math.abs(along)<.5 ? approach.travel :
      map.dirToward(seg,along>=0 ? seg.b : seg.a);
    const dir = U.DIRS[travel], right = U.rightOf(dir), heading = Math.atan2(dir.x,dir.z);
    const end = map.nodes[travel==='E' || travel==='S' ? seg.b : seg.a];
    const line = map.stopLine(end,travel);
    const distance = (line.x-s.x)*dir.x+(line.z-s.z)*dir.z;
    const block = map.SP-map.halfAlong(end,travel)-map.CROSSWALK;
    // Keep the cruiser and the entire shot clear of the junction behind it.
    // A rolling stop gets a fresh approach, never a free Road Note.
    const retry = end.kind==='stop' && map.stopsFor(end,U.axisOf(travel)) && !approach?.stoppedDone;
    const before = U.clamp(distance,retry ? 14 : 4.6,block-35);
    const edge = seg.width/2-1.31;
    const x = line.x-dir.x*before+right.x*edge;
    const z = line.z-dir.z*before+right.z*edge;
    const weight=Math.hypot(x-s.x,z-s.z)+10*(1-Math.abs(along))+(seg===preferred ? 0 : 80);
    if (best && weight>=best.weight) continue;
    const at=(left,forward,yaw=0)=>({
      x:x+dir.x*forward-right.x*left,
      z:z+dir.z*forward-right.z*left,
      heading:U.wrapAngle(heading+yaw)
    });
    // Near the start of a block the camera needs more room than the player.
    // Do not shortcut half a block, a destination, or a parking lot.
    const spot=loc.lot || loc.overlook ? {x:s.x,z:s.z,heading:s.heading} :
      at(0,before-U.clamp(distance,retry ? 14 : 4.6,block-14));
    best={seg,travel,weight,at,spot,lane:edge-seg.width/4,key:end.id+':'+travel};
  }
  return best;
};

RT.createPatrolScene = function(scene,map,camera,car,props,trafficLayer,app) {
  const T=THREE, U=RT.U, pi=Math.PI;
  const group=new T.Group();
  group.name='Roadside stop';group.visible=false;scene.add(group);
  const smooth=x=>{x=U.clamp(x,0,1);return x*x*(3-2*x);};
  let unit,officer,site,priorZ,unitZ;
  function start(approach) {
    if (!unit) {
      unit=RT.buildCruiser();
      officer=props.makeOfficer?.();
      group.add(unit.root);
      if (officer) group.add(officer.root);
    }
    site=RT.pullOverSite(map,car.state,approach);
    group.visible=true;
    trafficLayer.visible=false;
    priorZ=unitZ=null;
    return site;
  }
  function end() {
    group.visible=false;
    trafficLayer.visible=true;
    camera.clearViewOffset();
    camera.fov=camera.aspect<1 ? 72 : 60;
    camera.updateProjectionMatrix();
    return site;
  }

  function draw({phase,time,age,signalTime,brakeTime,reduced,report}) {
    const w=app.clientWidth,h=app.clientHeight;
    const rear=phase==='signal';
    const parked=phase==='report';
    const toCurb=phase==='parking' || parked;
    // Creep forward on the blinker, then coast down with a smooth lateral
    // transition. A tangent to the path drives both the nose and wheel angle.
    const t=toCurb ? (reduced?1:U.clamp((time-brakeTime)/2.2,0,1)) : 0;
    const roll=reduced ? 0 : U.clamp((toCurb?brakeTime:time)-signalTime,0,2.4)*1.55;
    const distance=9.7-roll;
    const fraction=1-(1-t)**2;
    const z=-distance*(1-fraction);
    const shift=smooth(fraction);
    const left=site.lane*(1-shift);
    const yaw=-Math.atan(6*site.lane*fraction*(1-fraction)/distance);
    const player=site.at(left,z,yaw);
    const brakePitch=toCurb ? .001+.027*Math.sin(t*pi)*Math.exp(-t*2) : 0;
    car.root.visible=!rear;
    car.pullOverPose(player,z-(priorZ??z),.21*Math.sin(2*pi*fraction),brakePitch,
      !rear && !parked && (reduced || (time-signalTime)%.82 < .44));
    priorZ=z;

    const lag=reduced ? 0 : 9*(1-U.clamp(time/1.9,0,1))**2;
    const tail=-6.85-lag-(1-t)*1.4+z;
    const drift=site.lane+(1-shift)*.35;
    const cruiser=site.at(drift,tail);
    unit.root.position.set(cruiser.x,0,cruiser.z);
    unit.root.rotation.y=cruiser.heading;
    unit.update(time,tail-(unitZ??tail),reduced);
    unitZ=tail;
    if (officer) {
      officer.root.visible=parked;
      if (parked) {
        // Approach the open side of the student car, slow to a stop, turn
        // toward the window and look down. A stride follows distance, not FPS.
        const walk=reduced?1:U.clamp(age/2.65,0,1);
        const p=walk<.8 ? walk/.9 : 1-(1-walk)**2/.36;
        const settle=smooth((walk-.76)/.24);
        const side=site.lane+1.39;
        const pose=site.at(U.lerp(side,1.56,p),U.lerp(-4.0,.26,p),
          U.lerp(Math.atan2(1.56-side,4.26),-pi/2+.23,settle));
        officer.root.position.set(pose.x,.012,pose.z);
        officer.root.rotation.y=pose.heading;
        officer.pose(p*Math.hypot(4.26,side-1.56),settle,reduced?0:Math.sin(age*3.3)*.039);
      }
    }
    const shot=(cx,cy,cz,tx,ty,tz,span,rise,availW,availH,centerX,centerY)=>{
      const from=site.at(cx,cz), look=site.at(tx,tz);
      const dist=Math.hypot(cx-tx,cy-ty,cz-tz);
      const projected=Math.max(rise*h/availH,span*h/availW);
      camera.fov=2*Math.atan(projected/(2*dist))*180/pi;
      camera.setViewOffset(w,h,w*.5-centerX,h*.5-centerY,w,h);
      camera.position.set(from.x,cy,from.z);
      camera.lookAt(look.x,ty,look.z);
    };
    if (rear) {
      // Rear bumper camera, framed around the cruiser. Keep the focal length
      // fixed so it grows in the mirror as it closes the gap.
      shot(site.lane+.23,1.42,z-2.12,site.lane+.32,1.01,z-8.28,
        6.3,4.29,w,h,w*.5,h*.426);
    } else if (!parked) {
      const arc=reduced ? 1 : smooth((time-signalTime)/3.2);
      shot(6.85,2.58-.61*arc,z+3.65-arc*2.5,.52,1.03,z-2.7,
        13.65,4.96,w,h*.72,w*.53,h*.45);
    } else {
      // Use actual remaining canvas area, including phone safe areas, rotated
      // layouts and a shorter result slip. No second WebGL pass or static art.
      const stacked=w/h<1.12;
      const freeW=stacked?w:Math.max(160,w-report.offsetWidth-30);
      const freeH=stacked?Math.max(135,h-report.offsetHeight-16):h;
      const move=reduced?1:smooth(age/3.1);
      shot(6.73,2.37-.49*move,4.22-.98*move,.53,1.05,-2.42,
        12.65,4.62,freeW,freeH,freeW*.51,freeH*(stacked ? .55 : .52));
    }
  }
  return {start,end,draw};
};
