// shader snippet for edge with lava effect
export const vertexGlobal = `
    varying vec3 vPos;
    varying vec2 vLavaUv;
    uniform vec2 uUvScale;
`;

export const vertexMain = `
    vPos = position;
    vLavaUv = uUvScale * uv;
`;

export const fragmentGlobal = `
    varying vec3 vPos;
    varying vec2 vLavaUv;
    uniform vec3 uEdgeColor1;
    uniform vec3 uEdgeColor2;
    uniform float uFreq;
    uniform float uAmp;
    uniform float uProgress;
    uniform float uEdge;
    uniform float uTime;
    uniform sampler2D uCloudTexture;
    uniform sampler2D uLavaTexture;
    uniform vec2 uUvScale;
`;

export const fragmentMain = `
    // Dissolve noise calculation
    float noise = cnoise(vPos * uFreq) * uAmp;

    if(noise < uProgress) discard;

    // Lava effect calculation
    vec4 cloudNoise = texture2D(uCloudTexture, vLavaUv);
    
    vec2 T1 = vLavaUv + vec2(1.5, -1.5) * uTime * 0.02;
    vec2 T2 = vLavaUv + vec2(-0.5, 2.0) * uTime * 0.01;
    
    T1.x += cloudNoise.x * 2.0;
    T1.y += cloudNoise.y * 2.0;
    T2.x -= cloudNoise.y * 0.2;
    T2.y += cloudNoise.z * 0.2;
    
    float p = texture2D(uCloudTexture, T1 * 2.0).a;
    vec4 lavaColor = texture2D(uLavaTexture, T2 * 2.0);
    
    vec4 lavaResult = lavaColor * (vec4(p, p, p, p) * 2.0) + (lavaColor * lavaColor - 0.1);
    
    // Enhanced lava glow effect
    if(lavaResult.r > 1.0) { 
        lavaResult.bg += clamp(lavaResult.r - 2.0, 0.0, 100.0); 
    }
    if(lavaResult.g > 1.0) { 
        lavaResult.rb += lavaResult.g - 1.0; 
    }
    if(lavaResult.b > 1.0) { 
        lavaResult.rg += lavaResult.b - 1.0; 
    }
    
    // Apply lava base color
    gl_FragColor = vec4(lavaResult.rgb, 1.0);
    
    // Apply dissolve edge effect on top of lava
    float edgeWidth = uProgress + uEdge;
    if(noise > uProgress && noise < edgeWidth){
        float edgeFactor = (noise - uProgress) / uEdge;
        vec3 edgeColor = mix(uEdgeColor2, uEdgeColor1, edgeFactor);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, edgeColor, 0.8);
    }
    
    gl_FragColor = vec4(gl_FragColor.xyz, 1.0);
`;
