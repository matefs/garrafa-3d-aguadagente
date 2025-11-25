import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let scene, camera, renderer, controls;
let bottle;

function init() {
    // Criar cena
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);

    // Configurar câmera
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 2, 5);

    // Criar renderer
    const canvas = document.getElementById('canvas');
    renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Adicionar controles de órbita
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 2;
    controls.maxDistance = 10;

    // Criar garrafa
    createBottle();

    // Adicionar iluminação
    setupLights();

    // Adicionar chão
    createFloor();

    // Listeners
    window.addEventListener('resize', onWindowResize);

    // Iniciar animação
    animate();
}

function createBottle() {
    const bottleGroup = new THREE.Group();

    // Corpo principal da garrafa (cilindro)
    const bodyGeometry = new THREE.CylinderGeometry(0.4, 0.45, 2, 32);
    const bodyMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x4dd0e1,
        transparent: true,
        opacity: 0.6,
        roughness: 0.1,
        metalness: 0.1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        transmission: 0.9,
        thickness: 0.5,
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 1;
    body.castShadow = true;
    body.receiveShadow = true;
    bottleGroup.add(body);

    // Gargalo (cilindro menor)
    const neckGeometry = new THREE.CylinderGeometry(0.15, 0.2, 0.6, 32);
    const neck = new THREE.Mesh(neckGeometry, bodyMaterial);
    neck.position.y = 2.3;
    neck.castShadow = true;
    bottleGroup.add(neck);

    // Tampa da garrafa
    const capGeometry = new THREE.CylinderGeometry(0.18, 0.18, 0.2, 32);
    const capMaterial = new THREE.MeshStandardMaterial({
        color: 0xff6b6b,
        roughness: 0.3,
        metalness: 0.7,
    });
    const cap = new THREE.Mesh(capGeometry, capMaterial);
    cap.position.y = 2.7;
    cap.castShadow = true;
    bottleGroup.add(cap);

    // Água dentro da garrafa
    const waterGeometry = new THREE.CylinderGeometry(0.38, 0.43, 1.5, 32);
    const waterMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x00bcd4,
        transparent: true,
        opacity: 0.8,
        roughness: 0,
        metalness: 0,
        transmission: 0.95,
    });
    const water = new THREE.Mesh(waterGeometry, waterMaterial);
    water.position.y = 0.75;
    bottleGroup.add(water);

    // Rótulo com logo
    const labelGeometry = new THREE.CylinderGeometry(0.41, 0.46, 0.8, 32, 1, true);
    const labelMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.9,
    });
    const label = new THREE.Mesh(labelGeometry, labelMaterial);
    label.position.y = 1;
    bottleGroup.add(label);

    // Carregar logo como textura
    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(
        'logo.jpeg',
        (texture) => {
            labelMaterial.map = texture;
            labelMaterial.needsUpdate = true;
        },
        undefined,
        (error) => {
            console.error('Erro ao carregar logo:', error);
        }
    );

    bottle = bottleGroup;
    scene.add(bottleGroup);
}

function setupLights() {
    // Luz ambiente
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    // Luz direcional (sol)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.left = -10;
    directionalLight.shadow.camera.right = 10;
    directionalLight.shadow.camera.top = 10;
    directionalLight.shadow.camera.bottom = -10;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // Luz pontual azul
    const pointLight1 = new THREE.PointLight(0x4dd0e1, 1, 100);
    pointLight1.position.set(-3, 3, 3);
    scene.add(pointLight1);

    // Luz pontual rosa
    const pointLight2 = new THREE.PointLight(0xff6b6b, 1, 100);
    pointLight2.position.set(3, 3, -3);
    scene.add(pointLight2);
}

function createFloor() {
    const floorGeometry = new THREE.PlaneGeometry(20, 20);
    const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x2c3e50,
        roughness: 0.8,
        metalness: 0.2,
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Adicionar grid helper
    const gridHelper = new THREE.GridHelper(20, 20, 0x4dd0e1, 0x2c3e50);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    // Rotacionar a garrafa lentamente
    if (bottle) {
        bottle.rotation.y += 0.005;
    }

    controls.update();
    renderer.render(scene, camera);
}

// Inicializar quando o DOM estiver pronto
init();
