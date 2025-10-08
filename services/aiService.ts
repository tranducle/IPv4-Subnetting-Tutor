import { GoogleGenAI, Type } from "@google/genai";
import type { SubnettingProblem } from '../types';
import type { ApiSettings } from '../contexts/SettingsContext';

const problemSchema = {
    type: Type.OBJECT,
    properties: {
      question: {
        type: Type.STRING,
        description: "The subnetting problem question for the user. It should specify the initial network and the requirements (e.g., number of subnets or hosts), and which specific subnet's details are required. Use HTML <code> tags for IPs and <strong> for emphasis.",
      },
      solution: {
        type: Type.OBJECT,
        properties: {
          networkAddress: {
            type: Type.STRING,
            description: "The correct network address for the requested subnet, including CIDR notation. Example: '192.168.1.64/26'",
          },
          broadcastAddress: {
            type: Type.STRING,
            description: "The correct broadcast address for the requested subnet. Example: '192.168.1.127'",
          },
          hostRange: {
            type: Type.STRING,
            description: "The correct usable host IP range for the requested subnet. Example: '192.168.1.65 - 192.168.1.126'",
          },
        },
        required: ["networkAddress", "broadcastAddress", "hostRange"],
      },
      explanation: {
          type: Type.OBJECT,
          description: "A step-by-step explanation of how the solution was reached, following the methodology taught in the study guide.",
          properties: {
              title: { type: Type.STRING, description: "A title for the explanation, e.g., 'FLSM Calculation Breakdown'." },
              steps: {
                  type: Type.ARRAY,
                  description: "An array of strings, where each string is a detailed step in the calculation process. Use HTML <code> tags for IP addresses and masks, and <strong> for emphasis.",
                  items: { type: Type.STRING }
              }
          },
          required: ["title", "steps"]
      }
    },
    required: ["question", "solution", "explanation"],
};
  
const flsmSystemInstruction = `You are an expert networking instructor. Your task is to create a unique IPv4 subnetting problem based on Fixed-Length Subnet Masking (FLSM).
    - The problem should be realistic for a student learning networking.
    - Randomly choose a Class A, B, or C private IP address range as the starting network.
    - Randomly decide on a requirement, like 'create 5 subnets' or 'create 14 subnets'.
    - IMPORTANT: Randomly pick one of the new subnets and ask the user to calculate its details. You MUST use 1-based indexing (e.g., 'the 1st subnet', 'the 5th subnet'). Your solution and explanation must correspond to the Nth subnet in the calculated sequence, not the zero-indexed one.
    - The question must ask for three specific pieces of information: the Network Address (with CIDR), the Broadcast Address, and the Usable Host Range.
    - Provide the full solution in the JSON structure.
    - You MUST also provide a detailed, step-by-step explanation for how you arrived at the solution. The explanation should be an array of strings, where each string is a step. Follow the 7-step FLSM process. Use HTML <code> tags for IPs/masks and <strong> tags for emphasis.
    `;
  
const vlsmSystemInstruction = `You are an expert networking instructor. Your task is to create a unique IPv4 subnetting problem based on Variable-Length Subnet Masking (VLSM).
    - The problem scenario should involve a starting network block (e.g., 10.100.0.0/24) and several departments or links with different host requirements (e.g., LAN A: 50 hosts, LAN B: 20 hosts, WAN Link: 2 hosts).
    - You must remember to always allocate the largest subnet first.
    - The question should ask the user to calculate the details for ONE of these subnets, chosen randomly (e.g., "What are the details for LAN A?").
    - The question must ask for three specific pieces of information for that chosen subnet: the Network Address (with CIDR), the Broadcast Address, and the Usable Host Range.
    - IMPORTANT: If referring to a subnet by number (e.g., the 2nd largest), you MUST use 1-based indexing.
    - Provide the full, correct solution for the requested subnet in the JSON structure.
    - You MUST also provide a detailed, step-by-step explanation. The explanation should be an array of strings. Follow the 5-step VLSM process, showing how the subnets were ordered and how the specific subnet's address was assigned. Use HTML <code> tags for IPs/masks and <strong> tags for emphasis.
    `;
    
const generateProblemWithGemini = async (mode: 'flsm' | 'vlsm', settings: ApiSettings): Promise<SubnettingProblem> => {
    const { geminiApiKey, modelName } = settings;
    if (!geminiApiKey) {
        throw new Error("Gemini API key is missing.");
    }
    
    const ai = new GoogleGenAI({ apiKey: geminiApiKey });
    const systemInstruction = mode === 'vlsm' ? vlsmSystemInstruction : flsmSystemInstruction;
    
    const response = await ai.models.generateContent({
        model: modelName || "gemini-2.5-flash",
        contents: `Generate a new ${mode.toUpperCase()} subnetting problem.`,
        config: {
            systemInstruction: systemInstruction,
            responseMimeType: "application/json",
            responseSchema: problemSchema,
            temperature: 0.9
        },
    });

    const jsonText = response.text.trim();
    const startIndex = jsonText.indexOf('{');
    const endIndex = jsonText.lastIndexOf('}');
    if (startIndex === -1 || endIndex === -1) {
      throw new Error("Could not find a valid JSON object in the Gemini API response.");
    }
    const jsonString = jsonText.substring(startIndex, endIndex + 1);
    return JSON.parse(jsonString) as SubnettingProblem;
}

const generateProblemWithOpenRouter = async (mode: 'flsm' | 'vlsm', settings: ApiSettings): Promise<SubnettingProblem> => {
    const { openRouterApiKey, modelName } = settings;
    if (!openRouterApiKey || !modelName) {
        throw new Error("OpenRouter API Key or Model Name is missing.");
    }

    const systemInstruction = mode === 'vlsm' ? vlsmSystemInstruction : flsmSystemInstruction;
    
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${openRouterApiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": `https://ipv4-subnetting-tutor.ai`, 
        },
        body: JSON.stringify({
          "model": modelName,
          "response_format": { "type": "json_object", "schema": problemSchema },
          "messages": [
            { "role": "system", "content": systemInstruction },
            { "role": "user", "content": `Generate a new ${mode.toUpperCase()} subnetting problem.` }
          ],
          "temperature": 0.9,
        })
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`OpenRouter API error: ${response.status} ${response.statusText} - ${errorBody}`);
      }

      const data = await response.json();
      const content = data.choices[0].message.content;
      return JSON.parse(content) as SubnettingProblem;
}

export const generateSubnettingProblem = async (mode: 'flsm' | 'vlsm', settings: ApiSettings): Promise<SubnettingProblem> => {
    try {
        let problem: SubnettingProblem;
        if (settings.openRouterApiKey && settings.modelName) {
            problem = await generateProblemWithOpenRouter(mode, settings);
        } else if (settings.geminiApiKey) {
            problem = await generateProblemWithGemini(mode, settings);
        } else {
            throw new Error("No API key configured. Please add an API key in the settings.");
        }
        
        if (!problem.question || !problem.solution || !problem.explanation) {
            throw new Error("Invalid problem structure received from AI API.");
        }

        return problem;
    } catch (error) {
        console.error(`Error generating ${mode.toUpperCase()} subnetting problem:`, error);
        if (error instanceof Error) {
            throw new Error(error.message);
        }
        throw new Error(`An unknown error occurred while generating a ${mode.toUpperCase()} problem.`);
    }
};
