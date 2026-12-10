const canvas = document.querySelector('.mri-heartbeat canvas');
const preview = document.querySelector('.mri-heartbeat');
const still = document.querySelector('.mri-reel');
const phaseLabel = preview.querySelector('.mri-phase-label strong');
const phaseDescription = preview.querySelector('.mri-phase-label span');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const vertexSource = `
  attribute vec2 position;
  varying vec2 point;
  void main() {
    point = position * .5 + .5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const fragmentSource = `
  precision mediump float;
  varying vec2 point;
  uniform sampler2D edRaw, edMask, esRaw, esMask;
  uniform float contraction;

  // Ellipse estimates from the LV overlays in the two source frames.
  const vec2 edCenter = vec2(.555, .548);
  const vec2 esCenter = vec2(.551, .517);
  const vec2 edRadius = vec2(.178, .190);
  const vec2 esRadius = vec2(.112, .127);

  void main() {
    float horizontal = point.x * 790.0;
    if (horizontal >= 390.0 && horizontal < 400.0) {
      gl_FragColor = vec4(.078, .145, .169, 1.0);
      return;
    }

    bool overlay = horizontal >= 400.0;
    vec2 uv = vec2((horizontal - (overlay ? 400.0 : 0.0)) / 390.0, 1.0 - point.y);
    vec2 center = mix(edCenter, esCenter, contraction);
    vec2 radius = mix(edRadius, esRadius, contraction);
    vec2 offset = (uv - center) / radius;
    float weight = 1.0 - smoothstep(.8, 2.35, length(offset));
    vec2 fromEd = mix(uv, edCenter + offset * edRadius, weight);
    vec2 fromEs = mix(uv, esCenter + offset * esRadius, weight);
    vec4 edColor = overlay ? texture2D(edMask, fromEd) : texture2D(edRaw, fromEd);
    vec4 esColor = overlay ? texture2D(esMask, fromEs) : texture2D(esRaw, fromEs);
    gl_FragColor = mix(edColor, esColor, contraction);
  }
`;

function createRenderer(gl, images) {
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader));
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program));
  }
  gl.useProgram(program);

  const coordinates = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, coordinates);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  ['edRaw', 'edMask', 'esRaw', 'esMask'].forEach((name, index) => {
    gl.activeTexture(gl.TEXTURE0 + index);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, images[index]);
    gl.uniform1i(gl.getUniformLocation(program, name), index);
  });

  const progress = gl.getUniformLocation(program, 'contraction');
  gl.viewport(0, 0, canvas.width, canvas.height);
  return contraction => {
    gl.uniform1f(progress, contraction);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

function smooth(value) {
  return value * value * (3 - 2 * value);
}

function heartbeatAt(cycle) {
  if (cycle < .15) return [0, '舒张末期 ED', '心室充盈 · 腔面积较大'];
  if (cycle < .39) return [smooth((cycle - .15) / .24), '收缩期', '心室腔逐渐缩小'];
  if (cycle < .52) return [1, '收缩末期 ES', '心室收缩 · 腔面积较小'];
  if (cycle < .92) return [1 - smooth((cycle - .52) / .40), '舒张期', '心室腔逐渐恢复'];
  return [0, '舒张末期 ED', '心室充盈 · 腔面积较大'];
}

async function startHeartbeat() {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
  if (!gl) return;
  const images = [...still.querySelectorAll('img')];
  await Promise.all(images.map(image => image.decode()));
  const draw = createRenderer(gl, images);
  let visible = true;
  let frame = 0;
  let startedAt;

  function render(now) {
    startedAt ??= now;
    const [amount, name, description] = heartbeatAt((now - startedAt) % 2300 / 2300);
    draw(amount);
    if (phaseLabel.textContent !== name) {
      phaseLabel.textContent = name;
      phaseDescription.textContent = description;
    }
    frame = requestAnimationFrame(render);
  }

  function updatePlayback() {
    cancelAnimationFrame(frame);
    startedAt = undefined;
    if (reducedMotion.matches || gl.isContextLost()) {
      preview.hidden = true;
      still.hidden = false;
      return;
    }
    if (visible && !document.hidden) {
      draw(0);
      preview.hidden = false;
      still.hidden = true;
      frame = requestAnimationFrame(render);
    }
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updatePlayback();
    });
    observer.observe(preview.parentElement);
  }
  canvas.addEventListener('webglcontextlost', updatePlayback);
  document.addEventListener('visibilitychange', updatePlayback);
  reducedMotion.addEventListener('change', updatePlayback);
  updatePlayback();
}

startHeartbeat().catch(() => {
  // The original MRI pair stays visible when the graphics renderer is unavailable.
});
