const fetch = require('node-fetch');

// POST /api/ai/chat
const aiChat = async (req, res) => {
  try {
    const { message } = req.body;
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.SITE_URL || 'https://urbanza.example.com',
        'X-Title': 'Urbanza'
      },
      body: JSON.stringify({
        model: 'google/gemini-2.0-flash-exp:free',
        messages: [{
          role: 'user',
          content: `You are Urbanza, an AI civic assistant for Coimbatore Smart City Portal. Help citizens with complaints, civic procedures, and government services. User: ${message}`
        }]
      })
    });

    const data = await response.json();
    res.json({ reply: data.choices[0].message.content });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { aiChat };
