// Extruded, laminated glass mark. All geometry and lighting are local, in object units.
(() => {
  const prism = document.getElementById('prism');
  const canvas = prism.querySelector('canvas');
  const { scene, reduced } = window.studioMotion;
  const settings = { turn: .23, tilt: .14, float: .018, speed: .65, spread: .135 };
  const TAU = Math.PI * 2;
  const { cos, sin, hypot } = Math;
  const small = matchMedia('(max-width: 740px)').matches || (navigator.hardwareConcurrency || 8) < 5 || (navigator.deviceMemory || 8) <= 2;

  const vertex = `
    attribute vec3 vertex, normal;
    attribute vec2 layer;
    uniform vec3 angles;
    uniform float size, split, lift;
    varying vec3 N, P, local;
    varying float finish;
    mat2 turn(float a) {
      return mat2(cos(a),sin(a),-sin(a),cos(a));
    }
    vec3 rotate(vec3 v) {
      v.yz = turn(angles.x) * v.yz;
      v.xz = turn(angles.y) * v.xz;
      v.xy = turn(angles.z) * v.xy;
      return v;
    }
    void main() {
      local = vertex;
      local.z += layer.x * split;
      P = rotate(local);
      N = rotate(normal);
      finish = layer.y;
      // Eye at (0,0,5). The optical axis stays fixed while the layers separate.
      float w = 1.0 - P.z * .13;
      gl_Position = vec4(P.xy * size + vec2(0.,lift), -P.z*.3, w);
    }`;
  const fragment = `
    precision highp float;
    varying vec3 N, P, local;
    varying float finish;
    uniform vec3 ink;
    uniform float time;
    float strip(float d, float width, float fade) {
      return 1. - smoothstep(width, width+fade, abs(d));
    }
    // Three softboxes, two narrow strip lights, violet spill from below.
    vec3 room(vec3 r) {
      float u = r.x + .39*r.y + .26*r.z;
      float v = r.y - .22*r.x + .07*r.z;
      float left = strip(u+.68,.064,.16);
      float top = strip(v-.73,.045,.12);
      float right = strip(u-.87,.085,.026);
      float bounce = strip(v+.73,.11,.24);
      vec3 sky = vec3(.034,.025,.063) + ink*.09;
      sky += vec3(.93,.94,1.) * (top*.94 + left*.66 + right*.56);
      sky += mix(ink,vec3(1.),.58)*strip(u+.46,.012,.021);
      sky += vec3(.69,.69,.96)*strip(v-.51,.006,.016);
      sky += ink * (bounce*1.35 + strip(u-.57,.06,.18)*.77);
      sky += vec3(.78,.66,1.)*strip(v+.55,.018,.027);
      sky += vec3(.25,.4,.68)*strip(u-.56,.006,.044);
      return sky;
    }
    void main() {
      vec3 eye = normalize(vec3(0.,0.,5.)-P);
      vec3 n = normalize(N);
      float cosA = abs(dot(eye,n));
      float rim = pow(1.-cosA,2.5);
      vec3 r = reflect(-eye,n);
      r = normalize(r + .21*P + vec3(.06*sin(time),.05*cos(time),0.));
      vec3 env = room(r);
      float line = r.y + r.x*.49 + .48*local.y;
      float edge = strip(line+.62,.002,.012);
      float inner = strip(line-.01,.006,.19);
      vec3 deep = vec3(.018,.012,.045)+ink*.105;
      vec3 core = deep + ink*(.06 + .32*inner + .52*strip(line+1.05,.03,.31));
      float shine = strip(r.x - r.y*.27+local.x*.24+.08,.012,.14);
      core += vec3(.69,.61,.89)*(.18*shine + .22*edge);
      // Chromatic caustics inside the polished bevel, with a harder silver rim.
      vec3 transmitted = room(normalize(.3*P - r + vec3(.06,.2,.0)));
      vec3 glass = core + env * (.26 + .58*rim) + transmitted*ink*.31;
      vec3 metal = env*.89 + vec3(.10,.078,.13)+ink*(.04+.16*inner);
      vec3 color = mix(glass, metal, finish);
      color += rim * (.28 + .38*finish) * mix(ink,vec3(1.),.62);
      color += vec3(.35,.26,.53)*pow(max(dot(r,normalize(vec3(.12,.8,.56))),0.),60.);
      gl_FragColor = vec4(color,1.);
    }`;

  function renderer(target) {
    const gl = target.getContext('webgl', { antialias: true, alpha: true, powerPreference: 'low-power' });
    if (!gl) return;
    const program = gl.createProgram();
    function shader(kind, source) {
      const id = gl.createShader(kind);
      gl.shaderSource(id, source);
      gl.compileShader(id);
      gl.attachShader(program,id);
      gl.deleteShader(id);
    }
    shader(gl.VERTEX_SHADER,vertex);
    shader(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [name,count,start] of [['vertex',3,0],['normal',3,12],['layer',2,24]]) {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location,count,gl.FLOAT,false,32,start);
    }
    const uniform = name => gl.getUniformLocation(program, name);
    const angle = uniform('angles'), scale = uniform('size'), space = uniform('split');
    const palette = uniform('ink'), offset = uniform('lift'), clock = uniform('time');
    let count;
    return {
      set(mesh) {
        count = mesh.length / 8;
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STATIC_DRAW);
      },
      render(x,y,z,size,lift=0,split=0,t=0,color=[.45,.2,1]) {
        gl.viewport(0,0,target.width,target.height);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform3f(angle,x,y,z);
        gl.uniform3fv(palette,color);
        gl.uniform1f(scale,size);
        gl.uniform1f(space,split);
        gl.uniform1f(offset,lift);
        gl.uniform1f(clock,t);
        gl.drawArrays(gl.TRIANGLES,0,count);
      }
    };
  }

  // The contours share vertices at their corners. Normals are split at each
  // polished edge, so all sides reflect independently through a full turn.
  function letter() {
    const corners = [[-.99,.89],[-.445,.89],[-.025,-.38],[.025,-.38],
      [.445,.89],[.99,.89],[.35,-.94],[-.35,-.94]];
    const normals = corners.map(([x,y], i) => {
      const [u,v] = corners[(i+1)%8], length = hypot(u-x,v-y);
      return [(y-v)/length,(u-x)/length];
    });
    const inset = corners.map(([x,y],i) => {
      // Preserve the narrow counter at the bottom of the V.
      if (i===2 || i===3) return width => [x, y-width*3.18];
      const [a,b] = normals[(i+7)%8], [c,d] = normals[i];
      const factor = 1/(1+a*c+b*d);
      return width => [x-width*(a+c)*factor, y-width*(b+d)*factor];
    });
    const data = [];
    const cap = [0,1,2, 0,2,7, 2,3,7, 7,3,6, 3,4,5, 3,5,6];
    // Inset, depth, polish. The middle groove and raised lips catch strip lights.
    const bevel = [[.104,.068,.04],[.078,.081,.28],[.073,.081,.95],[.065,.073,.08],
      [.044,.073,.24],[.025,.076,.52],[.012,.069,.92],[.003,.058,.48],[0,.045,.8],[0,0,.08]];
    for (let layer=-1;layer<=1;layer++) {
      for (const side of [1,-1]) {
        const z = d => layer*.182 + d*side;
        for (const p of cap) {
          const [x,y] = inset[p](bevel[0][0]);
          data.push(x,y,z(bevel[0][1]),x*.16,y*.18,side,layer,.015);
        }
        for (let b=1; b<bevel.length;b++) {
          const [d0,z0,f0] = bevel[b-1], [d1,z1,f1] = bevel[b];
          const rise = (z0-z1)/(d0-d1 || .00001);
          normals.forEach(([a,c],i) => {
            const j = (i+1)%8;
            function point(k,d,h,finish) {
              const [x,y] = inset[k](d);
              const curve = .095 * Math.min(3,1+Math.abs(rise));
              data.push(x,y,z(h),a*rise+x*curve,c*rise+y*curve,side,layer,finish);
            }
            point(i,d0,z0,f0); point(j,d0,z0,f0); point(j,d1,z1,f1);
            point(j,d1,z1,f1); point(i,d1,z1,f1); point(i,d0,z0,f0);
          });
        }
      }
    }
    return data;
  }

  // The drawing surface includes overscan, so changing orientation never zooms the camera.
  function still() {
    prism.hidden = true;
    if (prism.parentElement.querySelector('img')) return;
    const poster = new Image();
    poster.alt = '';
    poster.src = 'assets/studio-glass.webp';
    prism.before(poster);
  }

  function setupPrism() {
    if (navigator.connection?.saveData) return still();
    let engine;
    const hero = document.querySelector('.hero');
    let spin = 0, yaw = 0, pitch = 0, targetX = 0, targetY = 0;
    let drag, lastW = 0, hover = false, spread = 0, time = 0, moved = false;
    const init = () => {
      engine = renderer(canvas);
      if (!engine) { engine=null; return still(); }
      engine.set(letter());
      prism.hidden = false;
    };
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      still();
      engine = null;
    });
    canvas.addEventListener('webglcontextrestored', () => { init(); redraw(); });
    const redraw = scene(hero, (dt) => {
      if (reduced.matches) return still();
      if (engine === undefined) init();
      if (!engine) return still();
      prism.hidden = false;
      const w = Math.min(small ? 720 : 1250, Math.round(prism.clientWidth * 1.36 * Math.min(1.6,devicePixelRatio)));
      if (w !== lastW) canvas.width = canvas.height = lastW = w;
      if (!drag) time += dt * settings.speed;
      const blend = drag ? 1 : 1-Math.exp(-dt*8);
      yaw += (targetX+spin-yaw)*blend;
      pitch += (targetY-pitch)*blend;
      spread += (Number(hover||!!drag)-spread)*(1-Math.exp(-dt*6));
      const entry = Math.pow(Math.max(0,1-time/0.92),4);
      const angle = .34 + .052*sin(time) + yaw + entry*1.08;
      const tilt = .11 + .036*cos(time*.86) + pitch;
      const roll = -.09 + .023*sin(time*.81) - entry*.26;
      const lift = .035 + sin(time*1.28)*settings.float;
      const gap = spread*settings.spread + entry*.32;
      const size = .816 / 1.36;
      engine.render(tilt,angle,roll,size,lift,gap,time);
      return true;
    }, small ? 30 : 60);
    const reset = () => { hover=false; targetX=targetY=0; };
    hero.addEventListener('pointermove', event => {
      if (drag) {
        if (event.pointerId !== drag.id) return;
        const dx = event.clientX - drag.x;
        if (Math.hypot(dx,event.clientY-drag.y)>4) moved = true;
        spin = drag.from - dx*TAU/drag.width;
        targetY = Math.max(-.35,Math.min(.35,drag.pitch+(event.clientY-drag.y)*.003));
      } else if (event.pointerType === 'mouse' && !prism.hidden) {
        const box = prism.getBoundingClientRect();
        targetX = -settings.turn * Math.max(-1,Math.min(1,2*(event.clientX-box.left)/box.width-1));
        targetY = settings.tilt * (2*(event.clientY-box.top)/box.height-1);
        hover = prism.contains(event.target);
      }
    });
    hero.addEventListener('pointerleave', () => { if (!drag) reset(); });
    prism.addEventListener('pointerdown', event => {
      if (event.button!==0 || !event.isPrimary) return;
      moved = false;
      drag={id:event.pointerId,x:event.clientX,y:event.clientY,from:yaw,pitch,width:prism.clientWidth};
      spin=yaw; targetX=0; targetY=pitch;
      prism.setPointerCapture(event.pointerId);
    });
    prism.addEventListener('lostpointercapture', event => {
      if (event.target!==prism || !drag) return;
      spin = Math.round(spin / TAU)*TAU;
      drag = null;
      reset();
    });
    prism.addEventListener('click', event => {
      if (!moved || event.detail===0) spin -= TAU;
    });
    prism.addEventListener('keydown', event => {
      if (event.key==='ArrowLeft' || event.key==='ArrowRight') {
        event.preventDefault();
        spin += event.key==='ArrowRight' ? -TAU/8 : TAU/8;
      }
      if (event.key==='Escape') spin = Math.round(yaw/TAU)*TAU;
    });
  }
  setupPrism();
})();
