// Shared WebGL2 helpers: a shader program that compiles WITHOUT freezing the page, its uniforms, and the
// full screen triangle.

export type Program = { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation | null> };

function uniformsOf(gl: WebGL2RenderingContext, program: WebGLProgram): Program["uniforms"] {
  const out: Program["uniforms"] = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (info) out[info.name.replace("[0]", "")] = gl.getUniformLocation(program, info.name);
  }
  return out;
}

// Compiles and links. With KHR_parallel_shader_compile the browser works on another thread and this waits for it
// without blocking (big shaders no longer freeze the page while it loads). Resolves null when it fails.
// attribs: fixed places of attributes (for shaders that do not write layout(location) themselves).
export function buildProgram(
  gl: WebGL2RenderingContext,
  vertexSource: string,
  fragmentSource: string,
  attribs: Record<string, number> = {},
): Promise<Program | null> {
  const ext = gl.getExtension("KHR_parallel_shader_compile") as unknown as { COMPLETION_STATUS_KHR: number } | null;
  const vertex = gl.createShader(gl.VERTEX_SHADER);
  const fragment = gl.createShader(gl.FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return Promise.resolve(null);
  gl.shaderSource(vertex, vertexSource);
  gl.compileShader(vertex);
  gl.shaderSource(fragment, fragmentSource);
  gl.compileShader(fragment);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  for (const [name, index] of Object.entries(attribs)) gl.bindAttribLocation(program, index, name);
  gl.linkProgram(program);

  const finish = (): Program | null => {
    const ok = gl.getProgramParameter(program, gl.LINK_STATUS);
    if (!ok && process.env.NODE_ENV !== "production") {
      console.error("WebGL program failed:", gl.getShaderInfoLog(vertex), gl.getShaderInfoLog(fragment), gl.getProgramInfoLog(program));
    }
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!ok) {
      gl.deleteProgram(program);
      return null;
    }
    return { program, uniforms: uniformsOf(gl, program) };
  };

  if (!ext) return Promise.resolve(finish());
  return new Promise((resolve) => {
    const poll = () => {
      if (gl.isContextLost()) {
        resolve(null);
        return;
      }
      if (gl.getProgramParameter(program, ext.COMPLETION_STATUS_KHR)) resolve(finish());
      else requestAnimationFrame(poll);
    };
    poll();
  });
}

// One triangle that covers the whole screen, on attribute 0 (vec2). Bind its vao, then drawArrays(TRIANGLES, 0, 3).
export function makeTriangle(gl: WebGL2RenderingContext): { vao: WebGLVertexArrayObject | null; dispose: () => void } {
  const vao = gl.createVertexArray();
  const buffer = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return {
    vao,
    dispose: () => {
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
    },
  };
}