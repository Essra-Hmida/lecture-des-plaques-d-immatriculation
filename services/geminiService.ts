import { GoogleGenAI, Type, Schema } from "@google/genai";
import { PlateType, PlateAnalysisResult } from "../types";

// Initialize Gemini Client
// Ensure your build tool (like Vite) is configured to define process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    rawText: {
      type: Type.STRING,
      description: "The raw text extracted from the license plate.",
    },
    formattedNumber: {
      type: Type.STRING,
      description: "The formatted license plate number. For standard plates, format as 'Series تونس Registration' (e.g., '171 تونس 5976').",
    },
    plateType: {
      type: Type.STRING,
      enum: [
        PlateType.STANDARD,
        PlateType.TEMPORARY,
        PlateType.STATE,
        PlateType.MILITARY,
        PlateType.UNKNOWN
      ],
      description: "The classification of the license plate based on Tunisian standards.",
    },
    confidence: {
      type: Type.NUMBER,
      description: "A confidence score between 0.0 and 1.0 indicating how clear the plate is.",
    },
    correctionNote: {
      type: Type.STRING,
      description: "A brief note if the image was tilted, blurry, or noisy and required significant AI correction.",
    },
  },
  required: ["rawText", "formattedNumber", "plateType", "confidence"],
};

/**
 * Converts a File object to a Base64 string usable by Gemini.
 */
const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g. "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Analyzes the license plate image using Gemini 2.5 Flash.
 * This model is superior to standard OCR (like easyocr) for handling
 * noise, blur, and rotation because it understands the visual context.
 */
export const analyzeLicensePlate = async (file: File): Promise<PlateAnalysisResult> => {
  try {
    const base64Data = await fileToGenerativePart(file);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: file.type,
              data: base64Data,
            },
          },
          {
            text: `Analyze this image of a Tunisian license plate. 
            Identify the registration number and classification.
            
            Key Formats for Tunisian Plates (Read carefully):
            1. **Standard (Private Vehicles)**: 
               - Visual: Black background with white text (or inverse).
               - Structure: [Series Number] "تونس" [Registration Number].
               - Example: "171 تونس 5976" (Series 171, Registration 5976).
               - Digits: Usually 2-3 digits for Series, and 3-4 digits for Registration.
            
            2. **Temporary (NT)**: 
               - Visual: White text on red background (usually), containing "ن ت".
               - Structure: [Number] "ن ت".
            
            3. **State/Government**:
               - Visual: Red background with white text.
               - Structure: [Ministry Code] - [Number] (e.g., 03 - 12345).
            
            4. **Military/Police**:
               - Visual: Black background, white numbers, often just digits without "تونس".
            
            **Instructions**:
            - The image might be **tilted**, **rotated**, or **noisy** (low contrast, dirt). Use computer vision to mentally "straighten" the plate.
            - **Correction**: Fix common OCR confusion like 'O' vs '0', 'I' vs '1', 'B' vs '8'.
            - **Orientation**: Ensure you read the Series and Registration in the correct logical order for Tunisia (Right-to-Left context: Number on right is usually registration, Left is series, but output it as a logical string "Series تونس Number").
            `
          }
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.1, // Low temperature for deterministic/factual results
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as PlateAnalysisResult;
    } else {
      throw new Error("No text response from Gemini.");
    }
  } catch (error: any) {
    console.error("Gemini Analysis Error:", error);
    
    // Enhance error message for specific API key issues
    if (error.message?.includes("API key not valid") || error.toString().includes("400")) {
      throw new Error("API Key Invalid. Please check your .env file and ensure vite.config.ts is configured to define process.env.API_KEY.");
    }
    
    throw error;
  }
};