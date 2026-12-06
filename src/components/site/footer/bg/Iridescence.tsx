'use client';

import type { CSSProperties } from 'react';
import { useGlLayer, type GlContext, type GlLayer, type GlSpec } from '@/components/gl/useGlLayer';
import { buildProgram, makeTriangle } from '@/lib/gl/program';
import type { BgProps } from './registry';

export interface IridescenceProps {
  // A [r, g, b] triple (0 to 1), a CSS color, or a tone: "ink", "accent", "base" (see lib/gl/colors.ts).
  color?: string | [number, number, number];
  speed?: number;
  amplitude?: number;
  mouseReact?: boolean;
  scale?: number;
  detail?: number;
  rotation?: number;
  warp?: number;
  hueShift?: number;
  saturation?: number;
  brightness?: number;
  contrast?: number;
  stir?: number;
  sheen?: number;
  clickSwirl?: boolean;
  grain?: number;
  fade?: number;
  opacity?: number;
  resolution?: number;
  paused?: boolean;
  className?: string;
  style?: CSSProperties;
}

type Settings = {
  color: string | [number, number, number];
  speed: number;
  amplitude: number;
  mouseReact: boolean;
  scale: number;
  detail: number;
  rotation: number;
  warp: number;
  hueShift: number;
  saturation: number;
  brightness: number;
  contrast: number;
  stir: number;
  sheen: number;
  clickSwirl: boolean;
  grain: number;
  fade: number;
  opacity: number;
  resolution: number;
  paused: boolean;
};

type Swirl = { x: number; y: number; age: number };

const VERTEX = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uColor;
uniform vec2 uMouse;
uniform float uAmplitude;
uniform float uScale;
uniform float uRotation;
uniform int uDetail;
uniform float uWarp;
uniform float uHue;
uniform float uSaturation;
uniform float uBrightness;
uniform float uContrast;
uniform float uGrain;
uniform float uSeed;
uniform float uFade;
uniform float uOpacity;
uniform sampler2D uField;
uniform float uStir;
uniform vec3 uPointer;
uniform float uSheen;
uniform vec4 uSwirls[6];
in vec2 vUv;
out vec4 outColor;

vec3 hueRotate(vec3 c, float angle) {
  const vec3 k = vec3(0.57735027);
  float ca = cos(angle);
  return c * ca + cross(k, c) * sin(angle) + k * dot(k, c) * (1.0 - ca);
}

float smootherstep(float edge, float x) {
  float t = clamp(x / edge, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

float hash(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

void main() {
  float mr = min(uResolution.x, uResolution.y);
  vec2 aspect = uResolution / mr;
  vec2 st = vUv - texture(uField, vUv).rg * uStir;

  for (int k = 0; k < 6; k++) {
    vec4 swirl = uSwirls[k];
    if (swirl.w == 0.0) continue;
    vec2 delta = (st - swirl.xy) * aspect;
    float angle = swirl.w * exp(-dot(delta, delta) / (swirl.z * swirl.z));
    float ca = cos(angle);
    float sa = sin(angle);
    st = swirl.xy + vec2(ca * delta.x - sa * delta.y, sa * delta.x + ca * delta.y) / aspect;
  }

  vec2 uv = (st * 2.0 - 1.0) * aspect;
  float c = cos(uRotation);
  float s = sin(uRotation);
  uv = mat2(c, -s, s, c) * uv / uScale;
  uv += (uMouse - vec2(0.5)) * uAmplitude;

  float d = -uTime * 0.5;
  float a = 0.0;
  for (int i = 0; i < 24; i++) {
    if (i >= uDetail) break;
    float fi = float(i);
    a += cos(fi - d - a * uv.x * uWarp);
    d += sin(uv.y * fi + a);
  }
  d += uTime * 0.5;
  vec3 col = vec3(cos(uv * vec2(d, a)) * 0.6 + 0.4, cos(a + d) * 0.5 + 0.5);
  col = cos(col * cos(vec3(d, a, 2.5)) * 0.5 + 0.5) * uColor;

  vec2 toPointer = (vUv - uPointer.xy) * aspect;
  col += col * uPointer.z * uSheen * 0.8 * exp(-dot(toPointer, toPointer) / 0.09);

  col = hueRotate(col, uHue);
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(luma), col, uSaturation);
  col = (col - 0.5) * uContrast + 0.5;
  col *= uBrightness;
  col += (hash(gl_FragCoord.xy + uSeed) - 0.5) * uGrain * 0.12;
  col = clamp(col, 0.0, 1.0);

  float alpha = uOpacity;
  if (uFade > 0.0) {
    vec2 px = vUv * uResolution;
    float edge = uFade * mr * 0.5;
    alpha *= smootherstep(edge, px.x) * smootherstep(edge, uResolution.x - px.x);
    alpha *= smootherstep(edge, px.y) * smootherstep(edge, uResolution.y - px.y);
  }
  outColor = vec4(col * alpha, alpha);
}`;

const FIELD_COLUMNS = 48;
const MAX_SWIRLS = 6;
const SWIRL_LIFE = 3.2;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

async function createIridescence(cx: GlContext, get: () => Settings): Promise<GlLayer | null> {
  const { gl, canvas, view, reduced } = cx;
  const built = await buildProgram(gl, VERTEX, FRAGMENT, { aPosition: 0 });
  if (!built) return null;
  const { program, uniforms } = built;
  gl.useProgram(program);
  const triangle = makeTriangle(gl);

  const fieldTexture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(uniforms.uField, 0);

  const pointer = { x: 0.5, y: 0.5, inside: false, tracked: false };
  const state = {
    phase: 0,
    mx: 0.5,
    my: 0.5,
    presence: 0,
    color: [1, 1, 1] as number[],
    cols: 0,
    rows: 0,
    field: new Float32Array(0),
    scratch: new Float32Array(0),
    fieldActive: false,
    // The texture is sent to the graphics card only when the field changed.
    fieldDirty: false,
    swirls: [] as Swirl[],
    seed: 0,
  };
  const swirlData = new Float32Array(MAX_SWIRLS * 4);

  const resolveColor = (s: Settings) => {
    state.color = Array.isArray(s.color)
      ? [0, 1, 2].map((i) => clamp(Number((s.color as number[])[i] ?? 1), 0, 1))
      : cx.colors.read(String(s.color), [1, 1, 1]);
  };

  const layoutField = () => {
    const cols = FIELD_COLUMNS;
    const rows = clamp(Math.round((cols * view.height) / view.width), 6, 96);
    if (cols === state.cols && rows === state.rows) return;
    state.cols = cols;
    state.rows = rows;
    state.field = new Float32Array(cols * rows * 2);
    state.scratch = new Float32Array(cols * rows * 2);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, cols, rows, 0, gl.RG, gl.FLOAT, state.field);
    state.fieldDirty = false;
  };

  const brush = (x: number, y: number, dx: number, dy: number) => {
    const { cols, rows, field } = state;
    const radius = 0.22;
    const aspect = view.width / view.height;
    const fromCol = Math.max(0, Math.floor((x - radius / aspect) * cols));
    const toCol = Math.min(cols - 1, Math.ceil((x + radius / aspect) * cols));
    const fromRow = Math.max(0, Math.floor((y - radius) * rows));
    const toRow = Math.min(rows - 1, Math.ceil((y + radius) * rows));
    for (let row = fromRow; row <= toRow; row++) {
      for (let col = fromCol; col <= toCol; col++) {
        const ox = ((col + 0.5) / cols - x) * aspect;
        const oy = (row + 0.5) / rows - y;
        const t = 1 - (ox * ox + oy * oy) / (radius * radius);
        if (t <= 0) continue;
        const i = (row * cols + col) * 2;
        const px = field[i] + dx * t * t * 3.2;
        const py = field[i + 1] + dy * t * t * 3.2;
        const length = Math.hypot(px, py);
        const limit = 0.4;
        const k = length > 0 ? (limit * Math.tanh(length / limit)) / length : 0;
        field[i] = px * k;
        field[i + 1] = py * k;
      }
    }
    state.fieldActive = true;
    state.fieldDirty = true;
  };

  const relaxField = (dt: number) => {
    const { cols, rows, field, scratch } = state;
    const decay = Math.exp(-dt * 1.4);
    let peak = 0;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const i = (row * cols + col) * 2;
        const l = (row * cols + Math.max(0, col - 1)) * 2;
        const r = (row * cols + Math.min(cols - 1, col + 1)) * 2;
        const u = (Math.max(0, row - 1) * cols + col) * 2;
        const b = (Math.min(rows - 1, row + 1) * cols + col) * 2;
        for (let c = 0; c < 2; c++) {
          const value = (field[i + c] * 12 + field[l + c] + field[r + c] + field[u + c] + field[b + c]) / 16;
          scratch[i + c] = value * decay;
          peak = Math.max(peak, Math.abs(scratch[i + c]));
        }
      }
    }
    field.set(scratch);
    state.fieldDirty = true;
    if (peak < 0.0004) {
      field.fill(0);
      state.fieldActive = false;
    }
  };

  const render = () => {
    const s = get();
    resolveColor(s);
    layoutField();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);
    gl.bindVertexArray(triangle.vao);
    if (state.fieldDirty) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, state.cols, state.rows, gl.RG, gl.FLOAT, state.field);
      state.fieldDirty = false;
    }
    swirlData.fill(0);
    state.swirls.forEach((swirl, k) => {
      const radius = 0.21 * (1 + 0.4 * swirl.age);
      const ease = Math.exp(-swirl.age * 1.35) - Math.exp(-swirl.age * 10);
      const fade = Math.min(1, (SWIRL_LIFE - swirl.age) / 0.8);
      swirlData.set([swirl.x, swirl.y, radius, 3 * ease * fade * (0.21 / radius) ** 2], k * 4);
    });
    gl.uniform2f(uniforms.uResolution, view.width, view.height);
    gl.uniform1f(uniforms.uTime, state.phase);
    gl.uniform3f(uniforms.uColor, state.color[0], state.color[1], state.color[2]);
    gl.uniform2f(uniforms.uMouse, state.mx, state.my);
    gl.uniform1f(uniforms.uAmplitude, s.amplitude);
    gl.uniform1f(uniforms.uScale, s.scale);
    gl.uniform1f(uniforms.uRotation, (s.rotation * Math.PI) / 180);
    gl.uniform1i(uniforms.uDetail, s.detail);
    gl.uniform1f(uniforms.uWarp, s.warp);
    gl.uniform1f(uniforms.uHue, (s.hueShift * Math.PI) / 180);
    gl.uniform1f(uniforms.uSaturation, s.saturation);
    gl.uniform1f(uniforms.uBrightness, s.brightness);
    gl.uniform1f(uniforms.uContrast, s.contrast);
    gl.uniform1f(uniforms.uGrain, s.grain);
    gl.uniform1f(uniforms.uSeed, state.seed);
    gl.uniform1f(uniforms.uFade, s.fade);
    gl.uniform1f(uniforms.uOpacity, s.opacity);
    gl.uniform1f(uniforms.uStir, s.mouseReact ? s.stir : 0);
    gl.uniform3f(uniforms.uPointer, pointer.x, pointer.y, s.mouseReact ? state.presence : 0);
    gl.uniform1f(uniforms.uSheen, s.sheen);
    gl.uniform4fv(uniforms.uSwirls, swirlData);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const tick = (now: number, dt: number): boolean => {
    const s = get();
    const moving = !s.paused && !reduced;
    if (moving) state.phase += dt * s.speed;
    const tx = s.mouseReact && pointer.tracked ? pointer.x : 0.5;
    const ty = s.mouseReact && pointer.tracked ? pointer.y : 0.5;
    const follow = 1 - Math.exp(-dt * 5);
    state.mx += (tx - state.mx) * follow;
    state.my += (ty - state.my) * follow;
    state.presence += ((pointer.inside ? 1 : 0) - state.presence) * (1 - Math.exp(-dt * 4));
    if (state.fieldActive) relaxField(dt);
    state.swirls = state.swirls.filter((swirl) => (swirl.age += dt) < SWIRL_LIFE);
    if (s.grain > 0 && moving) state.seed = Math.floor(now / 42) % 997;
    render();
    const settling =
      Math.abs(tx - state.mx) > 0.0005 ||
      Math.abs(ty - state.my) > 0.0005 ||
      Math.abs((pointer.inside ? 1 : 0) - state.presence) > 0.002;
    return moving || settling || state.fieldActive || state.swirls.length > 0;
  };

  const locate = (event: PointerEvent) => {
    const rect = cx.rect();
    return {
      x: (event.clientX - rect.left) / Math.max(1, rect.width),
      y: 1 - (event.clientY - rect.top) / Math.max(1, rect.height),
    };
  };

  return {
    tick,
    resize: () => {},
    draw: render,
    pointer: {
      move: (event) => {
        const s = get();
        const { x, y } = locate(event);
        const inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
        if (inside && s.mouseReact && !reduced && pointer.inside && s.stir > 0) {
          brush(x, y, x - pointer.x, y - pointer.y);
        }
        pointer.x = x;
        pointer.y = y;
        pointer.inside = inside;
        if (inside) pointer.tracked = true;
        cx.wake();
      },
      down: (event) => {
        const s = get();
        if (!s.clickSwirl || reduced) return;
        const { x, y } = locate(event);
        if (x < 0 || x > 1 || y < 0 || y > 1) return;
        if (state.swirls.length >= MAX_SWIRLS) {
          if (state.swirls[0].age < SWIRL_LIFE - 0.4) return;
          state.swirls.shift();
        }
        state.swirls.push({ x, y, age: 0 });
        cx.wake();
      },
      leave: () => {
        pointer.inside = false;
        cx.wake();
      },
    },
    dispose: () => {
      gl.deleteTexture(fieldTexture);
      triangle.dispose();
      gl.deleteProgram(program);
    },
  };
}

const spec: GlSpec<Settings> = {
  create: createIridescence,
  // The device ratio (at most 2) times the Resolution setting; the hero asks for half.
  ratio: (s) => Math.min(window.devicePixelRatio || 1, 2) * s.resolution,
};

const Iridescence = ({
  color = [1, 1, 1],
  speed = 1,
  amplitude = 0.1,
  mouseReact = true,
  scale = 1,
  detail = 8,
  rotation = 0,
  warp = 1,
  hueShift = 0,
  saturation = 1,
  brightness = 1.5,
  contrast = 1,
  stir = 0.5,
  sheen = 0.3,
  clickSwirl = true,
  grain = 0,
  fade = 0,
  opacity = 1,
  resolution = 1,
  paused = false,
  className = '',
  style
}: IridescenceProps) => {
  const settings: Settings = {
    color,
    speed,
    amplitude,
    mouseReact,
    scale: Math.max(0.05, scale),
    detail: clamp(Math.round(detail), 1, 24),
    rotation,
    warp,
    hueShift,
    saturation: Math.max(0, saturation),
    brightness: Math.max(0, brightness),
    contrast: Math.max(0, contrast),
    stir: Math.max(0, stir),
    sheen: Math.max(0, sheen),
    clickSwirl,
    grain: clamp(grain, 0, 1),
    fade: clamp(fade, 0, 1),
    opacity: clamp(opacity, 0, 1),
    resolution: clamp(resolution, 0.1, 2),
    paused
  };
  const { rootRef, canvasRef } = useGlLayer(settings, spec);

  return (
    <div ref={rootRef} className={`absolute inset-0 overflow-hidden${className ? ` ${className}` : ''}`} style={style}>
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" aria-hidden="true" />
    </div>
  );
};

// The footer uses this one: a white rainbow laid over the color of the footer, half see-through.
// To change the look, change the numbers on the line below (all options of Iridescence are listed at the top of this file).
export default function IridescenceBackground({ run, quality = 1 }: BgProps) {
  return <Iridescence color="#ffffff" brightness={1.4} opacity={0.85} paused={!run} resolution={quality} />;
}