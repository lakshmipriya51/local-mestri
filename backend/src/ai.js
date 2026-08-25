import OpenAI from 'openai';

const hasApiKey = process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_key_here';

let groq = null;
if (hasApiKey) {
  groq = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1',
  });
}

const MODEL = 'openai/gpt-oss-20b';

function mockCaptions(note, inventoryContext) {
  const inv = inventoryContext || 'our amazing products';
  return [
    `Exciting news from Dukaan! ${note} We've got ${inv} waiting for you. Visit us today and grab the best deals in town! Aapka swagat hai! 🛍️🔥\n\n#DukaanLife #ShopLocal #IndianBusiness #SmallBusinessIndia #DealsForYou`,
    `${note} - yeh hamari duniya hai aur yeh aapke liye hai! Whether it's ${inv}, we keep it real, fresh, and affordable. Dost, aajao aur dekho! 😍✨\n\n#DukaanVibes #ShopSmall #DesiDeals #LocalMarket #HinglishPosts`,
    `Big announcement from our shop! ${note} Our shelves are stocked with ${inv}. Quality you can trust, prices you'll love. Aaj hi aaiye! 🏪💪\n\n#ShopWithUs #DukaanDiaries #IndianRetail #SupportLocal #AffordableShopping`
  ];
}

function mockChatReply(message, inventoryItems) {
  const lowerMsg = message.toLowerCase();

  if (inventoryItems.length === 0) {
    return "Namaste! Welcome to our shop. We're currently updating our inventory. Please check back soon or visit us in person. Hum aapki madad karenge! 🙏";
  }

  const matched = inventoryItems.find(i => {
    const nameLower = i.name.toLowerCase();
    const words = nameLower.split(/\s+/);
    return lowerMsg.includes(nameLower) || words.some(w => w.length > 3 && lowerMsg.includes(w));
  });

  if (matched) {
    const lowStock = matched.quantity <= matched.low_stock_threshold;
    const stockNote = lowStock ? ' Hurry though, stock is running low!' : '';
    return `Namaste! Great choice — ${matched.name} is available at ₹${matched.price} per ${matched.unit}.${stockNote} We currently have ${matched.quantity} ${matched.unit} in stock. ${matched.description ? matched.description + ' ' : ''}Aaiye, hum aapka intezar kar rahe hain! 😊`;
  }

  if (lowerMsg.includes('price') || lowerMsg.includes('kitna') || lowerMsg.includes('rate')) {
    const list = inventoryItems.slice(0, 3).map(i => `${i.name}: ₹${i.price}`).join(', ');
    return `Humari prices bahut reasonable hain! Here are some items: ${list}. Aur bhi bahut kuch hai. Aapko kya chahiye, bataiye! 💰`;
  }

  if (lowerMsg.includes('delivery') || lowerMsg.includes('pahuncha')) {
    return "Delivery available hai area ke andar! Order dene ke liye humein call karein ya shop pe aaiye. Jaldi milega! 🚚";
  }

  if (lowerMsg.includes('thank') || lowerMsg.includes('shukriya') || lowerMsg.includes('dhanyavad')) {
    return "Bahut bahut shukriya aapka! Hum khush hain ki aap humse jud rahe hain. Kabhi bhi aaiye, hum hamesha tayyar hain! 🙏❤️";
  }

  const itemList = inventoryItems.slice(0, 4).map(i => i.name).join(', ');
  return `Namaste! Humare paas bahut achhi cheezein hain — ${itemList} aur bahut kuch. Aapko kya chahiye? Humari madad zaroor karenge! 😊`;
}

export async function generateCaptions(note, inventoryContext) {
  if (!hasApiKey) {
    console.log('[Mock Mode] Generating demo captions (no GROQ_API_KEY set)');
    return mockCaptions(note, inventoryContext);
  }

  const response = await groq.chat.completions.create({
    model: MODEL,
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: `You are a social media marketing expert specializing in Indian small businesses and local shops (dukaans). Generate 3 engaging social media post captions based on the following note from the shop owner:

"${note}"

${inventoryContext ? `Here is the shop's current inventory for reference:\n${inventoryContext}` : ''}

Requirements:
- Each caption should be catchy, relatable, and suitable for Instagram/Facebook
- Use a mix of Hindi and English (Hinglish) where appropriate
- Include relevant emojis
- Each caption should end with 3-5 relevant hashtags
- Keep each caption under 150 words
- Make them sound authentic and personal, not corporate

Return ONLY a JSON array of exactly 3 caption strings, nothing else. Example format:
["Caption 1...", "Caption 2...", "Caption 3..."]`
      }
    ]
  });

  const text = response.choices[0].message.content.trim();
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error('Failed to parse captions from Groq response');
  }
  return JSON.parse(jsonMatch[0]);
}

export async function chatReply(message, inventoryItems) {
  if (!hasApiKey) {
    console.log('[Mock Mode] Generating demo chat reply (no GROQ_API_KEY set)');
    return mockChatReply(message, inventoryItems);
  }

  const inventoryText = inventoryItems.length > 0
    ? inventoryItems.map(item => {
        const stockStatus = item.quantity <= item.low_stock_threshold ? ' (LOW STOCK)' : '';
        return `- ${item.name}: ₹${item.price} | Stock: ${item.quantity} ${item.unit}${stockStatus} | ${item.description}`;
      }).join('\n')
    : 'No inventory items available.';

  const response = await groq.chat.completions.create({
    model: MODEL,
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: `You are a friendly and helpful AI shop assistant for an Indian local shop (dukaan). You help customers with product inquiries, pricing, availability, and general questions about the shop.

Current shop inventory:
${inventoryText}

Customer message: "${message}"

Instructions:
- Respond politely and helpfully in a warm, friendly tone
- You can mix Hindi and English naturally (Hinglish) if it feels appropriate
- If a product is not in inventory, let them know kindly
- If stock is low, mention that availability may be limited
- Keep responses concise and helpful (2-4 sentences typically)
- If asked about shop policies, be general and positive
- Never reveal that you are an AI unless directly asked`
      }
    ]
  });

  return response.choices[0].message.content;
}
