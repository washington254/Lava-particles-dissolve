// all uniform related data stay here 
import * as THREE from 'three';
import GenColor from "./GenColor";

export const edgeColor1 = new GenColor('#ff6b35'); // Orange lava edge
export const edgeColor2 = new GenColor('#ff1744'); // Red lava edge

// Load lava textures
const textureLoader = new THREE.TextureLoader();
const cloudTexture = textureLoader.load('/cloud.png'); // Using existing particle texture as cloud
const lavaTexture = textureLoader.load('/lavatile.jpg'); // You can replace with actual lava texture

// Set texture wrapping for lava effect
cloudTexture.wrapS = cloudTexture.wrapT = THREE.RepeatWrapping;
lavaTexture.wrapS = lavaTexture.wrapT = THREE.RepeatWrapping;

export const dissolveUniformData = {
    uEdgeColor1: {
        value: edgeColor1.vec3,
    },
    uEdgeColor2: {
        value: edgeColor2.vec3,
    },
    uFreq: {
        value: 0.45,
    },
    uAmp: {
        value: 16.0
    },
    uProgress: {
        value: -7.0
    },
    uEdge: {
        value: 0.8
    },
    // Lava uniforms
    uTime: {
        value: 0.0
    },
    uCloudTexture: {
        value: cloudTexture
    },
    uLavaTexture: {
        value: lavaTexture
    },
    uUvScale: {
        value: new THREE.Vector2(3.0, 1.0)
    }
}
