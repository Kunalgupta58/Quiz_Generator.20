
import { GoogleGenAI, Type } from '@google/genai';
import { Quiz, QuizConfig } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const quizSchema = {
    type: Type.OBJECT,
    properties: {
        mcqs: {
            type: Type.ARRAY,
            description: 'An array of Multiple Choice Questions.',
            items: {
                type: Type.OBJECT,
                properties: {
                    question: { 
                        type: Type.STRING,
                        description: 'The question text.'
                    },
                    options: {
                        type: Type.ARRAY,
                        description: 'An array of 4 possible answers.',
                        items: { type: Type.STRING }
                    },
                    answer: { 
                        type: Type.STRING, 
                        description: 'The correct option text from the options array.'
                    }
                },
                required: ["question", "options", "answer"],
            }
        },
        trueFalse: {
            type: Type.ARRAY,
            description: 'An array of True/False questions.',
            items: {
                type: Type.OBJECT,
                properties: {
                    question: { 
                        type: Type.STRING,
                        description: 'The statement to be evaluated.'
                    },
                    answer: { 
                        type: Type.BOOLEAN,
                        description: 'The correct answer, true or false.'
                     }
                },
                required: ["question", "answer"],
            }
        }
    },
    required: ["mcqs", "trueFalse"],
};


export const generateQuiz = async (config: QuizConfig): Promise<Quiz> => {
    const { sourceText, numMCQs, numTrueFalse, difficulty } = config;

    const prompt = `
        Based on the text provided below, please generate a quiz.

        **Text:**
        ---
        ${sourceText}
        ---

        **Instructions:**
        1.  Generate exactly ${numMCQs} multiple choice questions (MCQs).
        2.  Generate exactly ${numTrueFalse} true/false questions.
        3.  The difficulty of the questions should be: ${difficulty}.
        4.  For each MCQ, provide 4 distinct options, with only one correct answer.
        5.  Ensure the questions are relevant to the key information in the provided text.
        6.  The output must be a valid JSON object matching the provided schema.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: quizSchema,
                temperature: 0.5,
            },
        });

        const jsonText = response.text.trim();
        const parsedQuiz: Quiz = JSON.parse(jsonText);
        
        // Basic validation
        if (!parsedQuiz || !Array.isArray(parsedQuiz.mcqs) || !Array.isArray(parsedQuiz.trueFalse)) {
            throw new Error("Invalid quiz structure received from API.");
        }
        
        return parsedQuiz;

    } catch (error) {
        console.error("Error generating quiz with Gemini:", error);
        throw new Error("Failed to parse or receive valid quiz data from the API.");
    }
};
