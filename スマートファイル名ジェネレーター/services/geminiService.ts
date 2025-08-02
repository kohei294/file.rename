
export const generateFilenameDescription = async (longDescription: string): Promise<string> => {
   try {
    const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ longDescription }),
    });

    const data = await response.json();

    if (!response.ok) {
        // サーバーからのエラーメッセージがあればそれを使用する
        throw new Error(data.error || `サーバーエラーが発生しました: ${response.status}`);
    }
    
    return data.description;

   } catch (error) {
     console.error("Error calling filename generation API:", error);
     if (error instanceof Error) {
        // UIに表示するために、具体的なエラーメッセージを再スローする
        throw new Error(error.message);
     }
     // フォールバックエラー
     throw new Error("AIによる説明の生成に失敗しました。");
   }
};
