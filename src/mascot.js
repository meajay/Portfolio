import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const art = document.querySelector('.art');
const photo = art.querySelector('img');

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let renderer;

function init() {
    renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    const resize = () => {
        const width = Math.min(1060, Math.round(art.clientWidth * Math.min(2, devicePixelRatio)));
        renderer.setSize(width, Math.round(width / 1.1), false);
    };
    resize();
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-3.3, 3.3, 3, -3, .1, 40);
    camera.position.set(0, 3, 14);
    camera.lookAt(0, 0, 0);
    const robot = new T.Group(), head = new T.Group();
    scene.add(robot);
    robot.position.set(0, -.05, -.45);
    robot.add(head);
    head.position.y = .47;
    const green = new T.MeshStandardMaterial({ color: 0x32db78, roughness: .39 });
    const graphite = new T.MeshStandardMaterial({ color: 0x373c43, metalness: .22 });
    const black = new T.MeshStandardMaterial({ color: 0x101513, roughness: .15 });
    const white = new T.MeshBasicMaterial({ color: 0xffffff });
    function part(parent, geometry, material, x, y, z) {
        const mesh = new T.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        parent.add(mesh);
        return mesh;
    }
    const sphere = radius => new T.SphereGeometry(radius, 48, 32);
    const box = (w,h,d,r) => new RoundedBoxGeometry(w,h,d,5,r);
    const dome = part(head, new T.SphereGeometry(1.58, 64, 32, 0, Math.PI*2, 0, Math.PI/2), green, 0, 0, 0);
    dome.scale.y = .94;
    part(head, new T.CylinderGeometry(1.58,1.55,.07,64), green, 0,-.032,0);
    part(robot,box(2.65,2.28,2.25,.6),green,0,-.78,0);
    const eyes = [];
    for (const s of [-1,1]) {
        part(head,new T.CapsuleGeometry(.092,.86,8,16),green,s*.92,1.42,0).rotation.z = -s*.55;
        const eye = part(head,sphere(.166),black,s*.61,.58,1.32);
        eye.scale.z = .65;
        part(eye,sphere(.034),white,-.04,.07,.14);
        eyes.push(eye);
        part(robot,new T.CapsuleGeometry(.44,1.1,12,32),green,s*1.47,-.66,.57).rotation.x = -.91;
        part(robot,new T.CapsuleGeometry(.55,1.4,12,32),green,s*.77,-1.7,.84).rotation.x = Math.PI/2;
    }
    part(robot,box(2.8,.13,1.6,.06),graphite,0,-1.08,1.62);
    const lid = part(robot,box(2.8,1.68,.13,.065),graphite,0,-.3,2.57);
    lid.rotation.x = .26;
    for (const s of [-1,1]) {
        for (const t of [-1,1]) {
            part(lid,box(.065,.29,.025,.012),white,s*.39,t*.09,.07).rotation.z = s*t*.76;
        }
    }
    part(lid,box(.068,.59,.025,.012),white,0,0,.07).rotation.z = -.32;
    scene.add(new T.HemisphereLight(0xffffff,0x8dc4b0,1.65));
    for (const [x,y,z,power] of [[-4,7,4,2.15],[4,4,-4,3]]) {
        const light = new T.DirectionalLight(0xffffff,power);
        light.position.set(x,y,z);
        scene.add(light);
    }

    const canvas = renderer.domElement;
    canvas.tabIndex = 0;
    canvas.setAttribute('role','slider');
    canvas.setAttribute('aria-label','Rotate Android mascot');
    canvas.setAttribute('aria-valuemin','0');
    canvas.setAttribute('aria-valuemax','359');
    canvas.setAttribute('aria-valuenow','0');
    canvas.addEventListener('keydown', e => {
        const keys = {ArrowRight:15, ArrowUp:15, ArrowLeft:-15, ArrowDown:-15, Home:0, End:359};
        if (!Object.hasOwn(keys,e.key)) return;
        e.preventDefault();
        const degrees = keys[e.key] + (e.key.startsWith('Arrow') ? Number(canvas.getAttribute('aria-valuenow')) : 0);
        rotate(degrees * Math.PI / 180);
        draw(performance.now());
    });
    function rotate(angle) {
        drag = angle;
        canvas.setAttribute('aria-valuenow', (Math.round(angle * 180 / Math.PI) % 360 + 360) % 360);
    }
    photo.after(canvas);
    let drag = 0, start, x = 0, y = 0, visible = true, last = 0;
    canvas.onpointerdown = e => {
        start = e.clientX;
        canvas.setPointerCapture(e.pointerId);
    };
    canvas.onlostpointercapture = () => { start = undefined; };
    document.addEventListener('pointermove', e => {
        if (!visible || (reduced.matches && start === undefined)) return;
        const rect = canvas.getBoundingClientRect();
        if (start !== undefined) {
            rotate(drag + (e.clientX - start) * 6 / rect.width);
            start = e.clientX;
        }
        x = T.MathUtils.clamp((e.clientX-rect.left)/rect.width-.5,-1,1);
        y = T.MathUtils.clamp((e.clientY-rect.top)/rect.height-.5,-1,1);
        if (reduced.matches) draw(performance.now());
    });
    function draw(time) {
        const t = reduced.matches ? 0 : time / 1000;
        robot.rotation.y = drag - .47;
        head.rotation.y = x * .35 + Math.sin(t*1.4)*.06;
        head.rotation.x = y * .14 + .08;
        head.position.y = .47 + Math.sin(t*2)*.035;
        for (const eye of eyes) eye.scale.y = 1 - .92 * Math.pow(Math.max(0,Math.sin(t*1.65)),180);
        renderer.render(scene,camera);
    }
    function animate(time) {
        if (time - last > 32) { draw(time); last = time; }
    }
    function refresh() {
        renderer.setAnimationLoop(null);
        if (!visible || document.hidden) return;
        draw(performance.now());
        if (!reduced.matches) renderer.setAnimationLoop(animate);
    }
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); }).observe(canvas);
    reduced.addEventListener('change',refresh);
    document.addEventListener('visibilitychange', refresh);
    new ResizeObserver(() => { resize(); refresh(); }).observe(art);
    canvas.addEventListener('webglcontextlost', () => { photo.hidden = false; canvas.hidden = true; });
    canvas.addEventListener('webglcontextrestored', () => { photo.hidden = true; canvas.hidden = false; refresh(); });
    photo.hidden = true;
    refresh();
}
try { init(); } catch {
    renderer?.dispose();
    renderer?.domElement.remove();
    photo.hidden = false;

}
