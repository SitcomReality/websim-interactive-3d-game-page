
    let GG_ALL_GAME_CONFIG = {
      particleCount: 8000, // Number of particles in the simulation
      particleSize: 8, // Size of each particle in pixels
      frictionCoefficient: 0.5, // Friction applied to particles
      forceFactor: 300, // Strength of user-applied force
      colorChangeSpeed: 0.05, // Speed of color gradient change
      canvasWidth: CONFIG.CANVAS_WIDTH,
      canvasHeight: CONFIG.CANVAS_HEIGHT,
      maxSpeed: 500, // Maximum speed of particles
      isPaused: true, // Initial pause state
      gradientMode: false, // Gradient mode toggle
      hideParticles: false, // Hide particles toggle
      gradientResolution: 8, // Resolution of the gradient texture
      gradientPrecision: 10, // Precision of the gradient calculation
      particlesDrift: false, // Allow particles to drift without returning to original location
      mouseForceActive: false, // Mouse force active state
    };
    const canvas = document.getElementById('bg-particle-canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) {
      alert('WebGL2 not supported');
      throw new Error('WebGL2 not supported');
    }
    canvas.width = GG_ALL_GAME_CONFIG.canvasWidth;
    canvas.height = GG_ALL_GAME_CONFIG.canvasHeight;
    // Create a STREAM_READ buffer for efficient reading
    const readBuffer = gl.createBuffer();
    gl.bindBuffer(gl.COPY_READ_BUFFER, readBuffer);
    gl.bufferData(gl.COPY_READ_BUFFER, GG_ALL_GAME_CONFIG.particleCount * 8, gl.STREAM_READ);
    const vertexShaderSource = `#version 300 es
in vec2 a_position;
in vec2 a_velocity;
out vec2 v_position;
out vec2 v_velocity;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_forceFactor;
uniform float u_frictionCoefficient;
uniform float u_maxSpeed;
uniform bool u_particlesDrift;
uniform bool u_mouseForceActive;
void main() {
vec2 position = a_position;
vec2 velocity = a_velocity;
vec2 toMouse = u_mouse - position;
float distanceToMouse = length(toMouse);
vec2 force = vec2(0.0);
if (u_mouseForceActive) {
force = normalize(toMouse) * u_forceFactor / max(distanceToMouse, 1.0);
}
velocity += force;
velocity *= u_frictionCoefficient;
// Limit velocity to maxSpeed
float speed = length(velocity);
if (speed > u_maxSpeed) {
velocity = normalize(velocity) * u_maxSpeed;
}
position += velocity;
if (!u_particlesDrift) {
if (position.x < 0.0 || position.x > u_resolution.x) velocity.x *= -1.0;
if (position.y < 0.0 || position.y > u_resolution.y) velocity.y *= -1.0;
position = clamp(position, vec2(0.0), u_resolution);
} else {
if (position.x < 0.0) position.x = u_resolution.x;
if (position.x > u_resolution.x) position.x = 0.0;
if (position.y < 0.0) position.y = u_resolution.y;
if (position.y > u_resolution.y) position.y = 0.0;
}
v_position = position;
v_velocity = velocity;
gl_Position = vec4(position / u_resolution * 2.0 - 1.0, 0, 1);
gl_PointSize = ${GG_ALL_GAME_CONFIG.particleSize}.0;
}
`;
    const fragmentShaderSource = `#version 300 es
precision highp float;
in vec2 v_position;
out vec4 fragColor;
uniform vec2 u_resolution;
uniform float u_time;
vec3 hsv2rgb(vec3 c) {
vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}
void main() {
vec2 st = v_position / u_resolution;
float hue = fract(st.x + st.y + u_time * ${GG_ALL_GAME_CONFIG.colorChangeSpeed});
vec3 color = hsv2rgb(vec3(hue, 1.0, 1.0));
fragColor = vec4(color, 1.0);
}
`;
    const gradientVertexShaderSource = `#version 300 es
in vec2 a_position;
out vec2 v_texCoord;
void main() {
v_texCoord = a_position;
gl_Position = vec4(a_position * 2.0 - 1.0, 0.0, 1.0);
}`;
    const gradientFragmentShaderSource = `#version 300 es
precision highp float;
in vec2 v_texCoord;
uniform sampler2D u_gradientTexture;
out vec4 fragColor;
void main() {
fragColor = texture(u_gradientTexture, v_texCoord);
}`;

    function createShader(gl, type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('Shader compile error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }
    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(program));
      throw new Error('Program link error');
    }
    const gradientVertexShader = createShader(gl, gl.VERTEX_SHADER, gradientVertexShaderSource);
    const gradientFragmentShader = createShader(gl, gl.FRAGMENT_SHADER, gradientFragmentShaderSource);
    const gradientProgram = gl.createProgram();
    gl.attachShader(gradientProgram, gradientVertexShader);
    gl.attachShader(gradientProgram, gradientFragmentShader);
    gl.linkProgram(gradientProgram);
    if (!gl.getProgramParameter(gradientProgram, gl.LINK_STATUS)) {
      console.error('Gradient program link error:', gl.getProgramInfoLog(gradientProgram));
      throw new Error('Gradient program link error');
    }
    gl.useProgram(program);
    const positionBuffer = gl.createBuffer();
    const velocityBuffer = gl.createBuffer();
    const positionLoc = gl.getAttribLocation(program, 'a_position');
    const velocityLoc = gl.getAttribLocation(program, 'a_velocity');
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, velocityBuffer);
    gl.enableVertexAttribArray(velocityLoc);
    gl.vertexAttribPointer(velocityLoc, 2, gl.FLOAT, false, 0, 0);
    const resolutionLoc = gl.getUniformLocation(program, 'u_resolution');
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse');
    const forceFactorLoc = gl.getUniformLocation(program, 'u_forceFactor');
    const frictionCoefficientLoc = gl.getUniformLocation(program, 'u_frictionCoefficient');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const maxSpeedLoc = gl.getUniformLocation(program, 'u_maxSpeed');
    const particlesDriftLoc = gl.getUniformLocation(program, 'u_particlesDrift');
    const mouseForceActiveLoc = gl.getUniformLocation(program, 'u_mouseForceActive');
    gl.uniform2f(resolutionLoc, canvas.width, canvas.height);
    gl.uniform1f(forceFactorLoc, GG_ALL_GAME_CONFIG.forceFactor);
    gl.uniform1f(frictionCoefficientLoc, GG_ALL_GAME_CONFIG.frictionCoefficient);
    gl.uniform1f(maxSpeedLoc, GG_ALL_GAME_CONFIG.maxSpeed);
    gl.uniform1i(particlesDriftLoc, GG_ALL_GAME_CONFIG.particlesDrift ? 1 : 0);
    gl.uniform1i(mouseForceActiveLoc, GG_ALL_GAME_CONFIG.mouseForceActive ? 1 : 0);
    // Gradient program setup
    const gradientPositionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, gradientPositionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      0, 0,
      1, 0,
      0, 1,
      1, 1
    ]), gl.STATIC_DRAW);
    const gradientPositionLoc = gl.getAttribLocation(gradientProgram, 'a_position');
    const gradientTextureLoc = gl.getUniformLocation(gradientProgram, 'u_gradientTexture');
    const gradientTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, gradientTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    let mouseX = 0,
      mouseY = 0;
    canvas.addEventListener('mousemove', (event) => {
      mouseX = event.clientX;
      mouseY = canvas.height - event.clientY;
    });
    canvas.addEventListener('mousedown', () => {
      GG_ALL_GAME_CONFIG.mouseForceActive = true;
      gl.uniform1i(mouseForceActiveLoc, 1);
    });
    canvas.addEventListener('mouseup', () => {
      GG_ALL_GAME_CONFIG.mouseForceActive = false;
      gl.uniform1i(mouseForceActiveLoc, 0);
    });
    canvas.addEventListener('touchstart', (event) => {
      event.preventDefault();
      GG_ALL_GAME_CONFIG.mouseForceActive = true;
      gl.uniform1i(mouseForceActiveLoc, 1);
      mouseX = event.touches[0].clientX;
      mouseY = canvas.height - event.touches[0].clientY;
    });
    canvas.addEventListener('touchmove', (event) => {
      event.preventDefault();
      mouseX = event.touches[0].clientX;
      mouseY = canvas.height - event.touches[0].clientY;
    });
    canvas.addEventListener('touchend', () => {
      GG_ALL_GAME_CONFIG.mouseForceActive = false;
      gl.uniform1i(mouseForceActiveLoc, 0);
    });

    function initParticles() {
      const positions = new Float32Array(GG_ALL_GAME_CONFIG.particleCount * 2);
      const velocities = new Float32Array(GG_ALL_GAME_CONFIG.particleCount * 2);
      for (let i = 0; i < GG_ALL_GAME_CONFIG.particleCount * 2; i += 2) {
        positions[i] = Math.random() * canvas.width;
        positions[i + 1] = Math.random() * canvas.height;
        velocities[i] = (Math.random() - 0.5) * 2;
        velocities[i + 1] = (Math.random() - 0.5) * 2;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, velocityBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, velocities, gl.DYNAMIC_DRAW);
    }
    initParticles();

    function renderColorGradient() {
      gl.useProgram(gradientProgram);
      gl.uniform1i(gradientTextureLoc, 0);
      gl.bindTexture(gl.TEXTURE_2D, gradientTexture);
      updateGradientTexture();
      gl.bindBuffer(gl.ARRAY_BUFFER, gradientPositionBuffer);
      gl.vertexAttribPointer(gradientPositionLoc, 2, gl.FLOAT, false, 0, 0);
      gl.enableVertexAttribArray(gradientPositionLoc);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function updateGradientTexture() {
      const resolution = GG_ALL_GAME_CONFIG.gradientResolution;
      const gradientPrecision = GG_ALL_GAME_CONFIG.gradientPrecision;
      const textureData = new Uint8Array(resolution * resolution * 4);
      for (let i = 0; i < resolution; i++) {
        for (let j = 0; j < resolution; j++) {
          const x = (i / resolution) * canvas.width;
          const y = (j / resolution) * canvas.height;
          const color = calculateColor(x, y, gradientPrecision);
          const index = (i * resolution + j) * 4;
          textureData[index] = color[0] * 255;
          textureData[index + 1] = color[1] * 255;
          textureData[index + 2] = color[2] * 255;
          textureData[index + 3] = color[3] * 255;
        }
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, resolution, resolution, 0, gl.RGBA, gl.UNSIGNED_BYTE, textureData);
    }

    function calculateColor(x, y, precision) {
      let density = 0;
      const positions = new Float32Array(GG_ALL_GAME_CONFIG.particleCount * 2);
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.copyBufferSubData(gl.ARRAY_BUFFER, gl.COPY_READ_BUFFER, 0, 0, GG_ALL_GAME_CONFIG.particleCount * 8);
      gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, positions);
      for (let i = 0; i < GG_ALL_GAME_CONFIG.particleCount * 2; i += 2) {
        const dx = positions[i] - x;
        const dy = positions[i + 1] - y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < precision) {
          density += 1 - distance / precision;
        }
      }
      density = Math.min(density / precision, 1);
      return [density, 0, 1 - density, 1];
    }
    let lastTime = 0;
    let frameCount = 0;
    let fpsUpdateInterval = 500; // Update FPS every 500ms
    let lastFpsUpdate = 0;
    // const playPauseBtn = document.getElementById('playPauseBtn');
    const frictionInput = document.getElementById('frictionInput');
    const maxSpeedInput = document.getElementById('maxSpeedInput');
    const forceFactorInput = document.getElementById('forceFactorInput');
    const fpsCounter = document.getElementById('fpsCounter');
    const gradientModeBtn = document.getElementById('gradientModeBtn');
    const hideParticlesBtn = document.getElementById('hideParticlesBtn');
    const gradientResolutionInput = document.getElementById('gradientResolutionInput');
    const gradientPrecisionInput = document.getElementById('gradientPrecisionInput');
    const particlesDriftToggle = document.createElement('button');
    particlesDriftToggle.textContent = 'Enable Particle Drift';
    particlesDriftToggle.addEventListener('click', () => {
      GG_ALL_GAME_CONFIG.particlesDrift = !GG_ALL_GAME_CONFIG.particlesDrift;
      gl.uniform1i(particlesDriftLoc, GG_ALL_GAME_CONFIG.particlesDrift ? 1 : 0);
      particlesDriftToggle.textContent = GG_ALL_GAME_CONFIG.particlesDrift ? 'Disable Particle Drift' : 'Enable Particle Drift';
    });
    document.getElementById('settingsMenu').appendChild(particlesDriftToggle);
    // playPauseBtn.addEventListener('click', () => {
      // GG_ALL_GAME_CONFIG.isPaused = !GG_ALL_GAME_CONFIG.isPaused;
      // playPauseBtn.textContent = GG_ALL_GAME_CONFIG.isPaused ? 'Play' : 'Pause';
      // if (!GG_ALL_GAME_CONFIG.isPaused) requestAnimationFrame(renderColorField);
    // });
    frictionInput.value = GG_ALL_GAME_CONFIG.frictionCoefficient;
    frictionInput.addEventListener('change', () => {
      GG_ALL_GAME_CONFIG.frictionCoefficient = parseFloat(frictionInput.value);
      gl.uniform1f(frictionCoefficientLoc, GG_ALL_GAME_CONFIG.frictionCoefficient);
    });
    maxSpeedInput.value = GG_ALL_GAME_CONFIG.maxSpeed;
    maxSpeedInput.addEventListener('change', () => {
      GG_ALL_GAME_CONFIG.maxSpeed = parseFloat(maxSpeedInput.value);
    });
    forceFactorInput.value = GG_ALL_GAME_CONFIG.forceFactor;
    forceFactorInput.addEventListener('change', () => {
      GG_ALL_GAME_CONFIG.forceFactor = parseFloat(forceFactorInput.value);
      gl.uniform1f(forceFactorLoc, GG_ALL_GAME_CONFIG.forceFactor);
    });
    gradientModeBtn.addEventListener('click', () => {
      GG_ALL_GAME_CONFIG.gradientMode = !GG_ALL_GAME_CONFIG.gradientMode;
      gradientModeBtn.textContent = GG_ALL_GAME_CONFIG.gradientMode ? 'Disable Gradient Mode' : 'Enable Gradient Mode';
    });
    hideParticlesBtn.addEventListener('click', () => {
      GG_ALL_GAME_CONFIG.hideParticles = !GG_ALL_GAME_CONFIG.hideParticles;
      hideParticlesBtn.textContent = GG_ALL_GAME_CONFIG.hideParticles ? 'Show Particles' : 'Hide Particles';
    });
    gradientResolutionInput.value = GG_ALL_GAME_CONFIG.gradientResolution;
    gradientResolutionInput.addEventListener('change', () => {
      GG_ALL_GAME_CONFIG.gradientResolution = parseInt(gradientResolutionInput.value);
    });
    gradientPrecisionInput.value = GG_ALL_GAME_CONFIG.gradientPrecision;
    gradientPrecisionInput.addEventListener('change', () => {
      GG_ALL_GAME_CONFIG.gradientPrecision = parseInt(gradientPrecisionInput.value);
    });

    function updateFPS(time) {
      // frameCount++;
      // if (time - lastFpsUpdate > fpsUpdateInterval) {
        // const fps = Math.round((frameCount * 1000) / (time - lastFpsUpdate));
        // fpsCounter.textContent = `FPS: ${fps}`;
        // frameCount = 0;
        // lastFpsUpdate = time;
      // }
    }

    function renderColorField(time) {
      if (GG_ALL_GAME_CONFIG.isPaused) return;
      const deltaTime = time - lastTime;
      lastTime = time;
      updateFPS(time);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (GG_ALL_GAME_CONFIG.gradientMode) {
        renderColorGradient();
      }
      if (!GG_ALL_GAME_CONFIG.hideParticles) {
        gl.useProgram(program);
        gl.uniform2f(mouseLoc, mouseX, mouseY);
        gl.uniform1f(timeLoc, time * 0.001);
        gl.drawArrays(gl.POINTS, 0, GG_ALL_GAME_CONFIG.particleCount);
      }
      requestAnimationFrame(renderColorField);
    }
requestAnimationFrame(renderColorField);

const partcan = document.getElementById("bg-particle-canvas");

function applyColorFieldForceAt(x, y) {
  mouseX = x;
  mouseY = y;
  GG_ALL_GAME_CONFIG.mouseForceActive = true;
  gl.uniform1i(mouseForceActiveLoc, 1);
  setTimeout(stopApplyingColorFieldForce, 100);
}

function stopApplyingColorFieldForce() {
  GG_ALL_GAME_CONFIG.mouseForceActive = false;
  gl.uniform1i(mouseForceActiveLoc, 0);

}
function applyColorFieldForceRandomly() {
	applyColorFieldForceAt(Math.floor(Math.random() * CONFIG.CANVAS_WIDTH), Math.floor(Math.random() * CONFIG.CANVAS_HEIGHT));
}
function applyColorFieldForceWithHighBrightnessAt(x, y) {
	
	partcan.classList.add("illuminate-high");
	applyColorFieldForceAt(x, y);
}
function applyColorFieldForceWithLowBrightnessAt(x, y) {
	
	partcan.classList.add("illuminate-low");
	applyColorFieldForceAt(x, y);
}