
    let GG_ALL_GAME_CONFIG = {
      particleCount: 10000, // Number of particles in the simulation
      particleSize: 2, // Size of each particle in pixels
      frictionCoefficient: 0.98, // Friction applied to particles
      forceFactor: 0.1, // Strength of user-applied force
      colorChangeSpeed: 0.005, // Speed of color gradient change
      canvasWidth: window.innerWidth,
      canvasHeight: window.innerHeight,
      maxSpeed: 5, // Maximum speed of particles
      isPaused: true, // Initial pause state
    };
    const canvas = document.getElementById('particleCanvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) {
      alert('WebGL2 not supported');
      throw new Error('WebGL2 not supported');
    }
    canvas.width = GG_ALL_GAME_CONFIG.canvasWidth;
    canvas.height = GG_ALL_GAME_CONFIG.canvasHeight;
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
void main() {
vec2 position = a_position;
vec2 velocity = a_velocity;
vec2 toMouse = u_mouse - position;
float distanceToMouse = length(toMouse);
vec2 force = normalize(toMouse) * u_forceFactor / max(distanceToMouse, 1.0);
velocity += force;
velocity *= u_frictionCoefficient;
// Limit velocity to maxSpeed
float speed = length(velocity);
if (speed > u_maxSpeed) {
velocity = normalize(velocity) * u_maxSpeed;
}
position += velocity;
if (position.x < 0.0 || position.x > u_resolution.x) velocity.x *= -1.0;
if (position.y < 0.0 || position.y > u_resolution.y) velocity.y *= -1.0;
position = clamp(position, vec2(0.0), u_resolution);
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
    gl.uniform2f(resolutionLoc, canvas.width, canvas.height);
    gl.uniform1f(forceFactorLoc, GG_ALL_GAME_CONFIG.forceFactor);
    gl.uniform1f(frictionCoefficientLoc, GG_ALL_GAME_CONFIG.frictionCoefficient);
    gl.uniform1f(maxSpeedLoc, GG_ALL_GAME_CONFIG.maxSpeed);
    let mouseX = 0,
      mouseY = 0;
    canvas.addEventListener('mousemove', (event) => {
      mouseX = event.clientX;
      mouseY = canvas.height - event.clientY;
    });
    canvas.addEventListener('touchmove', (event) => {
      event.preventDefault();
      mouseX = event.touches[0].clientX;
      mouseY = canvas.height - event.touches[0].clientY;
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

    function render(time) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(mouseLoc, mouseX, mouseY);
      gl.uniform1f(timeLoc, time * 0.001);
      gl.drawArrays(gl.POINTS, 0, GG_ALL_GAME_CONFIG.particleCount);
      requestAnimationFrame(render);
    }
    let lastTime = 0;
    let frameCount = 0;
    let fpsUpdateInterval = 500; // Update FPS every 500ms
    let lastFpsUpdate = 0;
    const playPauseBtn = document.getElementById('playPauseBtn');
    const frictionInput = document.getElementById('frictionInput');
    const maxSpeedInput = document.getElementById('maxSpeedInput');
    const forceFactorInput = document.getElementById('forceFactorInput');
    const fpsCounter = document.getElementById('fpsCounter');
    playPauseBtn.addEventListener('click', () => {
      GG_ALL_GAME_CONFIG.isPaused = !GG_ALL_GAME_CONFIG.isPaused;
      playPauseBtn.textContent = GG_ALL_GAME_CONFIG.isPaused ? 'Play' : 'Pause';
      if (!GG_ALL_GAME_CONFIG.isPaused) requestAnimationFrame(render);
    });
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

    function updateFPS(time) {
      frameCount++;
      if (time - lastFpsUpdate > fpsUpdateInterval) {
        const fps = Math.round((frameCount * 1000) / (time - lastFpsUpdate));
        fpsCounter.textContent = `FPS: ${fps}`;
        frameCount = 0;
        lastFpsUpdate = time;
      }
    }

    function render(time) {
      if (GG_ALL_GAME_CONFIG.isPaused) return;
      const deltaTime = time - lastTime;
      lastTime = time;
      updateFPS(time);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(mouseLoc, mouseX, mouseY);
      gl.uniform1f(timeLoc, time * 0.001);
      gl.drawArrays(gl.POINTS, 0, GG_ALL_GAME_CONFIG.particleCount);
      requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
  