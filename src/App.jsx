import { useState } from 'react';

const STYLES = ['フォーマル', 'カジュアル', 'シンプル', '説得力アップ', 'SNS向け'];

export default function App() {
  const [text,      setText]      = useState('');
  const [style,     setStyle]     = useState('フォーマル');
  const [results,   setResults]   = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');
  const [remaining, setRemaining] = useState(5);
  const [copied,    setCopied]    = useState(null);

  const handleRewrite = async () => {
    if (!text.trim()) {
      setError('文章を入力してください');
      return;
    }
    setLoading(true);
    setError('');
    setResults([]);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, style }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? '生成に失敗しました');
      setResults(data.results);
      setRemaining(data.remaining);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (t, index) => {
    await navigator.clipboard.writeText(t);
    setCopied(index);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '2rem 1rem' }}>
      <h1 style={{ fontSize: 22, fontWeight: 500, marginBottom: 4 }}>
        文章リライトツール
      </h1>
      <p style={{ fontSize: 14, color: '#666', marginBottom: 8 }}>
        文章を貼り付けるだけでAIが3パターンにリライトします
      </p>
      <p style={{
        fontSize: 12,
        color: remaining <= 1 ? '#e74c3c' : '#999',
        marginBottom: 24,
      }}>
        今日の残り回数：{remaining} / 5回
      </p>

      {/* スタイル選択 */}
      <div style={{ marginBottom: 20 }}>
        <label style={{ display: 'block', fontSize: 12, color: '#666', marginBottom: 8 }}>
          リライトのスタイル
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {STYLES.map((s) => (
            <button
              key={s}
              onClick={() => setStyle(s)}
              style={{
                padding: '6px 16px', borderRadius: 20,
                border: `1px solid ${s === style ? 'transparent' : '#ddd'}`,
                background: s === style ? '#2d2d2d' : '#fff',
                color: s === style ? '#fff' : '#555',
                fontSize: 13, cursor: 'pointer',
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* テキスト入力 */}
      <div style={{ marginBottom: 20 }}>
        <label style={{ display: 'block', fontSize: 12, color: '#666', marginBottom: 8 }}>
          リライトしたい文章
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="例：弊社の新サービスを開始いたしました。ぜひご利用ください。"
          rows={6}
          style={{
            width: '100%', boxSizing: 'border-box',
            padding: '10px 12px', fontSize: 14,
            border: '1px solid #ddd', borderRadius: 8,
            resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.6,
          }}
        />
        <div style={{ textAlign: 'right', fontSize: 12, color: '#999', marginTop: 4 }}>
          {text.length}字
        </div>
      </div>

      {/* 生成ボタン */}
      <button
        onClick={handleRewrite}
        disabled={loading || !text.trim()}
        style={{
          width: '100%', padding: '12px 0',
          background: loading || !text.trim() ? '#ccc' : '#2d2d2d',
          color: '#fff', border: 'none', borderRadius: 8,
          fontSize: 14, fontWeight: 500,
          cursor: loading || !text.trim() ? 'not-allowed' : 'pointer',
        }}
      >
        {loading ? 'リライト中...' : 'リライトする（3パターン）'}
      </button>

      {error && (
        <p style={{ color: '#c0392b', fontSize: 13, marginTop: 12 }}>{error}</p>
      )}

      {/* 結果表示 */}
      {results.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <p style={{ fontSize: 13, color: '#666', margin: 0 }}>
              {style}スタイル 3パターン
            </p>
            <button
              onClick={handleRewrite}
              style={{
                padding: '6px 14px', fontSize: 12,
                border: '1px solid #ddd', borderRadius: 6,
                background: '#fff', cursor: 'pointer', color: '#555',
              }}
            >
              再生成
            </button>
          </div>
          {results.map((result, index) => (
            <div key={index} style={{
              border: '1px solid #eee', borderRadius: 10,
              padding: '16px', marginBottom: 12, background: '#fff',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontSize: 11, color: '#aaa' }}>パターン {index + 1}</span>
                <button
                  onClick={() => handleCopy(result, index)}
                  style={{
                    padding: '3px 12px', fontSize: 11,
                    border: '1px solid #ddd', borderRadius: 12,
                    background: copied === index ? '#e8f5e9' : '#fff',
                    color: copied === index ? '#2e7d32' : '#666',
                    cursor: 'pointer',
                  }}
                >
                  {copied === index ? 'コピー済み' : 'コピー'}
                </button>
              </div>
              <p style={{
                fontSize: 14, lineHeight: 1.7,
                margin: 0, whiteSpace: 'pre-wrap', color: '#333',
              }}>
                {result}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}