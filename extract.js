export default async function handler(req, res) {
  // Sirf POST requests allow karein
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { videoId } = req.body;
  if (!videoId) {
    return res.status(400).json({ error: 'Video ID is required' });
  }

  // Vercel Dashboard mein ANTHROPIC_API_KEY set karna zaroori hai
  const API_KEY = process.env.ANTHROPIC_API_KEY;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-3-haiku-20240307", // Fast aur sasta model
        max_tokens: 1000,
        messages: [{
          role: "user",
          content: `Extract details for YouTube video ID ${videoId}. Return ONLY a raw JSON object (no markdown):
          {
            "title": "video title",
            "channel": "channel name",
            "uploadDate": "ISO date",
            "description": "full description",
            "tags": ["tag1", "tag2"],
            "hashtags": ["#tag1", "#tag2"],
            "duration": "MM:SS",
            "views": "number",
            "thumbnail": "https://img.youtube.com/vi/${videoId}/hqdefault.jpg"
          }`
        }]
      })
    });

    const data = await response.json();
    
    // AI ka response parse karke frontend ko bhejein
    const content = data.content[0].text;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const videoData = JSON.parse(jsonMatch[0]);

    res.status(200).json(videoData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to extract video details" });
  }
}