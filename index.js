const defaultConfig = {
  main_title: "Yanoor & Sharek",
  subtitle: "Our Eternal Story",
  date1_label: "First Met",
  date1_value: "August 25, 2025",
  date2_label: "Proposed",
  date2_value: "September 5, 2025",
  date3_label: "First Project",
  date3_value: "September 18, 2025",
  date4_label: "First Real-Life Meet",
  date4_value: "November 2, 2025",
  quote1: "In a world full of temporary things, you are a perpetual feeling.",
  quote2: "Your love is the armor around my heart.",
  quote3: "Even if I had all the kingdoms of the earth, I would still choose your smile.",
  quote4: "Where you walk, my soul follows.",
  quote5: "You are the poem I've been trying to write."
};

let config = {};
let scene, camera, renderer;
let billboards = [];
let particles, sparkles;
let clock = new THREE.Clock();
let cameraRotation = { yaw: 0, pitch: 0 };
let cameraVelocity = { x: 0, y: 0, z: 0 };
let isDragging = false;

function init() {
  const container = document.getElementById('scene-container');

  // Renderer
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x0a0e1a);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  // Scene
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x1a0f2e, 0.012);
  scene.background = new THREE.Color(0x0a0e1a);

  // Camera
  camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 5, 30);

  // Create ground
  createGround();

  // Lighting - Warm and romantic
  const ambientLight = new THREE.AmbientLight(0xe8d4d8, 0.4);
  scene.add(ambientLight);

  const pointLight1 = new THREE.PointLight(0xf5a5a5, 0.8, 120);
  pointLight1.position.set(25, 25, 25);
  pointLight1.castShadow = true;
  pointLight1.shadow.mapSize.width = 2048;
  pointLight1.shadow.mapSize.height = 2048;
  scene.add(pointLight1);

  const pointLight2 = new THREE.PointLight(0xb39ec4, 0.6, 120);
  pointLight2.position.set(-25, 15, -20);
  pointLight2.castShadow = true;
  scene.add(pointLight2);

  const spotLight = new THREE.SpotLight(0xf0e8e6, 0.6, 180, Math.PI / 3, 0.6, 2);
  spotLight.position.set(0, 60, 40);
  spotLight.castShadow = true;
  scene.add(spotLight);

  // Create billboards
  createBillboards();

  // Create atmosphere
  createParticles();
  createSparkles();
  createFloatingHearts();

  // Setup controls
  setupControls();

  // Hide loading screen
  setTimeout(() => {
    document.getElementById('loading-screen').classList.add('hidden');
  }, 2000);

  // Start animation
  animate();
}

function createGround() {
  // Dreamy misty ground plane
  const groundGeometry = new THREE.PlaneGeometry(300, 300, 50, 50);

  // Add gentle waves to ground
  const vertices = groundGeometry.attributes.position.array;
  for (let i = 0; i < vertices.length; i += 3) {
    const x = vertices[i];
    const z = vertices[i + 1];
    vertices[i + 2] = Math.sin(x * 0.05) * 0.5 + Math.cos(z * 0.05) * 0.5;
  }
  groundGeometry.computeVertexNormals();

  const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a2a5a,
    roughness: 0.8,
    metalness: 0.2,
    transparent: true,
    opacity: 0.6
  });

  const ground = new THREE.Mesh(groundGeometry, groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -5;
  ground.receiveShadow = true;
  scene.add(ground);

  // Add soft glow beneath ground
  const glowGeometry = new THREE.PlaneGeometry(300, 300);
  const glowMaterial = new THREE.MeshBasicMaterial({
    color: 0xff69b4,
    transparent: true,
    opacity: 0.1,
    side: THREE.DoubleSide
  });
  const glow = new THREE.Mesh(glowGeometry, glowMaterial);
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = -5.1;
  scene.add(glow);
}

function createBillboards() {
  // Timeline billboards - arranged in a path (adjusted Y for floating above ground)
  const timelineData = [
    { x: -15, y: 8, z: 0, rot: 0.2 },
    { x: -5, y: 6, z: -10, rot: -0.15 },
    { x: 8, y: 9, z: -20, rot: 0.25 },
    { x: -10, y: 7, z: -32, rot: -0.2 }
  ];

  timelineData.forEach((pos, i) => {
    const billboard = createTimelineBillboard(i + 1, pos);
    billboards.push(billboard);
  });

  // Quote billboards - scattered around (floating above ground)
  const quoteData = [
    { x: 15, y: 5, z: -45, rot: -0.3 },
    { x: -12, y: 10, z: -55, rot: 0.25 },
    { x: 10, y: 7, z: -68, rot: -0.18 },
    { x: -8, y: 12, z: -80, rot: 0.22 },
    { x: 0, y: 8, z: -95, rot: 0 }
  ];

  quoteData.forEach((pos, i) => {
    const billboard = createQuoteBillboard(i + 1, pos);
    billboards.push(billboard);
  });

  // Add floating photo memories at the end
  createPhotoMemories();

  // Add final floating message
  createFinalMessage();
}

function createTimelineBillboard(index, position) {
  const group = new THREE.Group();

  // Canvas for text
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Modern gradient - elegant blues
  const gradient = ctx.createLinearGradient(0, 0, 512, 512);
  gradient.addColorStop(0, 'rgba(200, 230, 255, 0.92)');
  gradient.addColorStop(0.5, 'rgba(160, 210, 255, 0.90)');
  gradient.addColorStop(1, 'rgba(140, 200, 255, 0.92)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 512);

  // Elegant border
  ctx.strokeStyle = 'rgba(70, 150, 255, 0.8)';
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 472);

  // Modern corner accents
  ctx.fillStyle = 'rgba(100, 180, 255, 0.5)';
  ctx.beginPath();
  ctx.arc(40, 40, 12, 0, Math.PI * 2);
  ctx.arc(472, 40, 12, 0, Math.PI * 2);
  ctx.arc(40, 472, 12, 0, Math.PI * 2);
  ctx.arc(472, 472, 12, 0, Math.PI * 2);
  ctx.fill();

  // Heart decoration
  ctx.font = 'bold 60px Arial';
  ctx.fillStyle = 'rgba(255, 105, 180, 0.85)';
  ctx.textAlign = 'center';
  ctx.fillText('💕', 256, 100);

  // "Milestone" header - modern style
  ctx.font = '600 24px Inter, sans-serif';
  ctx.fillStyle = '#0a1929';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
  ctx.shadowBlur = 6;
  ctx.textAlign = 'center';
  ctx.fillText('✧ MILESTONE ✧', 256, 170);

  // Date label - bold modern
  ctx.font = 'bold 40px Montserrat, sans-serif';
  ctx.fillStyle = '#0f0f1e';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
  ctx.shadowBlur = 10;
  ctx.textAlign = 'center';
  const label = config[`date${index}_label`] || defaultConfig[`date${index}_label`];
  ctx.fillText(label, 256, 250);

  // Date value - clean
  ctx.font = '600 30px Inter, sans-serif';
  ctx.fillStyle = '#0a1929';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
  ctx.shadowBlur = 8;
  const value = config[`date${index}_value`] || defaultConfig[`date${index}_value`];
  ctx.fillText(value, 256, 310);

  // Decorative line
  ctx.strokeStyle = 'rgba(70, 150, 255, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(100, 350);
  ctx.lineTo(412, 350);
  ctx.stroke();

  // Memory text
  ctx.font = '500 20px Inter, sans-serif';
  ctx.fillStyle = '#0a1929';
  ctx.shadowBlur = 4;
  ctx.textAlign = 'center';
  ctx.fillText('A moment to treasure', 256, 395);

  // Forever text
  ctx.font = '400 18px Inter, sans-serif';
  ctx.fillStyle = '#1a2332';
  ctx.shadowBlur = 3;
  ctx.fillText('forever in our hearts', 256, 430);

  // Bottom decoration
  ctx.font = '400 18px Inter, sans-serif';
  ctx.fillStyle = 'rgba(70, 150, 255, 0.7)';
  ctx.fillText('✧ ❤ ✧', 256, 470);

  // Create texture
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  // Create realistic 3D block
  const depth = 1.5;
  const boxGeometry = new THREE.BoxGeometry(12, 12, depth);

  // Modern blue materials with better realism
  const materials = [
    new THREE.MeshStandardMaterial({ color: 0x5ba3f5, roughness: 0.25, metalness: 0.5 }), // right
    new THREE.MeshStandardMaterial({ color: 0x5ba3f5, roughness: 0.25, metalness: 0.5 }), // left
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.25, metalness: 0.5 }), // top
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.25, metalness: 0.5 }), // bottom
    new THREE.MeshStandardMaterial({ map: texture, emissive: 0xe0f2fe, emissiveIntensity: 0.12, roughness: 0.18, metalness: 0.3 }), // front
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.3, metalness: 0.4 }) // back
  ];

  const block = new THREE.Mesh(boxGeometry, materials);
  block.castShadow = true;
  block.receiveShadow = true;

  // Modern edge highlight
  const edges = new THREE.EdgesGeometry(boxGeometry);
  const lineMaterial = new THREE.LineBasicMaterial({ 
    color: 0x93c5fd, 
    linewidth: 1.5,
    transparent: true,
    opacity: 0.5
  });
  const wireframe = new THREE.LineSegments(edges, lineMaterial);
  block.add(wireframe);

  group.add(block);
  group.position.set(position.x, position.y, position.z);
  group.rotation.y = position.rot;
  group.userData = { type: 'timeline', index, canvas, ctx, texture, originalY: position.y };

  scene.add(group);
  return group;
}

function createQuoteBillboard(index, position) {
  const group = new THREE.Group();

  // Canvas for text
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Modern gradient - elegant blues
  const gradient = ctx.createLinearGradient(0, 0, 768, 512);
  gradient.addColorStop(0, 'rgba(200, 230, 255, 0.92)');
  gradient.addColorStop(0.5, 'rgba(160, 210, 255, 0.90)');
  gradient.addColorStop(1, 'rgba(140, 200, 255, 0.92)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 768, 512);

  // Elegant border
  ctx.strokeStyle = 'rgba(70, 150, 255, 0.8)';
  ctx.lineWidth = 10;
  ctx.strokeRect(15, 15, 738, 482);

  ctx.strokeStyle = 'rgba(70, 150, 255, 0.4)';
  ctx.lineWidth = 4;
  ctx.strokeRect(25, 25, 718, 462);

  // Modern decorative elements
  ctx.fillStyle = 'rgba(100, 180, 255, 0.45)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(50 + i * 220, 50, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // "Love Quote" header - modern
  ctx.font = '600 22px Inter, sans-serif';
  ctx.fillStyle = '#0a1929';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
  ctx.shadowBlur = 6;
  ctx.textAlign = 'center';
  ctx.fillText('✧ LOVE QUOTE ✧', 384, 80);

  // Opening quote mark
  ctx.font = 'italic 120px Montserrat, sans-serif';
  ctx.fillStyle = 'rgba(70, 150, 255, 0.35)';
  ctx.textAlign = 'left';
  ctx.fillText('"', 40, 160);

  // Quote text - clean modern
  ctx.font = '600 34px Inter, sans-serif';
  ctx.fillStyle = '#0f0f1e';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
  ctx.shadowBlur = 8;

  const quote = config[`quote${index}`] || defaultConfig[`quote${index}`];
  wrapText(ctx, quote, 384, 260, 680, 45);

  // Closing quote mark
  ctx.font = 'italic 120px Montserrat, sans-serif';
  ctx.fillStyle = 'rgba(70, 150, 255, 0.35)';
  ctx.textAlign = 'right';
  ctx.fillText('"', 728, 420);

  // Bottom decorative flourish
  ctx.font = '600 19px Inter, sans-serif';
  ctx.fillStyle = '#0a1929';
  ctx.textAlign = 'center';
  ctx.shadowBlur = 5;
  ctx.fillText('Written with eternal love', 384, 460);

  // Bottom decoration
  ctx.font = '500 16px Inter, sans-serif';
  ctx.fillStyle = '#1a2332';
  ctx.fillText('— From our hearts to yours —', 384, 485);

  // Create texture
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  // Create realistic 3D block
  const depth = 1.2;
  const boxGeometry = new THREE.BoxGeometry(16, 11, depth);

  // Modern blue materials
  const materials = [
    new THREE.MeshStandardMaterial({ color: 0x5ba3f5, roughness: 0.28, metalness: 0.45 }), // right
    new THREE.MeshStandardMaterial({ color: 0x5ba3f5, roughness: 0.28, metalness: 0.45 }), // left
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.28, metalness: 0.45 }), // top
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.28, metalness: 0.45 }), // bottom
    new THREE.MeshStandardMaterial({ map: texture, emissive: 0xe0f2fe, emissiveIntensity: 0.1, roughness: 0.2, metalness: 0.25 }), // front
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.35 }) // back
  ];

  const block = new THREE.Mesh(boxGeometry, materials);
  block.castShadow = true;
  block.receiveShadow = true;

  // Modern edge highlight
  const edges = new THREE.EdgesGeometry(boxGeometry);
  const lineMaterial = new THREE.LineBasicMaterial({ 
    color: 0x93c5fd, 
    linewidth: 1.5,
    transparent: true,
    opacity: 0.45
  });
  const wireframe = new THREE.LineSegments(edges, lineMaterial);
  block.add(wireframe);

  group.add(block);
  group.position.set(position.x, position.y, position.z);
  group.rotation.y = position.rot;
  group.userData = { type: 'quote', index, canvas, ctx, texture, originalY: position.y };

  scene.add(group);
  return group;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lines = [];

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      lines.push(line);
      line = words[i] + ' ';
    } else {
      line = testLine;
    }
  }
  lines.push(line);

  const startY = y - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, i) => {
    ctx.fillText(line.trim(), x, startY + i * lineHeight);
  });
}

function createParticles() {
  // Enhanced rose petals with more particles
  const petalCount = 400;
  const petalGeometry = new THREE.BufferGeometry();
  const petalPositions = new Float32Array(petalCount * 3);
  const petalVelocities = [];
  const petalRotations = new Float32Array(petalCount);

  for (let i = 0; i < petalCount; i++) {
    petalPositions[i * 3] = (Math.random() - 0.5) * 250;
    petalPositions[i * 3 + 1] = (Math.random() - 0.5) * 150;
    petalPositions[i * 3 + 2] = (Math.random() - 0.5) * 250;

    petalVelocities.push({
      x: (Math.random() - 0.5) * 0.04,
      y: -Math.random() * 0.04 - 0.015,
      z: (Math.random() - 0.5) * 0.04,
      rotation: (Math.random() - 0.5) * 0.1,
      waveSpeed: Math.random() * 0.02 + 0.01,
      waveAmount: Math.random() * 0.05,
      originalX: petalPositions[i * 3]
    });
    
    petalRotations[i] = Math.random() * Math.PI * 2;
  }

  petalGeometry.setAttribute('position', new THREE.BufferAttribute(petalPositions, 3));

  const petalMaterial = new THREE.PointsMaterial({
    color: 0xffb3d9,
    size: 0.6,
    transparent: true,
    opacity: 0.75,
    blending: THREE.AdditiveBlending,
    map: createPetalTexture(),
    sizeAttenuation: true
  });

  particles = new THREE.Points(petalGeometry, petalMaterial);
  particles.userData = {
    velocities: petalVelocities,
    rotations: petalRotations,
    time: 0
  };
  scene.add(particles);
}

function createPetalTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, 'rgba(255, 179, 217, 1)');
  gradient.addColorStop(0.5, 'rgba(255, 179, 217, 0.5)');
  gradient.addColorStop(1, 'rgba(255, 179, 217, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 32, 32);

  return new THREE.CanvasTexture(canvas);
}

function createSparkles() {
  const sparkleCount = 600;
  const sparkleGeometry = new THREE.BufferGeometry();
  const sparklePositions = new Float32Array(sparkleCount * 3);
  const sparkleOpacities = new Float32Array(sparkleCount);

  for (let i = 0; i < sparkleCount; i++) {
    sparklePositions[i * 3] = (Math.random() - 0.5) * 300;
    sparklePositions[i * 3 + 1] = (Math.random() - 0.5) * 150;
    sparklePositions[i * 3 + 2] = (Math.random() - 0.5) * 300;
    
    sparkleOpacities[i] = Math.random();
  }

  sparkleGeometry.setAttribute('position', new THREE.BufferAttribute(sparklePositions, 3));
  sparkleGeometry.setAttribute('opacity', new THREE.BufferAttribute(sparkleOpacities, 1));

  const sparkleMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.25,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });

  sparkles = new THREE.Points(sparkleGeometry, sparkleMaterial);
  sparkles.userData = {
    opacities: sparkleOpacities,
    time: 0,
    twinkleSpeed: 0.1
  };
  scene.add(sparkles);
}

function createFloatingHearts() {
  const heartPositions = [
    { x: -25, y: 12, z: -30 },
    { x: 25, y: 8, z: -50 },
    { x: -18, y: 10, z: -70 },
    { x: 20, y: 14, z: -90 }
  ];

  heartPositions.forEach(pos => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.font = 'bold 80px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('💖', 64, 64);

    const texture = new THREE.CanvasTexture(canvas);
    const geometry = new THREE.PlaneGeometry(3, 3);
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide
    });

    const heart = new THREE.Mesh(geometry, material);
    heart.position.set(pos.x, pos.y, pos.z);
    heart.userData = { originalY: pos.y };
    scene.add(heart);
    billboards.push(heart);
  });
}

function createFinalMessage() {
  const group = new THREE.Group();

  // Create canvas for the heartfelt message
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');

  // Transparent background
  ctx.clearRect(0, 0, 1024, 768);

  // Main message with modern font
  ctx.font = '600 42px Inter, sans-serif';
  ctx.fillStyle = '#ffd9e8';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(255, 105, 180, 0.6)';
  ctx.shadowBlur = 15;

  const lines = [
    "I'm sorry for not being perfect...",
    "",
    "I'm sorry for not always being the best...",
    "",
    "But I promise you,",
    "with every beat of my heart,",
    "I will love you endlessly,",
    "cherish every moment with you,",
    "and be there for you always.",
    "",
    "You are my everything. 💕"
  ];

  let yPos = 180;
  lines.forEach((line, index) => {
    if (line === "") {
      yPos += 30;
    } else {
      ctx.fillText(line, 512, yPos);
      yPos += 58;
    }
  });

  // Create texture
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  // Create transparent plane
  const geometry = new THREE.PlaneGeometry(20, 15);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity: 0.95,
    side: THREE.DoubleSide
  });

  const messagePlane = new THREE.Mesh(geometry, material);
  group.add(messagePlane);

  group.position.set(0, 10, -135);
  group.userData = { type: 'message', originalY: 10 };

  scene.add(group);
  billboards.push(group);
}

function createPhotoMemories() {
  const photoData = [
    { 
      url: 'https://i.ibb.co.com/dswk8DcB/image-.%208.png',
      x: -20, 
      y: 10, 
      z: -110, 
      rot: 0.3,
      width: 12,
      height: 12
    },
    { 
      url: 'https://i.ibb.co.com/4g5K9zCs/Screenshot-.%20.png',
      x: 18, 
      y: 8, 
      z: -120, 
      rot: -0.25,
      width: 12,
      height: 12
    }
  ];

  photoData.forEach((data, index) => {
    const group = new THREE.Group();

    // Load image as texture
    const textureLoader = new THREE.TextureLoader();
    textureLoader.crossOrigin = 'anonymous';

    textureLoader.load(
      data.url,
      (loadedTexture) => {
        // Get actual image dimensions to maintain aspect ratio
        const img = loadedTexture.image;
        const aspectRatio = img.width / img.height;

        let finalWidth = data.width;
        let finalHeight = data.height;

        if (aspectRatio > 1) {
          // Landscape: width is larger
          finalHeight = data.width / aspectRatio;
        } else {
          // Portrait: height is larger
          finalWidth = data.height * aspectRatio;
        }

        // Create 3D photo frame block with correct proportions
        const depth = 1;
        const boxGeometry = new THREE.BoxGeometry(finalWidth, finalHeight, depth);

        // Create materials - photo on front, frame on other sides
        const materials = [
          new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.7, metalness: 0.3 }), // right - wood frame
          new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.7, metalness: 0.3 }), // left - wood frame
          new THREE.MeshStandardMaterial({ color: 0xa0522d, roughness: 0.7, metalness: 0.3 }), // top - wood frame
          new THREE.MeshStandardMaterial({ color: 0xa0522d, roughness: 0.7, metalness: 0.3 }), // bottom - wood frame
          new THREE.MeshStandardMaterial({ 
            map: loadedTexture, 
            emissive: 0xffffff, 
            emissiveIntensity: 0.2,
            roughness: 0.2,
            metalness: 0.1
          }), // front - photo
          new THREE.MeshStandardMaterial({ color: 0x654321, roughness: 0.8, metalness: 0.1 }) // back
        ];

        const photoBlock = new THREE.Mesh(boxGeometry, materials);
        photoBlock.castShadow = true;
        photoBlock.receiveShadow = true;

        // Add frame edges with gold accent
        const edges = new THREE.EdgesGeometry(boxGeometry);
        const lineMaterial = new THREE.LineBasicMaterial({ 
          color: 0xd4af37, 
          linewidth: 3,
          transparent: true,
          opacity: 0.8
        });
        const wireframe = new THREE.LineSegments(edges, lineMaterial);
        photoBlock.add(wireframe);

        group.add(photoBlock);
      },
      undefined,
      (error) => {
        console.error('Error loading photo:', error);
        // Fallback: create a placeholder block
        const depth = 1;
        const boxGeometry = new THREE.BoxGeometry(data.width, data.height, depth);
        const fallbackMaterial = new THREE.MeshStandardMaterial({ 
          color: 0xffb6c1,
          roughness: 0.5,
          metalness: 0.3
        });
        const photoBlock = new THREE.Mesh(boxGeometry, fallbackMaterial);
        photoBlock.castShadow = true;
        group.add(photoBlock);
      }
    );

    group.position.set(data.x, data.y, data.z);
    group.rotation.y = data.rot;
    group.userData = { type: 'photo', originalY: data.y };

    scene.add(group);
    billboards.push(group);
  });
}

function setupControls() {
  // Detect if mobile device
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
        ('ontouchstart' in window) || 
        (navigator.maxTouchPoints > 0);

  if (isMobile) {
    document.getElementById('mobile-controls').classList.add('visible');
    document.getElementById('instructions').textContent = 'Drag to look around • Use buttons to move 💫';
  }

  // Mobile button controls
  const btnForward = document.getElementById('btn-forward');
  const btnBack = document.getElementById('btn-back');
  const btnLeft = document.getElementById('btn-left');
  const btnRight = document.getElementById('btn-right');

  const setVelocity = (x, y, z) => {
    cameraVelocity.x = x;
    cameraVelocity.y = y;
    cameraVelocity.z = z;
  };

  btnForward.addEventListener('touchstart', (e) => { e.preventDefault(); setVelocity(0, 0, -0.5); });
  btnForward.addEventListener('touchend', (e) => { e.preventDefault(); setVelocity(0, 0, 0); });
  btnBack.addEventListener('touchstart', (e) => { e.preventDefault(); setVelocity(0, 0, 0.5); });
  btnBack.addEventListener('touchend', (e) => { e.preventDefault(); setVelocity(0, 0, 0); });
  btnLeft.addEventListener('touchstart', (e) => { e.preventDefault(); setVelocity(-0.5, 0, 0); });
  btnLeft.addEventListener('touchend', (e) => { e.preventDefault(); setVelocity(0, 0, 0); });
  btnRight.addEventListener('touchstart', (e) => { e.preventDefault(); setVelocity(0.5, 0, 0); });
  btnRight.addEventListener('touchend', (e) => { e.preventDefault(); setVelocity(0, 0, 0); });

  // Also support mouse for desktop testing
  btnForward.addEventListener('mousedown', () => setVelocity(0, 0, -0.5));
  btnForward.addEventListener('mouseup', () => setVelocity(0, 0, 0));
  btnBack.addEventListener('mousedown', () => setVelocity(0, 0, 0.5));
  btnBack.addEventListener('mouseup', () => setVelocity(0, 0, 0));
  btnLeft.addEventListener('mousedown', () => setVelocity(-0.5, 0, 0));
  btnLeft.addEventListener('mouseup', () => setVelocity(0, 0, 0));
  btnRight.addEventListener('mousedown', () => setVelocity(0.5, 0, 0));
  btnRight.addEventListener('mouseup', () => setVelocity(0, 0, 0));

  let mouseDown = false;

  renderer.domElement.addEventListener('mousedown', () => {
    mouseDown = true;
    isDragging = true;
  });

  renderer.domElement.addEventListener('mouseup', () => {
    mouseDown = false;
    setTimeout(() => { isDragging = false; }, 100);
  });

  renderer.domElement.addEventListener('mousemove', (e) => {
    if (mouseDown) {
      cameraRotation.yaw -= e.movementX * 0.003;
      cameraRotation.pitch -= e.movementY * 0.003;
      cameraRotation.pitch = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, cameraRotation.pitch));
    }
  });

  // Touch controls for looking around
  let touchStartX = 0;
  let touchStartY = 0;

  renderer.domElement.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }
  });

  renderer.domElement.addEventListener('touchmove', (e) => {
    if (e.touches.length === 1) {
      const deltaX = e.touches[0].clientX - touchStartX;
      const deltaY = e.touches[0].clientY - touchStartY;

      cameraRotation.yaw -= deltaX * 0.003;
      cameraRotation.pitch -= deltaY * 0.003;
      cameraRotation.pitch = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, cameraRotation.pitch));

      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }
  });

  // Scroll to move forward/backward
  renderer.domElement.addEventListener('wheel', (e) => {
    e.preventDefault();
    cameraVelocity.z -= e.deltaY * 0.01;
  }, { passive: false });

  // Keyboard controls
  document.addEventListener('keydown', (e) => {
    switch(e.key.toLowerCase()) {
      case 'w': case 'arrowup': cameraVelocity.z = -0.3; break;
      case 's': case 'arrowdown': cameraVelocity.z = 0.3; break;
      case 'a': case 'arrowleft': cameraVelocity.x = -0.3; break;
      case 'd': case 'arrowright': cameraVelocity.x = 0.3; break;
      case ' ': cameraVelocity.y = 0.3; break;
      case 'shift': cameraVelocity.y = -0.3; break;
    }
  });

  document.addEventListener('keyup', (e) => {
    switch(e.key.toLowerCase()) {
      case 'w': case 's': case 'arrowup': case 'arrowdown': cameraVelocity.z = 0; break;
      case 'a': case 'd': case 'arrowleft': case 'arrowright': cameraVelocity.x = 0; break;
      case ' ': case 'shift': cameraVelocity.y = 0; break;
    }
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

function updateCamera() {
  // Apply velocity with damping
  const direction = new THREE.Vector3();
  direction.x = cameraVelocity.x;
  direction.y = cameraVelocity.y;
  direction.z = cameraVelocity.z;

  if (direction.length() > 0) {
    const rotationMatrix = new THREE.Matrix4();
    rotationMatrix.makeRotationY(cameraRotation.yaw);
    direction.applyMatrix4(rotationMatrix);
    camera.position.add(direction);
  }

  // Apply damping to velocity
  cameraVelocity.x *= 0.9;
  cameraVelocity.z *= 0.9;
  cameraVelocity.y *= 0.9;

  // Apply rotation
  camera.rotation.order = 'YXZ';
  camera.rotation.y = cameraRotation.yaw;
  camera.rotation.x = cameraRotation.pitch;
}

function updateParticles() {
  const positions = particles.geometry.attributes.position.array;
  const velocities = particles.userData.velocities;
  const time = particles.userData.time || 0;

  for (let i = 0; i < positions.length / 3; i++) {
    // Base velocity
    positions[i * 3] += velocities[i].x;
    positions[i * 3 + 1] += velocities[i].y;
    positions[i * 3 + 2] += velocities[i].z;

    // Add wavy motion to X axis
    positions[i * 3] += Math.sin(time * velocities[i].waveSpeed + i) * velocities[i].waveAmount;

    // Respawn particles at top
    if (positions[i * 3 + 1] < -60) {
      positions[i * 3 + 1] = 80;
      positions[i * 3] = velocities[i].originalX;
    }

    // Wrap around horizontally
    if (Math.abs(positions[i * 3]) > 150) {
      positions[i * 3] = (Math.random() - 0.5) * 250;
    }
    if (Math.abs(positions[i * 3 + 2]) > 150) {
      positions[i * 3 + 2] = (Math.random() - 0.5) * 250;
    }
  }

  particles.geometry.attributes.position.needsUpdate = true;
  particles.rotation.y += 0.0008;
  particles.userData.time = time + 0.016;
}

function updateBillboards(time) {
  billboards.forEach((billboard, i) => {
    // More dynamic floating animation
    if (billboard.userData.originalY !== undefined) {
      const floatAmount = Math.sin(time * 0.4 + i * 0.8) * 0.7 + Math.cos(time * 0.25 + i * 0.5) * 0.3;
      billboard.position.y = billboard.userData.originalY + floatAmount;
    }

    // Smooth rotating animation
    billboard.rotation.y += Math.sin(time * 0.25 + i) * 0.0008;
    billboard.rotation.z = Math.sin(time * 0.3 + i * 0.7) * 0.1;

    // Enhanced breathing effect on scale with more variation
    const breatheScale = 1 + Math.sin(time * 0.7 + i * 0.5) * 0.04 + Math.cos(time * 0.4 + i) * 0.02;
    billboard.scale.set(breatheScale, breatheScale, breatheScale);
  });

  // Sparkle twinkle animation
  if (sparkles && sparkles.userData) {
    sparkles.userData.time = (sparkles.userData.time || 0) + 0.016;
    const sparkleOpacities = sparkles.geometry.attributes.opacity.array;
    
    for (let i = 0; i < sparkleOpacities.length; i++) {
      const originalOpacity = Math.random() * 0.6 + 0.3;
      sparkleOpacities[i] = originalOpacity + Math.sin(sparkles.userData.time * 3 + i * 0.5) * 0.4;
      sparkleOpacities[i] = Math.max(0, Math.min(1, sparkleOpacities[i]));
    }
    sparkles.geometry.attributes.opacity.needsUpdate = true;
  }
}

function animate() {
  requestAnimationFrame(animate);

  const time = clock.getElapsedTime();

  updateCamera();
  updateParticles();
  updateBillboards(time);

  renderer.render(scene, camera);
}

async function onConfigChange(newConfig) {
  config = newConfig;

  // Update UI text
  document.getElementById('main-title').textContent = config.main_title || defaultConfig.main_title;
  document.getElementById('subtitle').textContent = config.subtitle || defaultConfig.subtitle;

  // Update billboards
  billboards.forEach(billboard => {
    if (billboard.userData.type === 'timeline') {
      updateTimelineBillboard(billboard);
    } else if (billboard.userData.type === 'quote') {
      updateQuoteBillboard(billboard);
    }
  });
}

function updateTimelineBillboard(billboard) {
  const { ctx, texture, index } = billboard.userData;

  // Clear canvas
  ctx.clearRect(0, 0, 512, 512);

  // Redraw background - modern blue gradient
  const gradient = ctx.createLinearGradient(0, 0, 512, 512);
  gradient.addColorStop(0, 'rgba(200, 230, 255, 0.92)');
  gradient.addColorStop(0.5, 'rgba(160, 210, 255, 0.90)');
  gradient.addColorStop(1, 'rgba(140, 200, 255, 0.92)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(70, 150, 255, 0.8)';
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 472);

  ctx.fillStyle = 'rgba(100, 180, 255, 0.5)';
  ctx.beginPath();
  ctx.arc(40, 40, 12, 0, Math.PI * 2);
  ctx.arc(472, 40, 12, 0, Math.PI * 2);
  ctx.arc(40, 472, 12, 0, Math.PI * 2);
  ctx.arc(472, 472, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = 'bold 60px Arial';
  ctx.fillStyle = 'rgba(255, 105, 180, 0.85)';
  ctx.textAlign = 'center';
  ctx.fillText('💕', 256, 100);

  ctx.font = '600 24px Inter, sans-serif';
  ctx.fillStyle = '#0a1929';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
  ctx.shadowBlur = 6;
  ctx.textAlign = 'center';
  ctx.fillText('✧ MILESTONE ✧', 256, 170);

  ctx.font = 'bold 40px Montserrat, sans-serif';
  ctx.fillStyle = '#0f0f1e';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
  ctx.shadowBlur = 10;
  const label = config[`date${index}_label`] || defaultConfig[`date${index}_label`];
  ctx.fillText(label, 256, 250);

  ctx.font = '600 30px Inter, sans-serif';
  ctx.fillStyle = '#0a1929';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
  ctx.shadowBlur = 8;
  const value = config[`date${index}_value`] || defaultConfig[`date${index}_value`];
  ctx.fillText(value, 256, 310);

  ctx.strokeStyle = 'rgba(70, 150, 255, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(100, 350);
  ctx.lineTo(412, 350);
  ctx.stroke();

  ctx.font = '500 20px Inter, sans-serif';
  ctx.fillStyle = '#0a1929';
  ctx.shadowBlur = 4;
  ctx.textAlign = 'center';
  ctx.fillText('A moment to treasure', 256, 395);

  ctx.font = '400 18px Inter, sans-serif';
  ctx.fillStyle = '#1a2332';
  ctx.shadowBlur = 3;
  ctx.fillText('forever in our hearts', 256, 430);

  ctx.font = '400 18px Inter, sans-serif';
  ctx.fillStyle = 'rgba(70, 150, 255, 0.7)';
  ctx.fillText('✧ ❤ ✧', 256, 470);

  texture.needsUpdate = true;
}

function updateQuoteBillboard(billboard) {
  const { ctx, texture, index } = billboard.userData;

  // Clear canvas
  ctx.clearRect(0, 0, 768, 512);

  // Redraw background - modern blue gradient
  const gradient = ctx.createLinearGradient(0, 0, 768, 512);
  gradient.addColorStop(0, 'rgba(200, 230, 255, 0.92)');
  gradient.addColorStop(0.5, 'rgba(160, 210, 255, 0.90)');
  gradient.addColorStop(1, 'rgba(140, 200, 255, 0.92)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 768, 512);

  ctx.strokeStyle = 'rgba(70, 150, 255, 0.8)';
  ctx.lineWidth = 10;
  ctx.strokeRect(15, 15, 738, 482);

  ctx.strokeStyle = 'rgba(70, 150, 255, 0.4)';
  ctx.lineWidth = 4;
  ctx.strokeRect(25, 25, 718, 462);

  ctx.fillStyle = 'rgba(100, 180, 255, 0.45)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(50 + i * 220, 50, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.font = '600 22px Inter, sans-serif';
  ctx.fillStyle = '#0a1929';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
  ctx.shadowBlur = 6;
  ctx.textAlign = 'center';
  ctx.fillText('✧ LOVE QUOTE ✧', 384, 80);

  ctx.font = 'italic 120px Montserrat, sans-serif';
  ctx.fillStyle = 'rgba(70, 150, 255, 0.35)';
  ctx.textAlign = 'left';
  ctx.fillText('"', 40, 160);

  ctx.font = '600 34px Inter, sans-serif';
  ctx.fillStyle = '#0f0f1e';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
  ctx.shadowBlur = 8;

  const quote = config[`quote${index}`] || defaultConfig[`quote${index}`];
  wrapText(ctx, quote, 384, 260, 680, 45);

  ctx.font = 'italic 120px Montserrat, sans-serif';
  ctx.fillStyle = 'rgba(70, 150, 255, 0.35)';
  ctx.textAlign = 'right';
  ctx.fillText('"', 728, 420);

  ctx.font = '600 19px Inter, sans-serif';
  ctx.fillStyle = '#0a1929';
  ctx.textAlign = 'center';
  ctx.shadowBlur = 5;
  ctx.fillText('Written with eternal love', 384, 460);

  ctx.font = '500 16px Inter, sans-serif';
  ctx.fillStyle = '#1a2332';
  ctx.fillText('— From our hearts to yours —', 384, 485);

  texture.needsUpdate = true;
}

// Element SDK integration
if (window.elementSdk) {
  window.elementSdk.init({
    defaultConfig,
    onConfigChange,
    mapToCapabilities: () => ({
      recolorables: [],
      borderables: [],
      fontEditable: undefined,
      fontSizeable: undefined
    }),
    mapToEditPanelValues: (config) => new Map([
      ['main_title', config.main_title || defaultConfig.main_title],
      ['subtitle', config.subtitle || defaultConfig.subtitle],
      ['date1_label', config.date1_label || defaultConfig.date1_label],
      ['date1_value', config.date1_value || defaultConfig.date1_value],
      ['date2_label', config.date2_label || defaultConfig.date2_label],
      ['date2_value', config.date2_value || defaultConfig.date2_value],
      ['date3_label', config.date3_label || defaultConfig.date3_label],
      ['date3_value', config.date3_value || defaultConfig.date3_value],
      ['date4_label', config.date4_label || defaultConfig.date4_label],
      ['date4_value', config.date4_value || defaultConfig.date4_value],
      ['quote1', config.quote1 || defaultConfig.quote1],
      ['quote2', config.quote2 || defaultConfig.quote2],
      ['quote3', config.quote3 || defaultConfig.quote3],
      ['quote4', config.quote4 || defaultConfig.quote4],
      ['quote5', config.quote5 || defaultConfig.quote5]
    ])
  });

  config = window.elementSdk.config;
} else {
  config = defaultConfig;
}

// Initialize
window.addEventListener('load', () => {
  init();
  onConfigChange(config);
});
