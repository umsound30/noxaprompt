const express = require('express');
const cors = require('cors');

const app = express();
const port = Number(process.env.PORT) || 3000;

// Configure CORS for the NoxaPrompt frontend and local development.
const allowedOrigins = new Set([
    'https://noxaprompt.vercel.app',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    ...(process.env.ALLOWED_ORIGINS || '').split(',').map(origin => origin.trim()).filter(Boolean)
]);
const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin || allowedOrigins.has(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Parse JSON request bodies
app.use(express.json({ limit: '20kb' }));

// Main Prompt Generation Logic
async function generatePromptData(params) {
    const { 
        subject, 
        mode = 'standard',
        model = 'universal', 
        style = 'Photorealistic', 
        lighting = 'Cinematic Lighting', 
        quality = '8k, masterpiece, highly detailed', 
        complexity = 2, 
        enhance = false 
    } = params;

    let parts = [];
    
    if (typeof subject !== 'string' || !subject.trim()) {
        return { error: "A valid subject is required" };
    }
    if (subject.length > 2000) {
        return { error: "Subject must be 2,000 characters or fewer" };
    }

    const safeSubject = subject.trim();
    let enhanced = false;

    if (enhance) {
        try {
            const systemMsg = "You are an AI art prompt engineer. Expand this rough idea into a vivid, detailed image generation prompt. Add lighting, mood, style, camera angle, color palette. Keep it under 100 words. Return ONLY the enhanced prompt, nothing else.";
            const fullMsg = encodeURIComponent(`${systemMsg}\n\nPrompt: ${subject}`);
            const res = await fetch(`https://text.pollinations.ai/${fullMsg}`, { signal: AbortSignal.timeout(20000) });
            if (res.ok) {
                let enhancedText = await res.text();
                if (enhancedText && enhancedText.trim()) {
                    parts.push(enhancedText.trim());
                    enhanced = true;
                } else {
                    parts.push(safeSubject);
                }
            } else {
                parts.push("Masterpiece, award-winning concept art, " + safeSubject);
            }
        } catch (e) {
            parts.push("Masterpiece, award-winning concept art, " + safeSubject);
        }
    } else {
        parts.push(safeSubject);
    }
    
    if (mode === 'character') parts.push("character design sheet, full body pose, white background");
    else if (mode === 'wallpaper') parts.push("cinematic desktop wallpaper, ultra-wide angle");
    else if (mode === 'minecraft') parts.push("Minecraft voxel style build, blocky aesthetics");
    else if (mode === 'pokemon') parts.push("original creature concept, white background, creature design");
    else if (mode === 'product') parts.push("premium product photography, controlled reflections, clean commercial composition");
    else if (mode === 'architecture') parts.push("architectural visualization, considered materials, precise perspective");
    else if (mode === 'logo') parts.push("distinctive brand identity, clean vector-like forms, scalable logo composition");
    else if (mode === 'portrait') parts.push("expressive portrait photography, natural facial detail, considered framing");
    else if (mode === 'landscape') parts.push("environmental landscape, atmospheric depth, expansive composition");
    else if (mode === 'food') parts.push("editorial food photography, appetizing styling, controlled highlights");
    else if (mode === 'game-art') parts.push("game concept art, production-ready visual direction, readable silhouette");

    const detailLevel = Math.max(1, Math.min(8, Number(complexity) || 4));
    const modelGuidance = {
        midjourney: "strong art direction, clear subject hierarchy, intentional composition, coherent visual style",
        flux: "natural descriptive language, precise subject attributes, coherent scene relationships, realistic material detail",
        "stable-diffusion": "well-structured visual attributes, clear subject descriptors, distinct foreground and background details",
        "dall-e": "clear natural-language visual instructions, unambiguous scene layout, consistent details",
        ideogram: "intentional typography placement, legible text treatment when text is requested, balanced graphic layout",
        "adobe-firefly": "polished art direction, refined materials, clean commercial visual finish",
        leonardo: "high-impact concept art, detailed environments, readable silhouettes, polished game-art finish",
        playground: "balanced graphic composition, clear shapes, cohesive color palette"
    };
    if (detailLevel >= 2) parts.push(`rendered in ${style} style`);
    if (detailLevel >= 3) parts.push(`illuminated by ${lighting}`);
    if (detailLevel >= 4) parts.push("intentional focal point, balanced composition, cohesive color palette");
    if (detailLevel >= 5) parts.push("rich material definition, nuanced textures, atmospheric depth");
    if (detailLevel >= 6) parts.push("foreground and background separation, refined perspective, subtle environmental details");
    if (detailLevel >= 7) parts.push("professional art direction, intricate but controlled details, polished visual storytelling");
    if (detailLevel >= 8) parts.push("highly considered framing, nuanced light interaction, precise visual hierarchy, exceptional finishing detail");
    if (modelGuidance[model]) parts.push(modelGuidance[model]);
    parts.push(quality);

    const finalPrompt = parts.join(", ");
    
    const negativePrompt = "ugly, duplicate, morbid, mutilated, extra fingers, mutated hands, poorly drawn hands, poorly drawn face, mutation, deformed, blurry, bad anatomy, bad proportions, extra limbs, cloned face, disfigured, gross proportions";

    return {
        success: true,
        enhanced,
        prompt: finalPrompt,
        negativePrompt: negativePrompt
    };
}

// API Endpoint for generating prompts
app.post('/api/generate', async (req, res) => {
    try {
        const result = await generatePromptData(req.body || {});
        if (result.error) {
            return res.status(400).json(result);
        }
        res.json(result);
    } catch (error) {
        console.error('Prompt generation failed:', error.message);
        res.status(500).json({ success: false, error: "Prompt generation failed. Please try again." });
    }
});

// Basic route to check if server is running
app.get('/', (req, res) => {
    res.json({ message: "NoxaPrompt API is running!" });
});

app.listen(port, () => {
    console.log(`NoxaPrompt API listening on port ${port}`);
});
