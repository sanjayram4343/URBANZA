// Rate-limited version of your Gemini service, directly calling OpenRouter API
const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;
const OPENROUTER_SITE_URL = import.meta.env.VITE_OPENROUTER_SITE_URL || "https://urbanza.example.com";
const OPENROUTER_SITE_NAME = import.meta.env.VITE_OPENROUTER_SITE_NAME || "Urbanza";

if (!OPENROUTER_API_KEY) {
  console.error('VITE_OPENROUTER_API_KEY is not set in the .env file.');
  // In a real application, consider throwing an error or disabling AI features.
}

const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL_NAME = "google/gemini-2.0-flash-exp:free";

// Rate limiting variables
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 2000; // 2 seconds between requests
const requestQueue: Array<{ requestFn: () => Promise<any>; resolve: (value: any) => void; reject: (reason?: any) => void }> = [];
let isProcessingQueue = false;

/**
 * Delays execution for specified milliseconds
 */
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Rate-limited API call wrapper
 */
async function makeRateLimitedRequest<T>(requestFn: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    requestQueue.push({ requestFn, resolve, reject });
    processQueue();
  });
}

async function processQueue() {
  if (isProcessingQueue || requestQueue.length === 0) return;
  
  isProcessingQueue = true;
  
  while (requestQueue.length > 0) {
    const { requestFn, resolve, reject } = requestQueue.shift()!;
    
    try {
      // Ensure minimum time between requests
      const timeSinceLastRequest = Date.now() - lastRequestTime;
      if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
        await delay(MIN_REQUEST_INTERVAL - timeSinceLastRequest);
      }
      
      lastRequestTime = Date.now();
      const result = await requestFn();
      resolve(result);
      
      // Small delay between queued requests
      await delay(500);
      
    } catch (error) {
      reject(error);
    }
  }
  
  isProcessingQueue = false;
}

/**
 * Makes the actual OpenRouter API call with retry logic
 */
async function makeOpenRouterCall(messages: any[], maxRetries = 3): Promise<string> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(OPENROUTER_BASE_URL, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
          "HTTP-Referer": OPENROUTER_SITE_URL,
          "X-Title": OPENROUTER_SITE_NAME,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          "model": MODEL_NAME,
          "messages": messages
        })
      });

      if (response.status === 429) {
        // Exponential backoff for rate limits
        const waitTime = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s
        console.warn(`Rate limited. Retrying in ${waitTime}ms... (Attempt ${attempt}/${maxRetries})`);
        
        if (attempt === maxRetries) {
          throw new Error(`Rate limited after ${maxRetries} attempts. Please try again in a few minutes.`);
        }
        
        await delay(waitTime);
        continue;
      }

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        console.error('OpenRouter API Error:', response.status, errorBody);
        
        if (response.status === 401) {
          throw new Error("Authentication failed. Please check your OpenRouter API key.");
        } else if (response.status >= 500) {
          throw new Error("The AI model is currently unavailable. Please try again later.");
        }
        
        throw new Error(`API Error: ${errorBody.message || 'Unknown error'}`);
      }

      const data = await response.json();
      return data.choices[0].message.content;

    } catch (error) {
      if (attempt === maxRetries) {
        throw error;
      }
      
      // Wait before retrying on network errors
      await delay(1000 * attempt);
    }
  }
  throw new Error("Failed to make OpenRouter call after multiple retries."); // Should not be reached but for type safety
}

/**
 * Provides local responses for common complaint-related queries
 */
function getLocalResponse(userMessage: string): string | null {
  const message = userMessage.toLowerCase();

  // Complaint types and procedures
  if (message.includes('types of complaints') || message.includes('what complaints can i file')) {
    return `📋 **Types of Complaints You Can File in Coimbatore:**

🚰 **Water Supply Issues**
• No water supply • Low water pressure • Contaminated water • Pipe leakage

🗑️ **Garbage Collection**
• Garbage not collected • Overflowing bins • Improper waste disposal

🛣️ **Road Repair Needed**
• Potholes • Damaged roads • Street maintenance • Traffic issues

💡 **Street Light Problems**
• Non-functional lights • Damaged poles • New light installation

🌊 **Drainage Issues**
• Blocked drains • Flooding • Sewage problems • Manhole issues

🚦 **Traffic Signal Problems**
• Malfunctioning signals • Missing signs • Traffic congestion

🔊 **Noise Pollution**
• Loud music • Construction noise • Industrial noise

🏗️ **Illegal Construction**
• Unauthorized buildings • Encroachment • Building violations

**How to File:** Click the "Report Issue" button above to file any of these complaints.`;
  }

  // Department information
  if (message.includes('which department') || message.includes('department handles')) {
    return `🏢 **Government Departments in Coimbatore:**

🚰 **Water Supply Department**
• Water supply issues • Pipe repairs • Water quality problems

🗑️ **Waste Management Department**
• Garbage collection • Waste disposal • Recycling programs

🛣️ **Public Works Department**
• Road repairs • Infrastructure maintenance • Public facilities

💡 **Street Light Department**
• Street lighting • Electrical maintenance • New installations

🌊 **Drainage Department**
• Sewage systems • Flood control • Drain maintenance

🚦 **Traffic Department**
• Traffic signals • Road safety • Traffic management

🌱 **Pollution Control Board**
• Noise pollution • Air quality • Environmental issues

**Direct Contact:** Click the "Chat" button above to speak directly with department admins.`;
  }

  // Resolution timelines
  if (message.includes('resolution time') || message.includes('how long') || message.includes('timeline')) {
    return `⏰ **Expected Resolution Timelines:**

🚰 **Water Supply Issues:** 2-5 working days
• Emergency repairs: Same day
• New connections: 7-15 days

🗑️ **Garbage Collection:** 1-3 working days
• Missed collection: Next scheduled day
• Bin replacement: 3-7 days

🛣️ **Road Repairs:** 7-21 working days
• Minor repairs: 3-7 days
• Major reconstruction: 30-60 days

💡 **Street Lights:** 2-7 working days
• Bulb replacement: 1-2 days
• New installation: 15-30 days

🌊 **Drainage Issues:** 3-10 working days
• Emergency blockages: Same day
• System upgrades: 30+ days

**Note:** Timelines may vary based on complexity and weather conditions. Track your complaint status for real-time updates.`;
  }

  // Emergency services
  if (message.includes('emergency') || message.includes('urgent') || message.includes('helpline')) {
    return `🚨 **Emergency Services & Helplines:**

**Police Emergency:** 100
**Fire Emergency:** 101
**Ambulance:** 108
**Disaster Management:** 112

**Coimbatore Corporation:**
• Main Helpline: 0422-2223456
• Water Emergency: 0422-2234567
• Electricity: 0422-2245678

**24/7 Services:**
• Water supply emergencies
• Major road blockages
• Electrical hazards
• Sewage overflows

**For Life-Threatening Emergencies:** Always call 100, 101, or 108 first.

**For Civic Emergencies:** Use the "Report Issue" button above and mark as "High" priority.`;
  }

  return null;
}

/**
 * Generates a response from the AI model via OpenRouter, with rate limiting and local fallback.
 */
export async function getGeminiResponse(userMessage: string): Promise<string> {
  // Try local response first for common queries
  const localResponse = getLocalResponse(userMessage);
  if (localResponse) {
    return localResponse;
  }

  if (!OPENROUTER_API_KEY) {
    return "I can help you with complaint-related queries! Try asking about complaint types, department information, or resolution timelines. For complex queries, please ensure the API key is configured.";
  }

  try {
    const fullPrompt = `You are Urbanza, an AI civic assistant for Coimbatore Smart City Portal. You help citizens with complaint filing, tracking, and civic procedures. Provide helpful, concise responses about civic services, government departments, and complaint procedures. User query: ${userMessage}`;

    const messages = [
      {
        "role": "user",
        "content": fullPrompt
      }
    ];

    return await makeRateLimitedRequest<string>(() => makeOpenRouterCall(messages));

  } catch (error: any) {
    console.error('Error calling OpenRouter API:', error);

    if (error.message.includes('Rate limited')) {
      return 'I\'m currently receiving too many requests. Please wait a moment and try again. In the meantime, you can:\n\n• Click "Report Issue" to file a complaint\n• Click "Track" to check complaint status\n• Click "Chat" to contact departments directly';
    }

    return 'I\'m experiencing technical difficulties with the AI service. However, you can still:\n\n• File complaints using "Report Issue" button\n• Track complaints using "Track" button\n• Chat directly with departments using "Chat" button\n• Ask me about complaint types, departments, or timelines';
  }
}