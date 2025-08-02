
import { GoogleGenAI } from "@google/genai";

// Vercelにこの関数をEdge Functionとして実行するよう指示
export const config = {
  runtime: 'edge',
};

const API_KEY = process.env.API_KEY;

export default async function handler(request: Request) {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'POSTメソッドを使用してください。' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!API_KEY) {
    return new Response(JSON.stringify({ error: 'APIキーがサーバーに設定されていません。' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  
  let longDescription: string;
  try {
    const body = await request.json();
    longDescription = body.longDescription;
    if (!longDescription || typeof longDescription !== 'string' || longDescription.trim() === '') {
       throw new Error("Invalid 'longDescription' in request body");
    }
  } catch (error) {
    return new Response(JSON.stringify({ error: '無効なリクエストボディです。' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const model = "gemini-2.5-flash";

  const prompt = `以下の文章を、ファイル名に適した、簡潔で、小文字で、ハイフン区切りの文字列に変換してください。ファイル拡張子は含めないでください。\n\n原文: "${longDescription}"`;

  const systemInstruction = `あなたは、簡潔でクリーンなファイル名を作成する専門家です。ユーザーの入力テキストを、短く、説明的で、小文字で、ハイフン区切りの文字列に変換することがあなたの仕事です。
ルール:
- 出力は小文字でなければなりません。
- 単語の区切り文字としてハイフン(-)を使用してください。
- 特殊文字、句読点、日本語以外の不要な文字は削除してください。
- 出力は簡潔かつ説明的にしてください。
- ファイル拡張子を含めないでください。
- 生成された文字列のみを応答し、余分な説明やテキストは含めないでください。`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.1,
        topP: 0.9,
      }
    });

    const text = (response.text ?? '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF\s-]/g, '')
      .replace(/\s+/g, '-');

    return new Response(JSON.stringify({ description: text }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error("Error generating filename from Gemini:", error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: `AIによる説明の生成に失敗しました: ${errorMessage}` }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}