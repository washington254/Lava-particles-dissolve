import { world } from "../main";


import { particleMesh } from "../main";

import { BladeApi } from "tweakpane";
import { BindingApi } from "@tweakpane/core";
import { torusKnotGeo, sphereGeo, torusGeo, boxGeo, teapotGeo } from './geometries';



export function handleMeshChange(_geo: any) {
    // Function kept for compatibility but not used in current implementation
    world.scene.remove(particleMesh);
    world.scene.add(particleMesh);
}

export let speedBinding: BindingApi;
export let autoProgressBinding: BindingApi;


export function updateAnimationTweaks(autoAnimate: boolean) {
    if (autoAnimate) {
        speedBinding.disabled = false;
        progressBinding.disabled = true;
    } else {
        speedBinding.disabled = true;
        progressBinding.disabled = false;
        //progressBinding.controller.value.rawValue = -12;
    }
}

export let meshBlade: BladeApi;
export const meshArr = [teapotGeo, torusKnotGeo, torusGeo, boxGeo, sphereGeo];
export const keyArr = ['Tea Pot', 'Torus Knot', 'Torus', 'Box', "Sphere"];
export const TWEAKS: { [key: string]: any } = {};
export let progressBinding: BindingApi;
