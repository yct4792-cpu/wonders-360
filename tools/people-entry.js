import * as THREE from 'three';
import {Person} from '../src/walk/people.js';
window.shot = () => {
  const r = new THREE.WebGLRenderer({antialias: true}); r.setSize(1200, 600); document.body.appendChild(r.domElement);
  const sc = new THREE.Scene(); sc.background = new THREE.Color('#bcd');
  sc.add(new THREE.HemisphereLight('#fff', '#886', 1.6)); const d = new THREE.DirectionalLight('#fff', 2); d.position.set(2, 4, 3); sc.add(d);
  const specs = [{wear: 'kilt', top: null, bottom: '#f0ead8', hat: 'headcloth', collar: '#2f8f7f'}, {female: true, wear: 'gown', top: '#f4efe2', collar: '#c23b2e'}, {wear: 'robe', top: '#7a2f28', sleeves: 'wide', hat: 'mandarin', beard: '#201812'}, {wear: 'trousers', top: '#3a5a8a', bottom: '#2c2c34', shoes: '#222', camera: true, pack: '#a8392f', hat: 'cap'}, {female: true, wear: 'dress', top: '#c9646a', hair: '#4a2c18', skin: '#e0b08a'}, {wear: 'armor', top: '#8a2a22', bottom: '#5a3a2a', hat: 'helmet', cloak: '#a8231c'}, {child: true, wear: 'tunic', top: '#d9a53c', skin: '#8a5530'}, {wear: 'loin', top: null, hat: 'feathers', skin: '#96603c'}];
  const ps = specs.map((s, i) => { const p = new Person(s, i + 1); p.root.position.x = (i - 3.5) * .85; sc.add(p.root); return p; });
  ps[1].speed = 1.2; ps[4].pose = 'wave'; ps[6].pose = 'cheer'; ps[7].talk = 9; ps[2].pose = 'bow';
  for (let i = 0; i < 40; i++) ps.forEach(p => p.update(.05));
  const cam = new THREE.PerspectiveCamera(30, 2, .1, 50); cam.position.set(1.2, 1.4, 6.3); cam.lookAt(0, .95, 0); r.render(sc, cam);
  const a = r.domElement.toDataURL('image/png');
  cam.position.set(-1.9, 1.62, 1.7); cam.fov = 26; cam.updateProjectionMatrix(); cam.lookAt(-2.55, 1.5, 0); r.render(sc, cam);
  return [a, r.domElement.toDataURL('image/png')];
};
