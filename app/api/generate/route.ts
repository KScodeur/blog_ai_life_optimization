import { NextResponse } from "next/server";
import { OpenAI } from "openai";

export async function POST(request: Request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OpenAI API Key is not configured. Please set OPENAI_API_KEY in your env settings." },
        { status: 500 }
      );
    }

    const { prompt, keywords, wordCount, model, tone, categoryName } = await request.json();

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt topic is required." },
        { status: 400 }
      );
    }

    const openai = new OpenAI({
      apiKey,
    });

    const systemPrompt = `You are a professional SEO copywriter and expert life optimization engineer.
Your task is to generate a comprehensive, highly actionable, search-engine-optimized blog article based on the user's topic request, target keywords, and category.

You MUST respond ONLY with a valid JSON object matching the following structure:
{
  "title": "A catchy, SEO-optimized headline (50-60 chars)",
  "slug": "url-safe-slug-path-derived-from-title",
  "meta_description": "Compelling meta description summarizing the post for Google search results (120-160 chars)",
  "content": "Rich markdown content. Write at least ${wordCount || 800} words. Use ## for H2 subheaders, ### for H3 sections, and > for blockquotes. Embed the keywords naturally. Do NOT repeat the main H1 title. Organize with clear lists, bullet points, and bold key highlights. Keep the tone ${tone || "actionable"}.",
  "faq": [
    {
      "question": "A common question searchers ask about this topic",
      "answer": "A clear, direct answer to the question (60-90 words)"
    }
  ],
  "seo_keywords": ["keyword1", "keyword2", "keyword3"]
}

Do not include any markdown backticks wrapper (like \`\`\`json) or conversational preamble in your output. Return only the raw JSON.`;

    const userPrompt = `
Topic Prompt: ${prompt}
Focus Keywords: ${keywords || "None specified"}
Target Category: ${categoryName || "AI Optimization"}
Writing Tone: ${tone || "actionable"}
Target Word Count: ${wordCount || 800} words
`;

    const response = await openai.chat.completions.create({
      model: model || "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.7,
      response_format: { type: "json_object" }
    });

    const resultText = response.choices[0].message.content || "{}";
    const article = JSON.parse(resultText);

    return NextResponse.json({ article });
  } catch (err: any) {
    console.error("OpenAI Generation API Error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to contact OpenAI API" },
      { status: 500 }
    );
  }
}
