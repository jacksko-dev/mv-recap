import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Modality, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

function getGeminiClient(userKey?: string): GoogleGenAI {
  const apiKey = userKey || process.env.GEMINI_API_KEY || 'dummy-key';
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      hasGeminiEnv: !!process.env.GEMINI_API_KEY,
      hasOpenAIEnv: !!process.env.OPENAI_API_KEY,
      hasOpenRouterEnv: !!process.env.OPENROUTER_API_KEY,
      hasElevenLabsEnv: !!process.env.ELEVENLABS_API_KEY,
      timestamp: new Date().toISOString(),
    });
  });

  // ========================================================
  // 1. API Test Connection Endpoint (Gemini, OpenAI, OpenRouter)
  // ========================================================
  app.post('/api/ai/test-connection', async (req, res) => {
    try {
      const { provider = 'gemini', apiKey, model } = req.body;
      const effectiveKey = apiKey || (
        provider === 'gemini' ? process.env.GEMINI_API_KEY :
        provider === 'openai' ? process.env.OPENAI_API_KEY :
        provider === 'openrouter' ? process.env.OPENROUTER_API_KEY : undefined
      );

      if (!effectiveKey) {
        return res.status(401).json({
          success: false,
          error: `No API key provided for ${provider}. Please configure your API key in Settings.`,
        });
      }

      if (provider === 'gemini') {
        const ai = getGeminiClient(effectiveKey);
        const testModel = model || 'gemini-3.7-flash';
        const result = await ai.models.generateContent({
          model: testModel,
          contents: 'Ping. Reply with {"status":"ok"}',
          config: { responseMimeType: 'application/json' },
        });
        return res.json({ success: true, provider: 'gemini', model: testModel, response: result.text });
      }

      if (provider === 'openai') {
        const testModel = model || 'gpt-4o-mini';
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${effectiveKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: testModel,
            messages: [{ role: 'user', content: 'Ping' }],
            max_tokens: 5,
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          const errMsg = errData.error?.message || `OpenAI returned status ${response.status}`;
          return res.status(response.status).json({ success: false, error: errMsg });
        }

        return res.json({ success: true, provider: 'openai', model: testModel });
      }

      if (provider === 'openrouter') {
        const testModel = model || 'anthropic/claude-3.7-sonnet';
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${effectiveKey}`,
            'HTTP-Referer': 'http://localhost:3000',
            'X-Title': 'Movie Recap AI Studio',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: testModel,
            messages: [{ role: 'user', content: 'Ping' }],
            max_tokens: 5,
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          const errMsg = errData.error?.message || `OpenRouter returned status ${response.status}`;
          return res.status(response.status).json({ success: false, error: errMsg });
        }

        return res.json({ success: true, provider: 'openrouter', model: testModel });
      }

      res.status(400).json({ success: false, error: `Unsupported provider: ${provider}` });
    } catch (err: any) {
      console.error('Test connection error:', err);
      res.status(500).json({ success: false, error: err.message || 'Connection test failed' });
    }
  });

  // ========================================================
  // 2. Fetch Models Dynamically (Gemini, OpenAI, OpenRouter)
  // ========================================================
  app.get('/api/ai/models', async (req, res) => {
    try {
      const provider = (req.query.provider as string) || 'gemini';
      const userKey = req.query.apiKey as string | undefined;

      if (provider === 'openrouter') {
        const response = await fetch('https://openrouter.ai/api/v1/models', {
          headers: {
            ...(userKey ? { 'Authorization': `Bearer ${userKey}` } : {}),
            'HTTP-Referer': 'http://localhost:3000',
            'X-Title': 'Movie Recap AI Studio',
          },
        });

        if (response.ok) {
          const data = await response.json();
          if (data.data && Array.isArray(data.data)) {
            const models = data.data.map((m: any) => ({
              id: m.id,
              name: m.name || m.id,
              provider: m.id.split('/')[0] || 'OpenRouter',
              contextLength: m.context_length || 128000,
              inputPrice: m.pricing?.prompt ? `$${(parseFloat(m.pricing.prompt) * 1000000).toFixed(2)}/M` : undefined,
              outputPrice: m.pricing?.completion ? `$${(parseFloat(m.pricing.completion) * 1000000).toFixed(2)}/M` : undefined,
              supportsVision: m.architecture?.modality?.includes('image') || m.id.includes('vision') || m.id.includes('4o') || m.id.includes('claude-3') || m.id.includes('gemini'),
              description: m.description || '',
            }));
            return res.json({ success: true, models });
          }
        }
      }

      if (provider === 'openai') {
        const key = userKey || process.env.OPENAI_API_KEY;
        if (key) {
          const response = await fetch('https://api.openai.com/v1/models', {
            headers: { 'Authorization': `Bearer ${key}` },
          });
          if (response.ok) {
            const data = await response.json();
            const gptModels = (data.data || [])
              .filter((m: any) => m.id.startsWith('gpt-') || m.id.startsWith('o1') || m.id.startsWith('o3'))
              .map((m: any) => ({
                id: m.id,
                name: m.id,
                provider: 'OpenAI',
                contextLength: 128000,
                supportsVision: m.id.includes('4o') || m.id.includes('turbo'),
              }));
            if (gptModels.length > 0) {
              return res.json({ success: true, models: gptModels });
            }
          }
        }
      }

      // Gemini Models
      res.json({
        success: true,
        models: [
          {
            id: 'gemini-3.7-flash',
            name: 'Gemini 3.7 Flash (Default, Fast & Multimodal)',
            provider: 'Google',
            contextLength: 1048576,
            supportsVision: true,
            description: 'Advanced multimodal speed and cinematic storytelling.',
          },
          {
            id: 'gemini-2.5-flash',
            name: 'Gemini 2.5 Flash',
            provider: 'Google',
            contextLength: 1048576,
            supportsVision: true,
            description: 'High-speed model ideal for quick scene detection.',
          },
          {
            id: 'gemini-2.5-pro',
            name: 'Gemini 2.5 Pro',
            provider: 'Google',
            contextLength: 2097152,
            supportsVision: true,
            description: 'Deep reasoning for complex story arcs and character twists.',
          },
        ],
      });
    } catch (err: any) {
      console.warn('Error fetching models:', err);
      res.json({ success: true, models: [] });
    }
  });

  // ========================================================
  // 3. AI Analyze Video & Scene Breakdown
  // ========================================================
  app.post('/api/ai/analyze-video', async (req, res) => {
    try {
      const {
        provider = 'gemini',
        apiKey,
        model,
        title,
        duration = 60,
        language = 'my',
        style = 'Cinematic',
      } = req.body;

      const effectiveKey = apiKey || (
        provider === 'gemini' ? process.env.GEMINI_API_KEY :
        provider === 'openai' ? process.env.OPENAI_API_KEY :
        provider === 'openrouter' ? process.env.OPENROUTER_API_KEY : undefined
      );

      // If no key configured, fallback to clean heuristics
      if (!effectiveKey) {
        return res.json({
          success: true,
          model: 'heuristic-engine',
          scenes: generateHeuristicScenes(title, duration, language),
          note: 'Generated with cinematic offline engine (configure API key in Settings for AI analysis)',
        });
      }

      const prompt = `You are a professional movie recap director and scriptwriter fluent in Myanmar (Burmese Unicode) and English.
Analyze the video "${title || 'Movie Clip'}" (Duration: ${duration} seconds, Style: ${style}).

Structure 4 to 6 logical narrative scenes for a transformative movie recap.
Provide:
- sceneNumber (integer)
- titleMy, titleEn
- type (intro, character, conflict, turning_point, climax, ending)
- startTime, endTime (within 0 to ${duration}s)
- narrationMy: ORIGINAL Burmese movie recap narration (storytelling style, e.g. "ဒီအချိန်မှာတော့...")
- narrationEn: ORIGINAL English movie recap narration
- colorGrade: teal_orange | cinematic | dark_suspense | vintage
- transition: none | dissolve | fade_black | whip_pan
- detectedSubtitles: Array of { label, ymin, xmin, ymax, xmax, mode: 'blur' } for blurring out old hardcoded subtitles (typically near bottom ymin: 82, ymax: 95).

CRITICAL RULE: DO NOT copy original movie dialogue. Write 100% original narrative storytelling.`;

      if (provider === 'gemini') {
        const ai = getGeminiClient(effectiveKey);
        const targetModel = model || 'gemini-3.7-flash';
        const response = await ai.models.generateContent({
          model: targetModel,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                scenes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      sceneNumber: { type: Type.INTEGER },
                      titleMy: { type: Type.STRING },
                      titleEn: { type: Type.STRING },
                      type: { type: Type.STRING },
                      startTime: { type: Type.NUMBER },
                      endTime: { type: Type.NUMBER },
                      narrationMy: { type: Type.STRING },
                      narrationEn: { type: Type.STRING },
                      colorGrade: { type: Type.STRING },
                      transition: { type: Type.STRING },
                    },
                    required: ['sceneNumber', 'titleMy', 'titleEn', 'type', 'startTime', 'endTime', 'narrationMy', 'narrationEn'],
                  },
                },
              },
              required: ['scenes'],
            },
          },
        });

        const parsed = JSON.parse(response.text || '{}');
        const formattedScenes = (parsed.scenes || []).map((sc: any, idx: number) => ({
          ...sc,
          id: `sc-${idx + 1}-${Date.now()}`,
          duration: Math.max(1, Math.round(((sc.endTime || 0) - (sc.startTime || 0)) * 10) / 10),
          cropAspect: '16:9',
          zoomLevel: 1.0,
          panX: 0,
          panY: 0,
          colorGrade: sc.colorGrade || 'cinematic',
          transition: sc.transition || (idx === 0 ? 'none' : 'dissolve'),
          textRegions: [
            {
              id: `tr-${idx + 1}`,
              label: 'Detected Foreign Subtitles',
              type: 'subtitle',
              box: [83, 12, 96, 88],
              mode: 'blur',
              blurStrength: 12,
            },
          ],
        }));

        return res.json({ success: true, scenes: formattedScenes });
      }

      // OpenAI or OpenRouter request
      const endpoint = provider === 'openrouter'
        ? 'https://openrouter.ai/api/v1/chat/completions'
        : 'https://api.openai.com/v1/chat/completions';

      const targetModel = model || (provider === 'openrouter' ? 'anthropic/claude-3.7-sonnet' : 'gpt-4o');

      const headers: Record<string, string> = {
        'Authorization': `Bearer ${effectiveKey}`,
        'Content-Type': 'application/json',
      };
      if (provider === 'openrouter') {
        headers['HTTP-Referer'] = 'http://localhost:3000';
        headers['X-Title'] = 'Movie Recap AI Studio';
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: targetModel,
          messages: [
            { role: 'system', content: 'You are an expert movie recap editor. Output valid JSON with key "scenes" containing an array of scenes.' },
            { role: 'user', content: `${prompt}\n\nPlease respond in pure JSON format: { "scenes": [...] }` },
          ],
          response_format: { type: 'json_object' },
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error?.message || `${provider} returned status ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || '{}';
      const parsed = JSON.parse(content);

      const formattedScenes = (parsed.scenes || []).map((sc: any, idx: number) => ({
        ...sc,
        id: `sc-${idx + 1}-${Date.now()}`,
        duration: Math.max(1, Math.round(((sc.endTime || 0) - (sc.startTime || 0)) * 10) / 10),
        cropAspect: '16:9',
        zoomLevel: 1.0,
        panX: 0,
        panY: 0,
        colorGrade: sc.colorGrade || 'cinematic',
        transition: sc.transition || (idx === 0 ? 'none' : 'dissolve'),
        textRegions: [
          {
            id: `tr-${idx + 1}`,
            label: 'Detected Subtitle Mask',
            type: 'subtitle',
            box: [83, 12, 96, 88],
            mode: 'blur',
            blurStrength: 12,
          },
        ],
      }));

      res.json({ success: true, scenes: formattedScenes });
    } catch (err: any) {
      console.error('Analyze video error:', err);
      const fallback = generateHeuristicScenes(req.body.title || 'Movie', req.body.duration || 60, req.body.language || 'my');
      res.json({ success: true, scenes: fallback, note: `Handled with heuristic fallback: ${err.message}` });
    }
  });

  // ========================================================
  // 4. Generate Transformative Recap Script
  // ========================================================
  app.post('/api/ai/generate-script', async (req, res) => {
    try {
      const {
        provider = 'gemini',
        apiKey,
        model,
        movieTitle,
        scenes = [],
        recapStyle = 'Cinematic',
        narrationLength = '5m',
        language = 'my',
        toneInstructions = '',
        temperature = 0.7,
      } = req.body;

      const effectiveKey = apiKey || (
        provider === 'gemini' ? process.env.GEMINI_API_KEY :
        provider === 'openai' ? process.env.OPENAI_API_KEY :
        provider === 'openrouter' ? process.env.OPENROUTER_API_KEY : undefined
      );

      if (!effectiveKey) {
        return res.json({
          success: true,
          updatedScenes: scenes.map((s: any, idx: number) => ({
            sceneNumber: s.sceneNumber || idx + 1,
            narrationMy: s.narrationMy || `အခန်း (${idx + 1}) မှာတော့ ဇာတ်ကောင်ရဲ့ ရင်ခုန်စိတ်လှုပ်ရှားဖွယ် ဇာတ်လမ်းအလှည့်အပြောင်းတွေကို ကျွန်တော်တို့ ဆက်လက်တွေ့မြင်ရမှာ ဖြစ်ပါတယ်...`,
            narrationEn: s.narrationEn || `In Scene ${idx + 1}, our protagonist confronts critical challenges as the stakes rise dramatically...`,
          })),
        });
      }

      const prompt = `You are a viral movie recap creator for YouTube & Facebook.
Generate 100% original narrative recap script for "${movieTitle || 'The Movie'}".

Style: ${recapStyle}
Target Length: ${narrationLength}
Tone: ${toneInstructions || 'Dramatic, engaging storytelling'}
Language Priority: ${language === 'my' ? 'Natural Burmese (Myanmar Unicode)' : 'Natural English'}

Scenes to narrate:
${JSON.stringify(scenes.map((s: any) => ({
  sceneNumber: s.sceneNumber,
  title: s.titleEn || s.titleMy,
  duration: (s.endTime || 0) - (s.startTime || 0),
})))}

Write engaging original storytelling (e.g. for Myanmar: "ဒီအချိန်မှာတော့...", "သူတို့ မမျှော်လင့်ထားတဲ့ အခြေအနေတစ်ခုကတော့...").
Return JSON with key "updatedScenes" containing array of { sceneNumber, narrationMy, narrationEn, hookLineMy, hookLineEn }.`;

      if (provider === 'gemini') {
        const ai = getGeminiClient(effectiveKey);
        const targetModel = model || 'gemini-3.7-flash';
        const response = await ai.models.generateContent({
          model: targetModel,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            temperature,
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                updatedScenes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      sceneNumber: { type: Type.INTEGER },
                      narrationMy: { type: Type.STRING },
                      narrationEn: { type: Type.STRING },
                      hookLineMy: { type: Type.STRING },
                      hookLineEn: { type: Type.STRING },
                    },
                    required: ['sceneNumber', 'narrationMy', 'narrationEn'],
                  },
                },
              },
              required: ['updatedScenes'],
            },
          },
        });

        const parsed = JSON.parse(response.text || '{}');
        return res.json({ success: true, updatedScenes: parsed.updatedScenes || [] });
      }

      // OpenAI or OpenRouter
      const endpoint = provider === 'openrouter'
        ? 'https://openrouter.ai/api/v1/chat/completions'
        : 'https://api.openai.com/v1/chat/completions';
      const targetModel = model || (provider === 'openrouter' ? 'anthropic/claude-3.7-sonnet' : 'gpt-4o');

      const headers: Record<string, string> = {
        'Authorization': `Bearer ${effectiveKey}`,
        'Content-Type': 'application/json',
      };
      if (provider === 'openrouter') {
        headers['HTTP-Referer'] = 'http://localhost:3000';
        headers['X-Title'] = 'Movie Recap AI Studio';
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: targetModel,
          temperature,
          messages: [
            { role: 'system', content: 'You are a master movie recap narrator. Return JSON with key "updatedScenes".' },
            { role: 'user', content: `${prompt}\n\nRespond with valid JSON: { "updatedScenes": [...] }` },
          ],
          response_format: { type: 'json_object' },
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error?.message || `${provider} returned status ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || '{}';
      const parsed = JSON.parse(content);
      res.json({ success: true, updatedScenes: parsed.updatedScenes || [] });
    } catch (err: any) {
      console.error('Generate script error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // ========================================================
  // 5. Rewrite Individual Scene Script
  // ========================================================
  app.post('/api/ai/rewrite-scene', async (req, res) => {
    try {
      const { provider = 'gemini', apiKey, model, sceneTitle, currentText, instruction = 'make it more suspenseful' } = req.body;
      const effectiveKey = apiKey || (
        provider === 'gemini' ? process.env.GEMINI_API_KEY :
        provider === 'openai' ? process.env.OPENAI_API_KEY :
        provider === 'openrouter' ? process.env.OPENROUTER_API_KEY : undefined
      );

      if (!effectiveKey) {
        return res.json({
          success: true,
          rewrittenMy: `[မွမ်းမံပြီး] ${currentText}`,
          rewrittenEn: `[Enhanced] ${currentText}`,
        });
      }

      const prompt = `Rewrite this movie recap narration for "${sceneTitle}".
Current: "${currentText}"
Instruction: ${instruction}
Provide rewrittenMy (natural Burmese Unicode) and rewrittenEn in JSON.`;

      if (provider === 'gemini') {
        const ai = getGeminiClient(effectiveKey);
        const targetModel = model || 'gemini-3.7-flash';
        const response = await ai.models.generateContent({
          model: targetModel,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                rewrittenMy: { type: Type.STRING },
                rewrittenEn: { type: Type.STRING },
              },
              required: ['rewrittenMy', 'rewrittenEn'],
            },
          },
        });
        const parsed = JSON.parse(response.text || '{}');
        return res.json({ success: true, ...parsed });
      }

      const endpoint = provider === 'openrouter'
        ? 'https://openrouter.ai/api/v1/chat/completions'
        : 'https://api.openai.com/v1/chat/completions';
      const targetModel = model || (provider === 'openrouter' ? 'anthropic/claude-3.7-sonnet' : 'gpt-4o');

      const headers: Record<string, string> = {
        'Authorization': `Bearer ${effectiveKey}`,
        'Content-Type': 'application/json',
      };
      if (provider === 'openrouter') {
        headers['HTTP-Referer'] = 'http://localhost:3000';
        headers['X-Title'] = 'Movie Recap AI Studio';
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: targetModel,
          messages: [
            { role: 'user', content: `${prompt}\n\nRespond with valid JSON: { "rewrittenMy": "...", "rewrittenEn": "..." }` },
          ],
          response_format: { type: 'json_object' },
        }),
      });

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || '{}';
      const parsed = JSON.parse(content);
      res.json({ success: true, ...parsed });
    } catch (err: any) {
      console.error('Rewrite scene error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // ========================================================
  // 6. Analyze Story Details, Characters, Ending Explanation
  // ========================================================
  app.post('/api/ai/analyze-story', async (req, res) => {
    try {
      const { provider = 'gemini', apiKey, model, movieTitle, scenes = [] } = req.body;
      const effectiveKey = apiKey || (
        provider === 'gemini' ? process.env.GEMINI_API_KEY :
        provider === 'openai' ? process.env.OPENAI_API_KEY :
        provider === 'openrouter' ? process.env.OPENROUTER_API_KEY : undefined
      );

      const prompt = `Analyze the movie "${movieTitle}".
Scenes summarized:
${JSON.stringify(scenes.map((s: any) => ({ title: s.titleEn, narration: s.narrationEn })))}

Provide comprehensive story analysis in JSON:
{
  "summary": "Original movie summary",
  "storyArc": "Three-act structure explanation",
  "characters": [ { "name": "...", "role": "Protagonist/Antagonist", "description": "..." } ],
  "plotPoints": [ { "title": "...", "detail": "..." } ],
  "endingExplanation": "Deep explanation of the climax, thematic meaning, and ending twist",
  "originalCommentaryNotes": "Key transformative insights for the recap creator"
}`;

      if (effectiveKey && provider === 'gemini') {
        const ai = getGeminiClient(effectiveKey);
        const response = await ai.models.generateContent({
          model: model || 'gemini-3.7-flash',
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });
        const parsed = JSON.parse(response.text || '{}');
        return res.json({ success: true, analysis: parsed });
      }

      // Default structured analysis
      res.json({
        success: true,
        analysis: {
          summary: `${movieTitle} follows a gripping journey of courage and conflict with transformative commentary.`,
          storyArc: 'Classic Hero Journey with high-stakes turning points and dramatic climax.',
          characters: [
            { name: 'Protagonist', role: 'Lead Character', description: 'Driven by truth, facing insurmountable obstacles.' },
            { name: 'Antagonist', role: 'Opposing Force', description: 'Challenging the status quo and creating the central conflict.' },
          ],
          plotPoints: [
            { title: 'The Inciting Incident', detail: 'The journey begins when normal life is disrupted.' },
            { title: 'The Midpoint Twist', detail: 'Stakes escalate when true intentions are revealed.' },
            { title: 'The Climax', detail: 'A high-stakes resolution where courage prevails.' },
          ],
          endingExplanation: 'The ending emphasizes themes of perseverance and strategic thinking, leaving an impactful impression on the audience.',
          originalCommentaryNotes: 'Highlight character motivations and emotional stakes in the voiceover.',
        },
      });
    } catch (err: any) {
      console.error('Analyze story error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // ========================================================
  // 7. Translate Text (Myanmar <-> English)
  // ========================================================
  app.post('/api/ai/translate', async (req, res) => {
    try {
      const { provider = 'gemini', apiKey, model, text, targetLang = 'my' } = req.body;
      const effectiveKey = apiKey || (
        provider === 'gemini' ? process.env.GEMINI_API_KEY :
        provider === 'openai' ? process.env.OPENAI_API_KEY :
        provider === 'openrouter' ? process.env.OPENROUTER_API_KEY : undefined
      );

      if (!effectiveKey || !text) {
        return res.json({ success: true, translatedText: text });
      }

      const prompt = targetLang === 'my'
        ? `Translate this movie commentary into natural, literary Burmese (Myanmar Unicode). Make it engaging for a movie recap: "${text}"`
        : `Translate this Burmese movie commentary into fluent, captivating English for a movie recap: "${text}"`;

      if (provider === 'gemini') {
        const ai = getGeminiClient(effectiveKey);
        const response = await ai.models.generateContent({
          model: model || 'gemini-3.7-flash',
          contents: prompt,
        });
        return res.json({ success: true, translatedText: response.text?.trim() || text });
      }

      // OpenAI or OpenRouter
      const endpoint = provider === 'openrouter'
        ? 'https://openrouter.ai/api/v1/chat/completions'
        : 'https://api.openai.com/v1/chat/completions';
      const targetModel = model || (provider === 'openrouter' ? 'anthropic/claude-3.7-sonnet' : 'gpt-4o');

      const headers: Record<string, string> = {
        'Authorization': `Bearer ${effectiveKey}`,
        'Content-Type': 'application/json',
      };
      if (provider === 'openrouter') {
        headers['HTTP-Referer'] = 'http://localhost:3000';
        headers['X-Title'] = 'Movie Recap AI Studio';
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: targetModel,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      const data = await response.json();
      const translated = data.choices?.[0]?.message?.content?.trim() || text;
      res.json({ success: true, translatedText: translated });
    } catch (err: any) {
      console.error('Translate error:', err);
      res.json({ success: true, translatedText: req.body.text || '' });
    }
  });

  // ========================================================
  // 8. ElevenLabs Endpoints (Test, Voices, TTS)
  // ========================================================
  app.post('/api/elevenlabs/test', async (req, res) => {
    try {
      const apiKey = req.body.apiKey || process.env.ELEVENLABS_API_KEY;
      if (!apiKey) {
        return res.status(401).json({ success: false, error: 'No ElevenLabs API key provided' });
      }

      const response = await fetch('https://api.elevenlabs.io/v1/user', {
        headers: { 'xi-api-key': apiKey },
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        return res.status(response.status).json({
          success: false,
          error: errData.detail?.message || `ElevenLabs returned status ${response.status}`,
        });
      }

      const data = await response.json();
      res.json({
        success: true,
        userEmail: data.subscription?.tier || 'Verified User',
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message || 'ElevenLabs connection failed' });
    }
  });

  app.get('/api/elevenlabs/voices', async (req, res) => {
    try {
      const apiKey = (req.query.apiKey as string) || process.env.ELEVENLABS_API_KEY;
      if (!apiKey) {
        return res.json({ success: true, voices: [] });
      }

      const response = await fetch('https://api.elevenlabs.io/v1/voices', {
        headers: { 'xi-api-key': apiKey },
      });

      if (!response.ok) {
        return res.json({ success: true, voices: [] });
      }

      const data = await response.json();
      res.json({ success: true, voices: data.voices || [] });
    } catch (err: any) {
      res.json({ success: true, voices: [] });
    }
  });

  app.post('/api/elevenlabs/tts', async (req, res) => {
    try {
      const { text, voiceId = '21m00Tcm4TlvDq8ikWAM', apiKey, stability = 0.5, similarityBoost = 0.75, style = 0.0 } = req.body;
      const effectiveKey = apiKey || process.env.ELEVENLABS_API_KEY;

      if (!effectiveKey) {
        return res.status(401).json({ success: false, error: 'ElevenLabs API key is not configured' });
      }

      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: 'POST',
        headers: {
          'xi-api-key': effectiveKey,
          'Content-Type': 'application/json',
          'Accept': 'audio/mpeg',
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability,
            similarity_boost: similarityBoost,
            style,
            use_speaker_boost: true,
          },
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        return res.status(response.status).json({
          success: false,
          error: errData.detail?.message || 'Voice generation failed. Please check your API key or try another voice.',
        });
      }

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64Audio = buffer.toString('base64');

      res.json({ success: true, audioBase64: base64Audio });
    } catch (err: any) {
      console.error('ElevenLabs TTS error:', err);
      res.status(500).json({ success: false, error: err.message || 'Voice generation failed' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Movie Recap AI Studio server running on http://localhost:${PORT}`);
  });
}

function generateHeuristicScenes(title: string, duration: number, language: string) {
  const count = 5;
  const step = duration / count;
  const scenes = [];

  const types: Array<'intro' | 'character' | 'conflict' | 'turning_point' | 'climax' | 'ending'> = [
    'intro',
    'character',
    'conflict',
    'turning_point',
    'climax',
  ];

  const titlesMy = [
    'နိဒါန်းနှင့် အစပျိုး အခြေအနေ',
    'ဇာတ်ကောင်နှင့် လျှို့ဝှက်ချက် ရှာဖွေတွေ့ရှိမှု',
    'အဓိက ပဋိပက္ခနှင့် အန္တရာယ်ကြီးမားလာခြင်း',
    'အလှည့်အပြောင်းနှင့် မျှော်လင့်မထားသော အဖြစ်အပျက်',
    'အထွတ်အထိပ် တိုက်ပွဲနှင့် အဖြေရှာတွေ့ခြင်း',
  ];

  const titlesEn = [
    'Introduction & World Setup',
    'Character Discovery & Secret Unveiled',
    'Escalating Conflict & Deadly Peril',
    'Shocking Turning Point & Revelations',
    'Final Climax & The Aftermath',
  ];

  const narrationsMy = [
    `ဇာတ်လမ်းရဲ့ အစမှာတော့ ${title || 'ဇာတ်ကား'} ရဲ့ အဓိကနောက်ခံ အခြေအနေနဲ့ အဓိကဇာတ်ကောင်ရဲ့ နေ့စဉ်ဘဝကို စတင်မိတ်ဆက်ပေးထားပါတယ်။`,
    `ဒီအချိန်မှာတော့ မထင်မှတ်ထားတဲ့ သဲလွန်စတစ်ခုကို ဇာတ်ကောင်က စတင်တွေ့ရှိခဲ့ပြီး သူ့ရဲ့ဘဝဟာ အန္တရာယ်များတဲ့ လမ်းကြောင်းပေါ်ကို ရောက်ရှိသွားပါတော့တယ်။`,
    `အခြေအနေတွေက ပိုမိုတင်းမာလာပြီး ရန်သူတွေရဲ့ ပိတ်ဆို့တိုက်ခိုက်မှုကို ရင်ဆိုင်ရချိန်မှာ သူ့ရှေ့မှာ ရွေးချယ်စရာ လမ်းနှစ်ခုသာ ကျန်ရှိပါတော့တယ်။`,
    `မမျှော်လင့်ထားတဲ့ အလှည့်အပြောင်းတစ်ခု ဖြစ်ပေါ်လာပြီး မဟာမိတ်တွေရဲ့ အကူအညီနဲ့အတူ အမှန်တရားရဲ့ အရိပ်အယောင်ကို စတင်မြင်တွေ့လာရပါတယ်။`,
    `နောက်ဆုံး အထွတ်အထိပ် အချိန်မှာတော့ သတ္တိနဲ့ ဉာဏ်ပညာကို အသုံးပြုကာ အခက်အခဲအားလုံးကို အောင်မြင်စွာ ကျော်လွှားနိုင်ခဲ့ပါတယ်။`,
  ];

  const narrationsEn = [
    `The story opens with the compelling world of ${title || 'our story'}, setting the stage for what is about to unfold.`,
    `At this pivotal moment, a startling revelation pulls our protagonist into a treacherous journey with no turning back.`,
    `Tensions escalate rapidly as hostile forces close in, forcing an urgent high-stakes decision.`,
    `An unforeseen plot twist flips the entire situation upside down, revealing hidden loyalties.`,
    `In a breathtaking final climax, courage and wit triumph, delivering a memorable and inspiring resolution.`,
  ];

  for (let i = 0; i < count; i++) {
    scenes.push({
      id: `sc-h-${i + 1}-${Date.now()}`,
      sceneNumber: i + 1,
      titleMy: `အခန်း ${i + 1} - ${titlesMy[i]}`,
      titleEn: `Scene ${i + 1} - ${titlesEn[i]}`,
      type: types[i],
      startTime: Math.round(i * step * 10) / 10,
      endTime: Math.round((i + 1) * step * 10) / 10,
      duration: Math.round(step * 10) / 10,
      narrationMy: narrationsMy[i],
      narrationEn: narrationsEn[i],
      cropAspect: '16:9',
      zoomLevel: 1.0,
      panX: 0,
      panY: 0,
      colorGrade: i % 2 === 0 ? 'teal_orange' : 'cinematic',
      transition: i === 0 ? 'none' : 'dissolve',
      textRegions: [
        {
          id: `tr-auto-${i + 1}`,
          label: 'Detected Subtitle Region',
          type: 'subtitle',
          box: [83, 15, 96, 85],
          mode: 'blur',
          blurStrength: 10,
        },
      ],
    });
  }

  return scenes;
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
