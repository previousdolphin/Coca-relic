document.addEventListener("DOMContentLoaded", () => {
    // Intersection Observer for subtle scroll fade-ins
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in').forEach(element => {
        observer.observe(element);
    });

    // Initialize 3D Scene based on user provided Three.js code
    if (typeof THREE !== 'undefined') {
        init3DScene();
    } else {
        document.getElementById('loading').innerText = 'WebGL not supported or loading failed.';
    }
});

function init3DScene() {
    const container = document.getElementById('canvas-container');
    const loading = document.getElementById('loading');

    // Container dimensions
    let width = container.clientWidth;
    let height = container.clientHeight;

    // Scene Setup
    const scene = new THREE.Scene();
    // Adjusted background color to match minimalist monochrome design
    scene.background = new THREE.Color(0xffffff);
    
    // Optional background sphere removed to keep clean white background matching CSS

    // Camera Setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 15);

    // Renderer Setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    // Controls
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 6;
    controls.maxDistance = 25;
    // Disable zoom and pan to prevent scroll trapping on the landing page
    controls.enableZoom = false;
    controls.enablePan = false;

    // Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight1.position.set(5, 8, 5);
    dirLight1.castShadow = true;
    dirLight1.shadow.mapSize.width = 1024;
    dirLight1.shadow.mapSize.height = 1024;
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xf0f0f0, 1.0);
    dirLight2.position.set(-5, -5, -5);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xffffff, 0.5, 15);
    pointLight.position.set(0, 0, 5);
    scene.add(pointLight);

    // Environment map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0xeeeeee);
    const envLight = new THREE.DirectionalLight(0xffffff, 2);
    envLight.position.set(1, 1, 1);
    envScene.add(envLight);
    scene.environment = pmremGenerator.fromScene(envScene).texture;

    // Materials
    const goldMaterial = new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        metalness: 1.0,
        roughness: 0.2,
        envMapIntensity: 1.5
    });

    const dialMaterial = new THREE.MeshStandardMaterial({
        color: 0x111111,
        metalness: 0.6,
        roughness: 0.4
    });

    // Adjusted glass to look slightly more neutral for the B&W page
    const glassMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xeeeeee,
        metalness: 0.0,
        roughness: 0.02,
        envMapIntensity: 1.0,
        transmission: 1.0,
        ior: 1.45,
        thickness: 6.5,
        transparent: true,
        opacity: 1.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        side: THREE.DoubleSide
    });

    // Master Group to hold everything together for unified rotation
    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    // Procedural Watch Model
    const watchGroup = new THREE.Group();

    const caseGeo = new THREE.CylinderGeometry(1.2, 1.2, 0.4, 64);
    const watchCase = new THREE.Mesh(caseGeo, goldMaterial);
    watchCase.rotation.x = Math.PI / 2;
    watchCase.castShadow = true;
    watchGroup.add(watchCase);

    const bezelGeo = new THREE.TorusGeometry(1.2, 0.1, 16, 64);
    const bezel = new THREE.Mesh(bezelGeo, goldMaterial);
    bezel.position.z = 0.2;
    watchGroup.add(bezel);

    const dialGeo = new THREE.CylinderGeometry(1.1, 1.1, 0.05, 64);
    const dial = new THREE.Mesh(dialGeo, dialMaterial);
    dial.rotation.x = Math.PI / 2;
    dial.position.z = 0.18;
    watchGroup.add(dial);

    for(let i=0; i<12; i++) {
        const tickGeo = new THREE.BoxGeometry(0.04, 0.2, 0.02);
        const tick = new THREE.Mesh(tickGeo, goldMaterial);
        const angle = (i / 12) * Math.PI * 2;
        tick.position.x = Math.sin(angle) * 0.9;
        tick.position.y = Math.cos(angle) * 0.9;
        tick.position.z = 0.21;
        tick.rotation.z = -angle;
        watchGroup.add(tick);
    }

    const hourGeo = new THREE.BoxGeometry(0.05, 0.5, 0.02);
    const hourHand = new THREE.Mesh(hourGeo, goldMaterial);
    hourHand.position.set(-0.15, 0.15, 0.23);
    hourHand.rotation.z = Math.PI / 4;
    watchGroup.add(hourHand);

    const minGeo = new THREE.BoxGeometry(0.04, 0.8, 0.02);
    const minHand = new THREE.Mesh(minGeo, goldMaterial);
    minHand.position.set(0.2, 0.3, 0.24);
    minHand.rotation.z = -Math.PI / 6;
    watchGroup.add(minHand);

    const crownGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.2, 16);
    const crown = new THREE.Mesh(crownGeo, goldMaterial);
    crown.position.set(1.25, 0, 0);
    watchGroup.add(crown);

    const linkWidth = 0.8;
    const linkDepth = 0.15;
    const linkHeight = 0.25;
    const numLinks = 12;

    function createBraceletSide(isTop) {
        const group = new THREE.Group();
        const sign = isTop ? 1 : -1;
        
        for (let i = 0; i < numLinks; i++) {
            const centerLinkGeo = new THREE.BoxGeometry(linkWidth * 0.4, linkHeight, linkDepth);
            const sideLinkGeo = new THREE.BoxGeometry(linkWidth * 0.25, linkHeight, linkDepth);
            
            const centerLink = new THREE.Mesh(centerLinkGeo, goldMaterial);
            const leftLink = new THREE.Mesh(sideLinkGeo, goldMaterial);
            const rightLink = new THREE.Mesh(sideLinkGeo, goldMaterial);

            leftLink.position.x = -linkWidth * 0.35;
            rightLink.position.x = linkWidth * 0.35;

            const row = new THREE.Group();
            row.add(centerLink, leftLink, rightLink);

            const t = i / (numLinks - 1);
            const angle = t * Math.PI * 0.85;
            const loopRadius = 1.6;
            
            const yPos = sign * (1.3 + loopRadius * Math.sin(angle));
            const zPos = -loopRadius + loopRadius * Math.cos(angle);
            const xRot = sign * angle;

            row.position.set(0, yPos, zPos);
            row.rotation.x = xRot;
            row.castShadow = true;
            
            group.add(row);
        }
        return group;
    }

    watchGroup.add(createBraceletSide(true));
    watchGroup.add(createBraceletSide(false));

    const claspGeo = new THREE.BoxGeometry(linkWidth, 0.6, linkDepth * 1.5);
    const clasp = new THREE.Mesh(claspGeo, goldMaterial);
    const claspAngle = 1.0 * Math.PI * 0.85;
    const loopRadius = 1.6;
    clasp.position.set(0, - (1.3 + loopRadius * Math.sin(claspAngle)), -loopRadius + loopRadius * Math.cos(claspAngle));
    clasp.rotation.x = -claspAngle;
    watchGroup.add(clasp);

    // PERFECT CENTERING LOGIC
    const boundingBox = new THREE.Box3().setFromObject(watchGroup);
    const centerOffset = boundingBox.getCenter(new THREE.Vector3());

    watchGroup.children.forEach(child => {
        child.position.x -= centerOffset.x;
        child.position.y -= centerOffset.y;
        child.position.z -= centerOffset.z;
    });

    masterGroup.add(watchGroup);

    // Rounded Box Geometry
    const cubeSize = 6.5;
    const cornerRadius = 0.4;
    const segments = 12;
    
    // Fallback if RoundedBoxGeometry fails to load
    let cubeGeo;
    try {
        cubeGeo = new THREE.RoundedBoxGeometry(cubeSize, cubeSize, cubeSize, segments, cornerRadius);
    } catch (e) {
        cubeGeo = new THREE.BoxGeometry(cubeSize, cubeSize, cubeSize);
    }
    
    const resinCube = new THREE.Mesh(cubeGeo, glassMaterial);
    resinCube.castShadow = true;
    resinCube.receiveShadow = true;
    masterGroup.add(resinCube);

    // Bubbles
    const bubblesGroup = new THREE.Group();
    const bubbleGeo = new THREE.SphereGeometry(0.025, 8, 8);
    const bubbleMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transmission: 0.9,
        transparent: true,
        roughness: 0
    });

    const margin = cubeSize / 2 - cornerRadius - 0.1;
    for (let i = 0; i < 150; i++) {
        const bubble = new THREE.Mesh(bubbleGeo, bubbleMat);
        bubble.position.x = (Math.random() * 2 - 1) * margin;
        bubble.position.y = (Math.random() * 2 - 1) * margin;
        bubble.position.z = (Math.random() * 2 - 1) * margin;
        
        const scale = Math.random() * 1.5 + 0.5;
        bubble.scale.set(scale, scale, scale);
        bubblesGroup.add(bubble);
    }
    masterGroup.add(bubblesGroup);

    // Initial tilt applied entirely to the master group
    masterGroup.rotation.x = -0.1;
    masterGroup.rotation.y = 0.4;

    loading.style.opacity = '0';
    setTimeout(() => loading.remove(), 500);

    // Animation Loop
    function animate() {
        requestAnimationFrame(animate);
        
        const rotationSpeed = 0.002;
        masterGroup.rotation.y += rotationSpeed;

        controls.update(); 
        renderer.render(scene, camera);
    }

    animate();

    // Resize listener scoped to container
    window.addEventListener('resize', () => {
        width = container.clientWidth;
        height = container.clientHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    }, false);
}