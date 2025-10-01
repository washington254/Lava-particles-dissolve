import './style.css'

import * as THREE from 'three';

import Setup from './Setup.ts';
import GenColor from './lib/GenColor.ts';
import ParticleSystem from './lib/ParticleSystem.ts';
import { setupBloomComposer, resizeBloomComposer } from './lib/BloomComposer.ts';

import perlinNoise from './shaders/noise.glsl?raw';
import { fragmentGlobal, fragmentMain, vertexGlobal, vertexMain } from './shaders/edge/edgeShader.glsl';
import particleVertex from './shaders/particle/vertex.glsl?raw';
import particleFragment from './shaders/particle/fragment.glsl?raw';
import { setupShaderSnippets, setupUniforms } from './lib/shaderHelper.ts';

import { dissolveUniformData } from './lib/Uniforms.ts';



const textureLoader = new THREE.TextureLoader();
const particleTexture = textureLoader.load('/particle.png');

const cnvs = document.getElementById('c') as HTMLCanvasElement;
if (!cnvs) throw new Error("Canvas not found");

export const world = new Setup(cnvs, resizeBloomComposer);
if (world.isMobileDevice()) {
    world.cam.position.set(4, 5, 20);
    world.setEnvMap("/night1k.hdr");
} else {
    world.cam.position.set(5, 7, 12);
    world.setEnvMap("/night2k.hdr");
}

const composers = setupBloomComposer(world);

// Create beautiful torus geometry
const torusGeo = new THREE.TorusGeometry(3.0, 1.7, 150, 150);

export const meshColor = new GenColor('#ff6b35');

export const phyMat = new THREE.MeshPhysicalMaterial();
phyMat.color = meshColor.rgb;
phyMat.iridescence = 0.2;
phyMat.roughness = 0.0;
phyMat.metalness = 2.0;
phyMat.side = THREE.DoubleSide;
phyMat.sheen = 1.0;
phyMat.onBeforeCompile = (shader) => { // handle dissolve effect with edges
    setupUniforms(shader, dissolveUniformData); // just import and pass the uniform data here , will set all the uniforms 
    setupShaderSnippets(shader, vertexGlobal, vertexMain, perlinNoise + fragmentGlobal, fragmentMain);
}

export let genMesh: THREE.Object3D;
export let particleMesh: THREE.Points;
export let particleSystem: ParticleSystem;

genMesh = new THREE.Mesh(torusGeo, phyMat);



export const particleColor = new GenColor('#ff6b35');

export const particleUniforms = {
    uPixelDensity: {
        value: world.re.getPixelRatio(),
    },
    uBaseSize: {
        value: world.isMobileDevice() ? 25.0 : 40.0,
    },
    uFreq: dissolveUniformData.uFreq,
    uAmp: dissolveUniformData.uAmp,
    uEdge: dissolveUniformData.uEdge,
    uColor: { value: particleColor.vec3 },
    uProgress: dissolveUniformData.uProgress,
    uParticleTexture: { value: particleTexture }
}

const pointsMat = new THREE.ShaderMaterial();
pointsMat.transparent = true;
pointsMat.blending = THREE.AdditiveBlending;
pointsMat.uniforms = particleUniforms;
pointsMat.vertexShader = particleVertex;
pointsMat.fragmentShader = particleFragment;
particleMesh = new THREE.Points(torusGeo, pointsMat);
particleSystem = new ParticleSystem(torusGeo);


world.scene.add(particleMesh);
world.scene.add(genMesh);

const blackColor = new THREE.Color(0x000000);

// Dissolve animation state
let autoProgress = false;
let direction = 1;
const dissolveSpeed = 0.15;

const scale = 0.7;

function resizeRendererToDisplaySize() {
    let width = 0;
    let height = 0;
    if (world.isMobileDevice()) {
        width = cnvs.clientWidth * scale;
        height = cnvs.clientHeight * scale;
    } else {
        width = cnvs.clientWidth;
        height = cnvs.clientHeight;

    }

    let needResize = false;
    if (world.isMobileDevice()) {
        needResize = cnvs.width !== width * scale || cnvs.height !== height * scale;
    } else {
        needResize = cnvs.width !== width || cnvs.height !== height;
    }
    if (needResize) {
        world.re.setSize(width, height, false);
    }
    return needResize;
}
// Create beautiful dissolve button
const dissolveButton = document.createElement('button');
dissolveButton.textContent = 'DISSOLVE';
dissolveButton.style.cssText = `
    position: fixed;
    bottom: 50px;
    left: 50%;
    transform: translateX(-50%);
    padding: 20px 40px;
    font-size: 24px;
    font-weight: bold;
    background: linear-gradient(45deg, #ff1744, #ff6b35);
    color: white;
    border: none;
    border-radius: 50px;
    cursor: pointer;
    box-shadow: 0 8px 32px rgba(255, 23, 68, 0.4);
    transition: all 0.3s ease;
    font-family: 'Arial', sans-serif;
    letter-spacing: 2px;
    z-index: 1000;
`;

dissolveButton.addEventListener('mouseenter', () => {
    dissolveButton.style.transform = 'translateX(-50%) scale(1.05)';
    dissolveButton.style.boxShadow = '0 12px 40px rgba(255, 23, 68, 0.6)';
});

dissolveButton.addEventListener('mouseleave', () => {
    dissolveButton.style.transform = 'translateX(-50%) scale(1)';
    dissolveButton.style.boxShadow = '0 8px 32px rgba(255, 23, 68, 0.4)';
});

dissolveButton.addEventListener('click', () => {
    autoProgress = !autoProgress;
    dissolveButton.textContent = autoProgress ? 'STOP' : 'DISSOLVE';
    dissolveButton.style.background = autoProgress 
        ? 'linear-gradient(45deg, #666, #999)' 
        : 'linear-gradient(45deg, #ff1744, #ff6b35)';
});

document.body.appendChild(dissolveButton);





function animate() {
    world.orbCtrls.update();

    if (resizeRendererToDisplaySize()) {
        const canvas = world.re.domElement;
        world.cam.aspect = canvas.clientWidth / canvas.clientHeight;
        world.cam.updateProjectionMatrix();
    }

    particleSystem.updateAttributesValues();

    const time = world.clock.getElapsedTime();
    
    // Update lava animation time
    dissolveUniformData.uTime.value = time;

    // Handle dissolve animation
    if (autoProgress) {
        if (direction == 1) {
            dissolveUniformData.uProgress.value += dissolveSpeed;
        } else {
            dissolveUniformData.uProgress.value -= dissolveSpeed;
        }
        
        // Reverse direction at limits
        if (dissolveUniformData.uProgress.value >= 14.0) direction = -1;
        if (dissolveUniformData.uProgress.value <= -14.0) direction = 1;
    }

    // Gentle floating animation
    genMesh.position.y += Math.sin(time * 1.0) * 0.01;
    particleMesh.position.y += Math.sin(time * 1.0) * 0.01;

    // Slow rotation for beauty
    genMesh.rotation.y += 0.005;
    particleMesh.rotation.y += 0.005;

    world.scene.background = blackColor;
    composers.composer1.render();
    composers.composer2.render();
    
    requestAnimationFrame(animate);
}

animate();
