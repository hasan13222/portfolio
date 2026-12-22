import { createOrbRenderer, FRAGMENT_SHADER } from "@/lib/orbShader";

// A WebGL context that records calls; every method not listed returns undefined.
function fakeGl(overrides = {}) {
  const gl = {
    isContextLost: () => false,
    getProgramParameter: () => true,
    getUniformLocation: (_, name) => name,
    getAttribLocation: () => 0,
    createProgram: () => "program",
    createBuffer: () => "buffer",
    ...overrides,
  };
  for (const name of [
    "createShader", "shaderSource", "compileShader", "attachShader", "linkProgram", "deleteShader", "deleteProgram", "bindBuffer",
    "bufferData", "enableVertexAttribArray", "vertexAttribPointer", "useProgram", "viewport", "uniform1f", "uniform2f", "drawArrays", "deleteBuffer",
  ]) gl[name] = jest.fn();
  return gl;
}
const canvasWith = (gl) => ({ width: 300, height: 150, getContext: jest.fn(() => gl) });

describe("createOrbRenderer", () => {
  it("returns null without WebGL, or when the context is already lost", () => {
    expect(createOrbRenderer(canvasWith(null))).toBeNull();
    expect(createOrbRenderer(canvasWith(fakeGl({ isContextLost: () => true })))).toBeNull();
  });

  it("returns null and cleans up when the shader does not build", () => {
    const gl = fakeGl({ getProgramParameter: () => false });
    expect(createOrbRenderer(canvasWith(gl))).toBeNull();
    expect(gl.deleteProgram).toHaveBeenCalledWith("program");
  });

  it("sizes the canvas and draws one triangle with the given state", () => {
    const gl = fakeGl();
    const canvas = canvasWith(gl);
    const renderer = createOrbRenderer(canvas);
    renderer.draw({ size: 112, time: 3, energy: 0.5, x: 0.2, y: -0.1 });
    expect([canvas.width, canvas.height]).toEqual([112, 112]);
    expect(gl.uniform1f.mock.calls).toEqual([["uSize", 112], ["uTime", 3], ["uEnergy", 0.5]]);
    expect(gl.uniform2f).toHaveBeenCalledWith("uTilt", 0.2, -0.1);
    expect(gl.drawArrays).toHaveBeenCalledTimes(1);

    renderer.draw({ size: 112, time: 4 });
    expect(gl.uniform1f).toHaveBeenLastCalledWith("uEnergy", 0);
    expect(gl.uniform2f).toHaveBeenLastCalledWith("uTilt", 0, 0);

    renderer.dispose();
    expect(gl.deleteBuffer).toHaveBeenCalledWith("buffer");
    expect(gl.deleteProgram).toHaveBeenCalledWith("program");
  });

  it("keeps the silhouette a fixed circle: the clip never depends on time, energy or tilt", () => {
    const disc = FRAGMENT_SHADER.match(/float disc = .*/)[0];
    const uv = FRAGMENT_SHADER.match(/vec2 uv = .*/)[0];
    expect(disc + uv).not.toMatch(/uTime|uEnergy|uTilt|\bt\b/);
    expect(FRAGMENT_SHADER).toMatch(/float alpha = .*\* disc;/);
  });
});
