import dotenv from 'dotenv';
dotenv.config();

async function checkModels() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("❌ API Key not found. Check your .env file!");
        return;
    }

    console.log("📡 Fetching available models for your API key...");
    
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await response.json();

        if (data.error) {
            console.error("API Error:", data.error.message);
            return;
        }

        console.log("\n✅ YOU CAN USE THESE MODELS FOR TEXT GENERATION:");
        console.log("-------------------------------------------------");
        
        data.models.forEach(model => {
            if (model.supportedGenerationMethods.includes("generateContent")) {
                // The API returns names like "models/gemini-1.5-flash", we just want the part after the slash
                console.log(`"${model.name.split('/')[1]}"`);
            }
        });
        console.log("-------------------------------------------------\n");

    } catch (err) {
        console.error("Network Error:", err.message);
    }
}

checkModels();