// api/ai-analysis.js - This code runs on Vercel
const { GoogleGenAI } = require("@google/genai");

// The key is securely loaded from Vercel's settings
const ai = new GoogleGenAI(process.env.GEMINI_API_KEY); 

module.exports = async (req, res) => {
    // Only allow POST requests for security
    if (req.method !== 'POST') {
        return res.status(405).send('Method Not Allowed');
    }

    const { cityData, userInputs, options, bestKey } = req.body;

    // This is the prompt the AI uses to write the analysis
    const prompt = `You are a professional, empathetic Calgary real estate advisor. You are given data for a home at ${cityData.address}. 
    The seller has specified the home's condition is ${userInputs.condition}, their main reason for selling is ${userInputs.reason}, and their timeline is ${userInputs.timeline}.

    The tool calculated a Core Market Value of ${options.retail.gross} and has recommended the '${options[bestKey].title}' option.

    Write a short (2-3 sentence) paragraph of advice for the seller. 
    Your tone should be helpful and professional, focusing on the trade-off between price and speed. 
    Explain why the recommended option is the 'Best Fit' given their specific reason and timeline. Do not mention any specific dollar amounts or calculations, just the strategy.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [{ parts: [{ text: prompt }] }]
        });

        const analysisText = response.candidates[0].content.parts[0].text;

        // Send the result back to the front-end
        res.status(200).json({ analysisText });
    } catch (error) {
        console.error("Gemini API Error:", error);
        res.status(500).json({ error: "Failed to generate market insights" });
    }
};