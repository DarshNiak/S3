// Evening sky. The same skyAt() colours the dome, the sea's reflections and the haze, so the horizon has no seam.
import * as THREE from 'three';

export const SUN = new THREE.Vector3(-0.42, 0.2, 0.88).normalize();
export const HAZE = new THREE.Color('#e0a58a');
/** The grey of the fog banks, and how thick it is right now. */
export const MIST = new THREE.Color('#a3aebd').convertLinearToSRGB();
export const AIR = { uMist: { value: 0 }, uSee: { value: 95 }, uGrey: { value: MIST }, /** how dark a storm makes it */ uDark: { value: 0 } };
const lin = (hex: string) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };

export const SKY_GLSL = `
const vec3 SUN = vec3(${SUN.x.toFixed(5)}, ${SUN.y.toFixed(5)}, ${SUN.z.toFixed(5)});
uniform float uDark;
vec3 skyAt(vec3 d) {
  float h = max(d.y, 0.0), s = max(dot(d, SUN), 0.0);
  vec3 low = mix(${lin('#9a8bb0')}, ${lin('#ffb27a')}, 0.25 + 0.75 * pow(s, 2.0));
  vec3 c = mix(low, ${lin('#5f86ad')}, smoothstep(0.0, 0.32, h));
  c = mix(c, ${lin('#1d3f6b')}, smoothstep(0.25, 0.95, h));
  c += ${lin('#ff9a50')} * (0.32 * pow(s, 14.0));
  return mix(c, mix(${lin('#77808c')}, ${lin('#39434f')}, smoothstep(0.0, 0.5, h)), uDark * 0.88);
}`;

export function makeSky(): THREE.Mesh {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: AIR, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `uniform float uMist; uniform vec3 uGrey; varying vec3 vDir; ${SKY_GLSL}
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        vec3 d = normalize(vDir), c = skyAt(d);
        float s = max(dot(d, SUN), 0.0);
        if (d.y > 0.02) { // long, thin clouds lit from below
          vec2 q = d.xz / (d.y + 0.16) * vec2(1.1, 2.6);
          float n = noise(q) * 0.55 + noise(q * 2.3 + 7.0) * 0.3 + noise(q * 5.1) * 0.15;
          float m = smoothstep(0.5, 0.78, n) * smoothstep(0.02, 0.2, d.y);
          c = mix(c, mix(${lin('#8b86a8')}, ${lin('#ffc79a')}, 0.25 + 0.75 * pow(s, 1.5)) * (1.0 - 0.6 * uDark), m * 0.75);
        }
        c += ${lin('#ffe9c0')} * smoothstep(0.9990, 0.9995, s) * 3.0 * (1.0 - uDark);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uGrey, uMist * (1.0 - 0.45 * smoothstep(0.1, 0.8, d.y)));
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), mat);
  m.frustumCulled = false; m.renderOrder = -1;
  return m;
}
