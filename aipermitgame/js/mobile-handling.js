/* Touch driving uses the same fixed-step tires, steering, curbs and traffic
 * rules as keyboard. A turn starts only on a driver's explicit direction.
 * The assist selects a local lane, never the next step from the route. */
RT.createMobileHandling = function ({car, map, rules, signals, traffic, lessons}) {
  const {clamp, fromMph, wrapAngle, DIRS, rightOf} = RT.U;
  const s = car.state, q = Math.PI / 2;
  const dot = (x,z,d) => x*d.x + z*d.z;
  const ahead = (point, origin, d) => dot(point.x-origin.x, point.z-origin.z, d);
  const compass = ['S','E','N','W'];
  const direction = angle => compass[(Math.round(angle/q)%4+4)%4];
  const onRoad = (seg, distance) => {
    const p = map.nodes[seg.a];
    return seg.axis === 'x' ? {x:distance,z:p.z} : {x:p.x,z:distance};
  };
  let turn = null, assist = true, trim = 0, driveTime=0, brakingToLine=false, yieldTime=0;
  const drive = {throttle:0,brake:0,reverse:0,steer:0,firmBrake:false};
  const wheelAngle = () => car.maxWheelAngle(Math.abs(s.v));
  const loopLimit=map.overlook.x1-7.2;

  function cancelTurn() {
    if (turn && s.blinker === -turn.side) car.setBlinker(s.blinker);
    turn = null; yieldTime=0;
  }
  function reset() {
    cancelTurn();
    driveTime=trim=0;
    brakingToLine=false;
  }
  function enable(value) { assist=value;reset(); }

  // Find the lane the driver requested. A parking entrance and the end of
  // the same block can both be in range, so choose the nearer available one.
  function opening(side) {
    if (!assist || s.v < -.05) return null;
    const travel=direction(s.heading), d=DIRS[travel], r=rightOf(d);
    if (Math.cos(s.heading)*d.z+Math.sin(s.heading)*d.x<.87) return null;
    const loc=map.locate(s.x,s.z);
    let best=null;
    function consider(junction, offset, outgoing, name, kind) {
      const distance=ahead(junction,s,d);
      if (distance < (side>0 ? 2.2 : -1.6) || distance>34 ||
          best && distance>=best.distance) return;
      const crossing=kind==='gate' ? 0 : -side*outgoing;
      const radius=side>0 ? 5.3 : 8.1;
      best={d,r,side,junction,offset,crossing,radius,distance,name,kind};
    }
    const lot=lessons.DESTS.office, overlook=lessons.DESTS.overlook;
    // Cars arrive at the water facing away from the exit. Sweep around
    // inside the pad first, then take the requested lane onto Ridge.
    if (loc.overlook && travel==='E' && lessons.dest!==overlook &&
        s.x<loopLimit && s.x>map.overlook.x0+3.8) {
      const z=s.z+side*11;
      const loopSide=z>map.overlook.z1-2 || z<map.overlook.z0+2 ? -side : side;
      return {kind:'loop', name:overlook.seg.name, junction:{x:s.x,z:s.z},d,r,
        radius:5.1, side, loopSide, distance:0};
    }
    // When the front axle is already at the driveway it can be over asphalt.
    for(const place of [lot,overlook]) {
      if(travel!==(place===lot?'N':'W'))continue;
      const isLot=place===lot;
      const pad=isLot?map.lot:map.overlook;
      const along=isLot?s.x:s.z, min=isLot?pad.x0:pad.z0, max=isLot?pad.x1:pad.z1;
      if(along<min+1.4 || along>max-1.4)continue;
      const junction=onRoad(place.seg,along);
      const dist=ahead(junction,s,d);
      if(dist>0 && (loc.lot || loc.overlook || loc.seg===place.seg))
        consider(junction,0,place.seg.width/4,place.seg.name,'exit');
    }
    const ap=rules.approach;
    const inbound=loc.node && map.segments[loc.node.exits[RT.U.OPPOSITE[travel]]];
    const crossStreet=loc.seg && loc.seg.axis!==(d.x?'x':'z');
    const corner=crossStreet && [map.nodes[loc.seg.a],map.nodes[loc.seg.b]]
      .find(n=>Math.abs(n.x-s.x)+Math.abs(n.z-s.z)<10 && n.degree===2);
    const seg=corner ? map.segments[corner.exits[RT.U.OPPOSITE[travel]]] :
      loc.seg || inbound || (ap?.travel===travel && !loc.node ? ap.seg : null);
    if (seg && seg!==map.closedSegment && seg.axis===(d.x?'x':'z')) {
      const offset=seg.width/4, node=map.nodes[d.x+d.z>0?seg.b:seg.a];
      const out=direction(Math.atan2(d.x,d.z)-side*q);
      const next=map.segments[node.exits[out]];
      if (next && next!==map.closedSegment) consider(node,offset,next.width/4,next.name,'street');
      for (const place of [lot,overlook]) {
        if(place.seg!==seg)continue;
        const center=onRoad(seg,place.at);
        if(ahead(place,center,r)*side<=0)continue;
        // Don't redirect a street turn into a driveway from a block away.
        if (lessons.dest!==place && ahead(center,s,d)>16)continue;
        consider(center,offset,0,place===lot?'Permit Office':'Overlook','gate');
      }
    }
    return best;
  }
  function requestTurn(side) {
    if(side!==-1 && side!==1)return false;
    if (turn && turn.side===side) { cancelTurn(); return true; }
    const path=opening(side);
    cancelTurn();
    if (!path) return false;
    turn=path;
    if(s.blinker!==-side)car.setBlinker(-side);
    return true;
  }

  // Follow a quarter circle tangent to the two lane centers. Pure pursuit
  // aims ahead of the front wheels, so the car still has to make the bend.
  // Clamping steering lock and turn speed also keeps a late input physical.
  function corner() {
    const {d,r,side,junction,offset,crossing,radius:R,kind}=turn;
    if(kind==='loop'){
      const toward=turn.loopSide;
      const u=s.x-junction.x, b=(s.z-junction.z)*toward, length=Math.PI*R;
      const arc=u<0 && b>R ? length-u : R*Math.atan2(u,R-b);
      if (arc>=length-.12 && -Math.sin(s.heading)>.87) {
        const next=opening(side);
        if (next?.kind==='exit') {turn=next;return corner();}
        cancelTurn();return null;
      }
      if(arc>length+3 || s.bump>2){cancelTurn();return null;}
      const t=arc+3.28;
      const dx=(t>length?length-t:R*Math.sin(t/R))-u;
      const dz=((t>length?2*R:R*(1-Math.cos(t/R)))-b)*toward;
      return {steer:aimAt(dx,dz),limit:4.2};
    }
    const a=ahead(s,junction,d), b=(ahead(s,junction,r)-offset)*side;
    const u=a-crossing+R, L=R*q;
    const arc=u<0?u:b>R?L+b-R:R*Math.atan2(u,R-b);
    const aligned=dot(Math.sin(s.heading),Math.cos(s.heading),r)*side;
    if (arc>L+(kind==='gate'?1.1:2.6) && aligned>.92 || arc>L+9 || arc < -43 || Math.abs(a)>43 || s.bump>2) {
      cancelTurn();
      return null;
    }
    const look=clamp(2.65+Math.abs(s.v)*.22,3.15,5.6);
    const t=arc+look;
    const along=t<0 ? t : t>L ? R : R*Math.sin(t/R);
    const across=t<0 ? 0 : t>L ? R+t-L : R*(1-Math.cos(t/R));
    const dx=along-u, dz=(across-b)*side;
    const steer=aimAt(dx*d.x+dz*r.x,dx*d.z+dz*r.z);
    const exit=Math.max(0,arc-L+1), bend=side>0?4.6:5.65;
    const limit=Math.sqrt(bend*bend + Math.max(0,-u-1.7)*9.6 + 6*exit);
    return {steer,limit,arc,bend};
  }
  function aimAt(dx,dz) {
    const lateral=dot(dx,dz,rightOf(car.forward()));
    const aim=Math.atan(5*lateral/Math.max(.4,dx*dx+dz*dz));
    return clamp(aim/wheelAngle(),-1,1);
  }
  // Check the intended arc against passing traffic before entering it.
  // Look along the curve, including the far lane of a left turn. A stopped
  // driver can keep holding GO until the gap opens, or cancel with the wheel.
  function crossingTraffic(path) {
    const {arc,bend}=path;
    // The car can roll a couple of metres while braking. Keep checking
    // through that rollout, especially on an exit with back-to-back cars.
    if (arc===undefined || arc > (yieldTime>0 ? 4.8 : 2.25) || arc < -11) return false;
    const {radius:R,side,d,r,junction,offset,crossing}=turn;
    const L=R*q, speed=Math.max(0,s.v);
    const accelTime=Math.max(0,(bend-speed)/4);
    for(const c of traffic.cars) {
      if(c.v<.45 || Math.abs(c.x-s.x)>47 || Math.abs(c.z-s.z)>47)continue;
      const fx=Math.sin(c.h),fz=Math.cos(c.h);
      const vx=dot(fx,fz,d),vz=dot(fx,fz,r)*side;
      const x=ahead(c,junction,d)-crossing+R, z=(ahead(c,junction,r)-offset)*side;
      if (vx>.76 && x<arc || vz>.76 && z>R+2) continue;
      for(let t=.18;t<2.75;t+=.18) {
        const ramp=Math.min(accelTime,t);
        const a=arc+speed*ramp+2*ramp*ramp+bend*(t-ramp);
        if (a>L+3)break;
        const theta=clamp(a/R,0,q), sin=Math.sin(theta),cos=Math.cos(theta);
        const dx=x+vx*c.v*t-(a<0?a:R*sin);
        const dz=z+vz*c.v*t-(a>L?R+a-L:R*(1-cos));
        if (Math.abs(dx)>5.5 || Math.abs(dz)>5.5)continue;
        // Project the two cars onto both sets of axes. A near miss alongside
        // another lane shouldn't stop the turn.
        const forward=Math.abs(vx*cos+vz*sin), sideways=Math.abs(vz*cos-vx*sin);
        if (Math.abs(dx*cos+dz*sin)<2.3+forward*c.len*.5+sideways &&
            Math.abs(dz*cos-dx*sin)<1.28+sideways*c.len*.5+forward &&
            Math.abs(dx*vx+dz*vz)<c.len*.5+.3+2*forward+sideways &&
            Math.abs(dz*vx-dx*vz)<1.28+2*sideways+forward) return true;
      }
    }
    return false;
  }

  // On a side street the through road can have a steady flow even when
  // we've served our stop. Wait for a gap long enough to cross from rest.
  function throughTraffic() {
    const ap=rules.approach;
    if (!ap || ap.crossed || !ap.stoppedDone || s.v>3.5) return false;
    const d=DIRS[ap.travel], r=rightOf(d);
    for (const c of traffic.cars) {
      if (c.v<.45) continue;
      const dist=ahead(c,s,d);
      if(dist<=0 || dist>ap.dlPrev+17)continue;
      const lat=ahead(c,s,r), across=dot(Math.sin(c.h),Math.cos(c.h),r);
      if(Math.abs(across)<.72 || lat*across>=0)continue;
      const pass=Math.sqrt(.25*s.v*s.v + .5*(dist+3))-.5*s.v;
      if (Math.abs(lat)<c.v*Math.abs(across)*(pass+.25)+c.len*.5+1) return true;
    }
    return false;
  }
  function hasPriority() {
    const ap=rules.approach;
    if(!ap?.stoppedDone || ap.crossed || !ap.node.allWay || s.v>2)return false;
    // A car released by the other stop sign has already earned the next
    // crossing, even if it is still pulling away at walking speed.
    return traffic.cars.some(c=>c.stopDone && (c.dir>0 ? c.seg.b : c.seg.a)===ap.node.id);
  }

  // On release, gently settle *within the current lane* on straight roads.
  // Do not turn onto another street or cross the center line for the player.
  function centerLane() {
    const ap=rules.approach;
    if(!assist || !ap || s.v<1.3 || ap.crossed || ap.dlPrev<1)return 0;
    const d=DIRS[ap.travel], r=rightOf(d);
    const lat=ahead(s,ap.node,r), dif=wrapAngle(s.heading-Math.atan2(d.x,d.z));
    if(lat<.35 || lat>ap.seg.width/2+.1 || Math.abs(dif)>.49)return 0;
    const miss=ap.seg.width/4-lat;
    if(Math.abs(miss)<.06 && Math.abs(dif)<.012)return 0;
    const reach=clamp(s.v*.8,4.7,12.5);
    const goal=Math.atan2(miss,reach);
    return clamp(Math.atan(5*Math.sin(goal+dif)/reach)/wheelAngle(),-.38,.38);
  }
  function stoppingLine() {
    const ap=rules.approach;
    if(!ap || ap.crossed || ap.stoppedDone || ap.answered || !Number.isFinite(ap.dlPrev))return Infinity;
    if (ap.kind==='stop' || ap.kind==='signal' && signals.light(ap.node.id,ap.axis)!=='green') return ap.dlPrev;
    return Infinity;
  }
  function leadCar() {
    if(!traffic.cars.length)return Infinity;
    const d=car.forward(), r=rightOf(d);
    let gap=Infinity;
    for(const c of traffic.cars){
      const x=c.x-s.x,z=c.z-s.z;
      if(Math.abs(x)>36 || Math.abs(z)>36)continue;
      const headway=dot(x,z,d);
      if(headway<1.8 || Math.abs(dot(x,z,r))>1.98 || Math.cos(c.h-s.heading)<.65)continue;
      gap=Math.min(gap,headway-2-.5*c.len);
    }
    return gap;
  }
  function liftDistance() {
    const v=Math.abs(s.v);
    return car.brakeDistance()+clamp(v*.41+1.7,1.65,8.5);
  }
  // Keep the driver responsible for the last few metres. Holding GO will
  // run a red. Letting go in the marked window applies a progressive brake.
  function update(input,dt) {
    const {gas,reverse,brake,steer,boost=0}=input;
    let target=fromMph(rules.limit), steerDemand=steer;
    const v=Math.abs(s.v);
    driveTime=gas ? driveTime+dt : 0;
    if (reverse) cancelTurn();
    const path=turn && corner();
    const blocked=assist && !reverse && (path || !steer) && (hasPriority() ||
      (path ? crossingTraffic(path) : throughTraffic()));
    yieldTime=blocked ? .35 : Math.max(0,yieldTime-dt);
    if (path) { target=Math.min(target,path.limit); steerDemand=path.steer; }
    else if(!steer && !reverse)steerDemand=centerLane();
    else if(assist && !reverse) target=Math.min(target,5.5+9.5*(1-Math.abs(steer)));
    const line=reverse?Infinity:stoppingLine();
    const gap=reverse?Infinity:leadCar();
    const atLake=map.inRect(map.overlook,s.x,s.z,.05);
    if (atLake || map.inRect(map.lot,s.x,s.z,.05))target=Math.min(target,5.6);
    let waitForExit=false;
    if (assist && !reverse) {
      // Preserve the space needed to turn around after the lake reflection.
      // The driver still chooses the exit, or can steer manually at any time.
      if(atLake && !turn && !steer && Math.sin(s.heading)>.9) {
        if (lessons.dest===lessons.DESTS.overlook)
          target=Math.min(target,Math.sqrt(2.7**2+Math.max(0,loopLimit-6-s.x)*7.8));
        else waitForExit=s.x>=loopLimit-6;
      }
      target=Math.min(target,Math.sqrt(3.7**2+Math.max(0,line-3)*8.1),
        Math.sqrt(1.85**2+Math.max(0,gap-3.2)*7.9));
      // Leave time to choose a direction on the way into a tight corner.
      const ap=rules.approach;
      if (!turn && ap && !ap.crossed) {
        const plan=lessons.plan, next=plan?.edges?.[plan.i+1];
        const bend=next?.from===ap.node && next.travel!==ap.travel;
        const blindEnd=ap.node.exits[ap.travel]===null;
        if(bend || blindEnd)target=Math.min(target,Math.sqrt(6.1**2+Math.max(0,ap.dlPrev)*8.2));
      }
    }
    if(reverse)target=3.5;
    else if(boost>0)target=RT.U.lerp(target,24,boost);
    drive.steer=steerDemand;
    drive.firmBrake=false;
    drive.brake=drive.throttle=drive.reverse=0;
    if (gas && !brake && (waitForExit || yieldTime>0 && line===Infinity) && !boost) {
      brakingToLine=false;
      drive.brake=1;
      drive.firmBrake=v>6;
    } else if (brake || !gas) {
      if(brake) brakingToLine=false;
      else if(assist && !reverse && s.v>.5 && line<=liftDistance()+.5 && line>0 && line<gap) brakingToLine=true;
      if(line===Infinity || line>liftDistance()+1.2 || s.v<=.1 || gap<=line) brakingToLine=false;
      if(brakingToLine) {
        const decel=v*v/(2*Math.max(.18,line-1.35));
        drive.brake=clamp((decel-.55)/8.8,.22,1);
        if(decel>9.45){drive.firmBrake=true;drive.brake=clamp((decel-.55)/13.5,.65,1);}
      }else {
        drive.brake=1;
        drive.firmBrake=brake || gap<car.brakeDistance()+1.6;
      }
    } else {
      brakingToLine=false;
      const coeff=reverse?2.75:Math.max(1,4.45-v*.103);
      const drag=(.43+.0043*v*v)*.65;
      const diff=target-v;
      const demand=clamp((2.9*diff+drag)/coeff,0,Math.min(1,.55+driveTime*2.4));
      if(diff<-.35)drive.brake=clamp((-diff*3.35-.55)/8.8,0,.82);
      else if(reverse) drive.reverse=demand;
      else drive.throttle=demand;
    }
    trim=steerDemand;
    return drive;
  }
  return {update,requestTurn,cancelTurn,opening,reset,enable,liftDistance,leadCar,
    loopLimit,
    get assist(){return assist;},get turn(){return turn;},get yielding(){return yieldTime>0;},
    get wheel(){return trim;}};
};
