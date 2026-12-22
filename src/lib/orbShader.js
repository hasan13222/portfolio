// The chat orb's picture: a still glass sphere with luminous energy flowing inside, drawn by one
// WebGL fragment shader on a small canvas (see src/components/ChatOrb.jsx).
//
// Nothing is raymarched. Every surface is part of a sphere nested inside the glass, so each pixel
// finds its front and back crossings with a square root, and stacks them from back to front:
//   - sheets: broad curved surfaces, cut from a shell by a slowly turning, rippling plane. They
//     are nearly clear face-on and bright edge-on, as thin glowing film is.
//   - the band: a short tilted ring round the core, with bright rims and a green light inside.
//   - orbits: hairline great circles at different angles.
//   - the glass: a double rim, a reflection and a soft inner shadow. These never move.
// Only the insides depend on time. The silhouette is a constant circle, and everything is
// multiplied by it, so no light can leave the sphere.

export const VERTEX_SHADER = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAGMENT_SHADER = `
precision highp float;
uniform float uSize;   // canvas size, device px
uniform float uTime;   // seconds of flow
uniform float uEnergy; // 0 at rest, 1 on hover, focus or while busy
uniform vec2 uTilt;    // where the insides lean, -1 to 1

const vec3 CYAN = vec3(0.15, 0.90, 1.00);
const vec3 BLUE = vec3(0.10, 0.40, 1.00);
const vec3 TEAL = vec3(0.12, 0.85, 0.78);
const vec3 VIOLET = vec3(0.56, 0.26, 1.00);
const vec3 MAGENTA = vec3(0.98, 0.28, 0.90);
const vec3 GREEN = vec3(0.24, 1.00, 0.30);

float px; // one device pixel, in sphere radii

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

// The flowing colour of a point: teal and cyan to the lower left, blue through the middle, violet
// and magenta to the right, all wandering on their own clock.
vec3 tint(vec3 p, float seed) {
  float t = uTime * 0.23 + seed;
  float h = dot(p, vec3(0.62, 0.42, 0.25));
  h += 0.30 * sin(2.1 * p.y - 1.7 * p.z + t) + 0.22 * sin(2.7 * p.x + 1.9 * p.y - t * 1.31);
  vec3 c = mix(TEAL, CYAN, smoothstep(-1.05, -0.62, h));
  c = mix(c, BLUE, smoothstep(-0.52, -0.08, h));
  c = mix(c, VIOLET, smoothstep(0.12, 0.42, h));
  return mix(c, MAGENTA, smoothstep(0.45, 0.85, h));
}

void over(inout vec3 col, vec3 c, float a) { col = mix(col, c, clamp(a, 0.0, 1.0)); }

// One crossing (side +1 front, -1 back) of a shell of radius R, kept where it is above the plane
// with normal n at height cut.
void sheet(inout vec3 col, vec2 q, float side, float R, vec3 n, float cut, float seed, float body) {
  float rr = dot(q, q);
  float inside = smoothstep(R, R - 2.0 * px, sqrt(rr));
  if (inside <= 0.0) return;
  float z = sqrt(max(R * R - rr, 0.0004));
  vec3 p = vec3(q, side * z);
  // The ripple makes the cut edge twist instead of staying a flat circle.
  float f = dot(p, n) - cut + 0.09 * sin(3.2 * p.x - 2.6 * p.y + 2.0 * p.z + uTime * 0.41 + seed);
  float grad = max(length(n.xy - n.z * side * q / z), 0.35);
  float d = f / grad;
  float keep = smoothstep(-px, px, d) * inside;
  float film = 1.0 - z / R;
  film *= film;
  vec3 c = tint(p / R, seed);
  // Silky streaks running along the sheet, and a sheen that travels over it.
  float silk = 0.5 + 0.5 * sin(13.0 * f + 4.0 * dot(p, n.yzx) + uTime * 0.35 + seed);
  float sheen = pow(0.5 + 0.5 * sin(2.4 * dot(p, n.zxy) - uTime * 0.52 + seed * 2.0), 5.0);
  over(col, col * 0.30, keep * 0.75 * exp(-max(d, 0.0) * 4.0)); // the edge shades what is behind it
  // Densest by its cut edge, melting away from it, so sheets blend instead of stacking up flat.
  float melt = 0.45 + 0.75 * exp(-max(d, 0.0) * 2.2);
  over(col, c * (0.85 + 0.35 * silk + 0.7 * film), keep * (body * melt + 0.60 * film));
  col += keep * mix(c, vec3(0.85, 1.0, 1.0), 0.55) * sheen * 0.32;
  // The bright lip of the cut.
  float w = max(0.009, 0.75 * px);
  float glint = smoothstep(-0.5, 1.0, sin(2.2 * p.x + 2.9 * p.y - uTime * 0.33 + seed * 1.7));
  col += inside * mix(c, vec3(0.7, 0.95, 1.0), 0.3) * (0.08 + 0.62 * glint) * exp(-d * d / (w * w));
  col += keep * c * 0.30 * exp(-d * 9.0);
}

// The tilted ring round the core: a strip of shell between two parallel planes.
void band(inout vec3 col, vec2 q, float side, float R, vec3 n, float h) {
  float rr = dot(q, q);
  float inside = smoothstep(R, R - 2.0 * px, sqrt(rr));
  if (inside <= 0.0) return;
  float z = sqrt(max(R * R - rr, 0.0004));
  vec3 p = vec3(q, side * z);
  float f = dot(p, n);
  float grad = max(length(n.xy - n.z * side * q / z), 0.3);
  float d = (h - abs(f)) / grad;
  float keep = smoothstep(-px, px, d) * inside;
  vec3 c = tint(p / R + vec3(0.25, 0.0, 0.0), 2.6);
  // The inside of the ring catches the green light of the core.
  float lit = exp(-rr * 4.2);
  c = mix(c, GREEN * 0.85, lit * (side < 0.0 ? 0.96 : 0.6));
  over(col, col * 0.35, keep * 0.5);
  over(col, c * (side < 0.0 ? 1.15 : 1.0), keep * (side < 0.0 ? 0.88 : 0.34));
  float w = max(0.011, 0.85 * px);
  vec3 rim = mix(MAGENTA, vec3(0.75, 0.95, 1.0), 0.5 + 0.5 * sin(3.0 * p.x - 2.0 * p.y + uTime * 0.6));
  col += inside * rim * 0.75 * exp(-d * d / (w * w));
}

// A hairline great circle of light, brighter where its pulse is passing. Seen from the front it is an ellipse, with n's
// lean setting how open it is; the half that passes behind the core is fainter.
float orbit(vec2 q, float R, vec3 n, float phase) {
  vec2 minor = normalize(n.xy);
  vec2 e = vec2(dot(q, vec2(-minor.y, minor.x)), dot(q, minor)) / (R * vec2(1.0, max(abs(n.z), 0.05)));
  float len = max(length(e), 0.001);
  vec2 grad = e / (len * R * vec2(1.0, max(abs(n.z), 0.05)));
  float d = (len - 1.0) / length(grad);
  float w = max(0.0065, 0.55 * px);
  float pulse = 0.55 + 0.45 * sin(atan(e.y, e.x) + phase);
  return pulse * mix(0.55, 1.0, smoothstep(-0.4, 0.4, -e.y)) * exp(-d * d / (w * w));
}

// A unit normal from its turn round the view axis and its lean toward the viewer.
vec3 axis(float turn, float lean) {
  return vec3(cos(turn) * cos(lean), sin(turn) * cos(lean), sin(lean));
}

void main() {
  px = 2.0 / uSize;
  vec2 uv = (2.0 * gl_FragCoord.xy / uSize - 1.0) / (1.0 - px);
  float r = length(uv);
  float disc = 1.0 - smoothstep(1.0 - px, 1.0 + px, r);
  if (disc <= 0.0) { gl_FragColor = vec4(0.0); return; }

  float t = uTime;
  // The glass bends what is inside it, most of all near the edge.
  float r2 = r * r;
  vec2 q = uv * (0.94 + 0.10 * r2 * r2 * r2) - uTilt * 0.05 * (1.0 - r2);
  vec2 lean = uTilt * 0.35;

  vec3 col = mix(vec3(0.035, 0.09, 0.20), vec3(0.05, 0.035, 0.15), smoothstep(-0.7, 0.7, uv.x + 0.3 * uv.y));

  // Broad out-of-focus light behind everything: the bloom the sheets float in.
  col += tint(vec3(q, 0.0), 7.0) * (0.13 + 0.20 * r2);

  // Each surface turns on its own clock, in its own direction.
  vec3 n1 = axis(0.95 + t * 0.110 + lean.x, 0.30 + 0.22 * sin(t * 0.17) + lean.y);
  vec3 n2 = axis(-1.95 - t * 0.085 + lean.x, 0.34 + 0.25 * sin(t * 0.13 + 1.0) + lean.y);
  vec3 n3 = axis(3.55 + t * 0.140 + lean.x, -0.30 + 0.30 * sin(t * 0.19 + 2.0) + lean.y);
  vec3 n4 = axis(-0.70 - t * 0.120 + lean.x, 0.45 + 0.25 * sin(t * 0.15 + 4.0) + lean.y);
  vec3 nb = axis(0.86 + t * 0.075 + lean.x, 0.30 + 0.16 * sin(t * 0.21) + lean.y);

  sheet(col, q, -1.0, 0.93, n1, 0.30, 0.0, 0.40);
  sheet(col, q, -1.0, 0.86, n2, 0.05, 1.7, 0.36);
  sheet(col, q, -1.0, 0.76, n3, 0.10, 3.1, 0.30);
  band(col, q, -1.0, 0.64, nb, 0.105);

  // The core: a green light with a soft bloom, breathing in brightness only.
  float core = dot(q, q);
  float beat = 0.88 + 0.12 * sin(t * 0.9);
  col += GREEN * beat * (0.95 + 0.25 * uEnergy) * exp(-core * 8.0);
  col += mix(CYAN, BLUE, 0.6) * 0.20 * exp(-core * 2.6);

  band(col, q, 1.0, 0.64, nb, 0.105);
  sheet(col, q, 1.0, 0.76, n4, 0.34, 4.4, 0.16);
  sheet(col, q, 1.0, 0.86, n2, 0.42, 5.2, 0.14);
  sheet(col, q, 1.0, 0.93, n1, 0.56, 0.6, 0.34);

  // A little of the core's light spills over what is in front of it.
  col += GREEN * beat * 0.36 * exp(-core * 7.0);

  float lines = orbit(q, 0.66, axis(1.9 + t * 0.10, 0.62), t * 0.8)
              + orbit(q, 0.70, axis(0.35 - t * 0.13, 0.28), 2.0 - t * 0.7)
              + orbit(q, 0.62, axis(-0.9 + t * 0.08, 0.85), 4.0 + t * 0.6);
  col += vec3(0.35, 0.85, 1.0) * lines * (0.55 + 0.35 * uEnergy);

  col *= 1.0 + 0.22 * uEnergy;

  // The glass, lit from the upper left and tinted violet on the right. Nothing here uses time.
  float side = smoothstep(-0.8, 0.8, uv.x + 0.25 * uv.y);
  vec3 rimTint = mix(vec3(0.45, 0.95, 1.0), vec3(0.74, 0.50, 1.0), side);
  float shell = smoothstep(0.915, 0.94, r);
  col = mix(col, col * 0.45 + rimTint * 0.20, shell);
  float w1 = max(0.010, 0.7 * px);
  float inner = (r - 0.932) / w1;
  float outer = (r - 0.982) / max(0.012, 0.8 * px);
  col += rimTint * (0.42 * exp(-inner * inner) + 0.85 * exp(-outer * outer));
  col += rimTint * 0.16 * pow(r, 9.0);
  // A curved window reflection along the upper left, and its faint echo opposite.
  vec2 dir = uv / max(r, 0.001);
  float arc = (r - 0.83) / 0.055;
  float gloss = exp(-arc * arc);
  col += vec3(0.88, 0.98, 1.0) * gloss * 0.50 * smoothstep(0.72, 0.99, dot(dir, normalize(vec2(-0.55, 0.83))));
  col += vec3(0.95, 0.72, 1.0) * gloss * 0.24 * smoothstep(0.80, 0.99, dot(dir, normalize(vec2(0.60, -0.80))));

  col = 1.0 - exp(-col * 1.45); // roll highlights off instead of clipping them
  col = mix(vec3(dot(col, vec3(0.3, 0.59, 0.11))), col, 1.32);
  col = clamp(col, 0.0, 1.0);

  // Behind the icon the light is squeezed under a luminance of 0.16, so the white icon has at least
  // 4.5:1 contrast there whatever passes by. It is made purer first, so the core still reads as a
  // deep glowing green, and squeezed rather than cut off, so the layers keep their depth.
  float pocket = 1.0 - smoothstep(1.0, 1.55, length(uv / vec2(0.42, 0.42)));
  vec3 deep = clamp(mix(vec3(dot(col, vec3(0.3, 0.59, 0.11))), col, 1.9), 0.0, 1.0);
  float lum = dot(pow(deep, vec3(2.2)), vec3(0.2126, 0.7152, 0.0722));
  deep *= pow(0.16 * (1.0 - exp(-lum / 0.16)) / max(lum, 0.001), 1.0 / 2.2);
  col = mix(col, deep, pocket);

  // Slightly see-through; brighter light covers more of the page behind.
  float glow = max(col.r, max(col.g, col.b));
  float alpha = mix(0.88, 1.0, smoothstep(0.1, 0.6, glow)) * disc;
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

// Prepares a canvas and returns { draw, dispose }, or null where WebGL is missing or the shader
// does not build, so the caller can leave its CSS fallback in place.
export function createOrbRenderer(canvas) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl || gl.isContextLost()) return null;

  const program = gl.createProgram();
  const shaders = [compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER), compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)];
  shaders.forEach((shader) => gl.attachShader(program, shader));
  gl.linkProgram(program);
  shaders.forEach((shader) => gl.deleteShader(shader));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  // One triangle that covers the whole canvas.
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(program);
  const uniform = Object.fromEntries(["uSize", "uTime", "uEnergy", "uTilt"].map((name) => [name, gl.getUniformLocation(program, name)]));

  return {
    draw({ size, time, energy = 0, x = 0, y = 0 }) {
      if (canvas.width !== size) {
        canvas.width = size;
        canvas.height = size;
      }
      gl.viewport(0, 0, size, size);
      gl.uniform1f(uniform.uSize, size);
      gl.uniform1f(uniform.uTime, time);
      gl.uniform1f(uniform.uEnergy, energy);
      gl.uniform2f(uniform.uTilt, x, y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
