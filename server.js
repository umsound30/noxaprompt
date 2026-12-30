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
    else if (mode === 'pokemon') parts.push("Ken Sugimori pokemon art style, white background, creature design");

    if (complexity >= 1) parts.push(`rendered in ${style} style`);
    if (complexity >= 2) parts.push(`illuminated by ${lighting}`);
    if (complexity >= 3) {
        const actionDetails = ["dynamic composition", "ethereal atmosphere", "hyper-detailed textures", "volumetric fog"];
        parts.push(actionDetails[Math.floor(Math.random() * actionDetails.length)]);
        parts.push("trending on ArtStation");
    }
    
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
