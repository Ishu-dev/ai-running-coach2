import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface ParsedGoal {
  distanceKm: number;
  terrain: 'flat' | 'hilly' | 'mixed';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  durationMins: number;
}

export async function parseUserGoal(goalText: string): Promise<ParsedGoal> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Parse the following running goal into structured parameters.
    Goal: "${goalText}"
    
    If distance is not specified, estimate it based on duration and a typical running pace (e.g., 6 min/km for intermediate).
    If duration is not specified, estimate it based on distance.
    If neither is specified, default to 5km and 30 mins.
    Terrain defaults to 'mixed'.
    Difficulty defaults to 'intermediate'.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          distanceKm: { type: Type.NUMBER, description: 'Target distance in kilometers' },
          terrain: { type: Type.STRING, enum: ['flat', 'hilly', 'mixed'] },
          difficulty: { type: Type.STRING, enum: ['beginner', 'intermediate', 'advanced'] },
          durationMins: { type: Type.NUMBER, description: 'Target duration in minutes' },
        },
        required: ['distanceKm', 'terrain', 'difficulty', 'durationMins'],
      },
    },
  });

  const text = response.text;
  if (!text) throw new Error('Failed to parse goal');
  return JSON.parse(text) as ParsedGoal;
}

export interface CoachingCard {
  warmUp: string[];
  recommendedPace: string;
  focusAreas: string[];
  encouragement: string;
}

export async function generateCoachingCard(
  goal: ParsedGoal,
  routeDetails: { distanceKm: number; elevationGain: number }
): Promise<CoachingCard> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a personalized running coaching card for a user.
    
    User Goal Parameters:
    - Target Distance: ${goal.distanceKm} km
    - Target Duration: ${goal.durationMins} mins
    - Terrain Preference: ${goal.terrain}
    - Difficulty Level: ${goal.difficulty}
    
    Selected Route Details:
    - Actual Distance: ${routeDetails.distanceKm.toFixed(2)} km
    - Elevation Gain: ${routeDetails.elevationGain.toFixed(0)} m
    
    Provide warm-up tips, a recommended pace, focus areas for this specific run, and an encouraging message tailored to their difficulty level.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          warmUp: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '2-3 specific warm-up exercises',
          },
          recommendedPace: {
            type: Type.STRING,
            description: 'Suggested pace (e.g., "6:00 - 6:30 min/km")',
          },
          focusAreas: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '2-3 things to focus on during the run (e.g., "Keep your cadence high on the hills")',
          },
          encouragement: {
            type: Type.STRING,
            description: 'A short, motivating closing message',
          },
        },
        required: ['warmUp', 'recommendedPace', 'focusAreas', 'encouragement'],
      },
    },
  });

  const text = response.text;
  if (!text) throw new Error('Failed to generate coaching card');
  return JSON.parse(text) as CoachingCard;
}
