
import { GoogleGenAI, Type } from "@google/genai";
import { Language } from '../types';

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getMathExplanation = async (num1: number, num2: number, lang: Language = 'en') => {
  const isMakeTenRelevant = (num1 + num2) >= 10;
  
  // Define prompt for the kid-friendly math teacher
  const prompt = `You are a friendly and encouraging elementary math teacher. 
  Explain the "Make-Ten" (凑十法) method for solving ${num1} + ${num2} to a 7-year-old in ${lang === 'zh' ? 'Chinese' : 'English'}.

  If the sum is 10 or more:
  1. Explain why we look at the first number ${num1} and how many more it needs to reach 10.
  2. Explain how we "borrow" or "split" that amount from the second number ${num2}.
  3. Show the final addition step: 10 + remaining part.

  If the sum is less than 10:
  Explain that since the total doesn't reach 10, we can just count them all together, but briefly mention that Make-Ten is useful for bigger numbers.

  Return the result as a JSON object with:
  - steps: string[] (The clear steps for the kid)
  - tips: string (A catchy mnemonic or tip)`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            steps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Sequential steps explaining the math process"
            },
            tips: {
              type: Type.STRING,
              description: "A friendly tip for the student"
            }
          },
          required: ["steps", "tips"],
          propertyOrdering: ["steps", "tips"]
        }
      }
    });

    const text = response.text.trim();
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Explanation Error:", error);
    // Fallback to local logic if API is unavailable
    const need = 10 - num1;
    const result = num1 + num2;

    if (lang === 'zh') {
      if (result < 10) {
        return {
          steps: [
            `当前算式是 ${num1} + ${num2}。`,
            `结果是 ${result}，还没到 10 呢。`,
            `直接数一数下面的圆圈，就能得到答案啦！`
          ],
          tips: "当两个数相加超过 10 时，凑十法会让计算变得超级简单！"
        };
      }
      return {
        steps: [
          `第一步：看大数 ${num1}。想一想，${num1} 加几等于 10？加 ${need} 等于 10。`,
          `第二步：拆小数 ${num2}。把 ${num2} 分成 ${need} 和 ${num2 - need}。`,
          `第三步：凑成十。${num1} 加上 ${need} 等于 10。`,
          `第四步：加剩数。10 加上 ${num2 - need}，结果就是 ${result}。`
        ],
        tips: "记住口诀：看大数，分小数，凑成十，加剩数！"
      };
    } else {
      if (result < 10) {
        return {
          steps: [
            `The equation is ${num1} + ${num2}.`,
            `The result is ${result}, which is less than 10.`,
            `Just count the circles to find the answer!`
          ],
          tips: "The Make-Ten method is great for sums bigger than 10!"
        };
      }
      return {
        steps: [
          `Step 1: Look at ${num1}. ${num1} needs ${need} more to make 10.`,
          `Step 2: Split ${num2}. Divide ${num2} into ${need} and ${num2 - need}.`,
          `Step 3: Make ten. ${num1} + ${need} = 10.`,
          `Step 4: Add the rest. 10 + ${num2 - need} = ${result}.`
        ],
        tips: "Remember: Look at the big number, split the small one, make 10, then add the rest!"
      };
    }
  }
};
