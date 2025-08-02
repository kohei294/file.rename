
export const config = {
  runtime: 'edge',
};

export default async function handler(request: Request) {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'POSTメソッドを使用してください。' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const pass = process.env.BASIC_AUTH_PASSWORD;
  if (!pass) {
    return new Response(JSON.stringify({ error: '認証パスワードがサーバーに設定されていません。' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  
  try {
    const { password } = await request.json();

    if (password === pass) {
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    } else {
      return new Response(JSON.stringify({ error: 'パスワードが正しくありません。' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  } catch (error) {
    return new Response(JSON.stringify({ error: '無効なリクエストです。' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}