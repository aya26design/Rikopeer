"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { Log, Comment, Trip } from "./components/Map";

// マップコンポーネントをSSR無効で動的にインポート
const Map = dynamic(() => import("./components/Map"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        height: "450px",
        width: "100%",
        backgroundColor: "var(--card-bg)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        borderRadius: "1rem",
        border: "1px solid var(--border)",
        color: "var(--text-muted)",
        fontSize: "1.1rem",
      }}
    >
      🗺️ 地図を読み込み中...
    </div>
  ),
});

// 友達のモックリスト（アバター絵文字付き）
const FRIENDS = [
  { name: "すべて", emoji: "👥", role: "all" },
  { name: "自分", emoji: "👤", role: "me" },
  { name: "さくら", emoji: "🌸", role: "friend" },
  { name: "たくみ", emoji: "🌊", role: "friend" },
  { name: "ゆうと", emoji: "⚽", role: "friend" },
];

// ジャンル別のバッジデザイン
const GENRE_BADGES: { [key: string]: { emoji: string; color: string; bgColor: string } } = {
  "自然・絶景": { emoji: "🏞️", color: "#047857", bgColor: "#d1fae5" },
  "グルメ": { emoji: "🍜", color: "#b45309", bgColor: "#ffedd5" },
  "観光・歴史": { emoji: "⛩️", color: "#b91c1c", bgColor: "#fee2e2" },
  "宿泊・レジャー": { emoji: "🏨", color: "#1d4ed8", bgColor: "#dbeafe" },
  "その他": { emoji: "🎒", color: "#6b21a8", bgColor: "#f3e8ff" },
};

// トリップ用に使用できる色の一覧
const TRIP_COLORS = [
  { name: "ピンク", hex: "#ec4899" },
  { name: "ティール（青緑）", hex: "#0d9488" },
  { name: "アンバー（琥珀）", hex: "#d97706" },
  { name: "ロイヤルブルー", hex: "#2563eb" },
  { name: "バイオレット", hex: "#8b5cf6" },
  { name: "ローズレッド", hex: "#f43f5e" },
];

// 初期フォルダ（トリップ）データ
const INITIAL_TRIPS: Trip[] = [
  { id: "t1", name: "さくらの京都散策", color: "#ec4899", isVisible: true },
  { id: "t2", name: "たくみの沖縄縦断旅", color: "#0d9488", isVisible: true },
  { id: "t3", name: "週末ドライブ旅", color: "#d97706", isVisible: true },
];

// 初期サンプルデータ（複数の旅をつなぐために追加）
const INITIAL_LOGS: Log[] = [
  {
    id: "1",
    title: "嵐山の美しい竹林散策",
    location: "京都・嵐山",
    date: "2026-05-15",
    description: "青々と茂る竹林の間を歩くと、ひんやりとした風が通り抜けてとても心地よかったです。木漏れ日がきれいで、日常の忙しさを忘れて心が洗われるような静かな時間でした。",
    imageUrl: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=1200&auto=format&fit=crop",
    lat: 35.0116,
    lng: 135.7681,
    author: "さくら",
    genre: "観光・歴史",
    tripId: "t1",
    comments: [
      {
        id: "c1",
        author: "自分",
        text: "写真すてき！涼しそうでいいね〜！🎋",
        date: "2026-05-15",
      },
    ],
  },
  {
    id: "2",
    title: "金閣寺のまばゆい輝き",
    location: "京都・金閣寺",
    date: "2026-05-16",
    description: "嵐山の翌日は金閣寺へ。お天気が凄く良くて、鏡湖池に美しく映り込む金閣の二重の輝きが言葉を失うほど絶景でした！",
    imageUrl: "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?q=80&w=1200&auto=format&fit=crop",
    lat: 35.0394,
    lng: 135.7292,
    author: "さくら",
    genre: "観光・歴史",
    tripId: "t1",
    comments: [
      {
        id: "c2",
        author: "たくみ",
        text: "おお！晴れの日の金閣寺、めちゃくちゃ輝いてるね！✨",
        date: "2026-05-16",
      },
    ],
  },
  {
    id: "3",
    title: "エメラルドグリーンの海と白い砂浜",
    location: "沖縄・万座毛",
    date: "2026-04-20",
    description: "視界いっぱいに広がるエメラルドグリーンの海と澄み渡る青空！潮風を感じながら波の音を聞いているだけで、時間を忘れて贅沢な気分を満喫できました。",
    imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop",
    lat: 26.2124,
    lng: 127.6809,
    author: "たくみ",
    genre: "自然・絶景",
    tripId: "t2",
    comments: [
      {
        id: "c3",
        author: "ゆうと",
        text: "海めちゃめちゃ綺麗！天気よくて最高だね！",
        date: "2026-04-20",
      },
    ],
  },
  {
    id: "4",
    title: "古宇利大橋を青空ドライブ！",
    location: "沖縄・古宇利島",
    date: "2026-04-21",
    description: "沖縄旅行二日目は、海の上を一直線に駆け抜けるような古宇利大橋へ！両脇に広がるコバルトブルーの海がまぶしく、窓を全開にして走るドライブは一生の思い出です。",
    imageUrl: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?q=80&w=1200&auto=format&fit=crop",
    lat: 26.6961,
    lng: 128.0247,
    author: "たくみ",
    genre: "自然・絶景",
    tripId: "t2",
    comments: [],
  },
  {
    id: "5",
    title: "富士山が綺麗に見える絶景スポット！",
    location: "山梨・河口湖",
    date: "2026-05-30",
    description: "朝早起きして河口湖の畔へ。雲ひとつない快晴で、逆さ富士もバッチリ見れました！やっぱり日本一の山は迫力があって感動しますね。",
    imageUrl: "https://images.unsplash.com/photo-1509023464722-18d996393ca8?q=80&w=1200&auto=format&fit=crop",
    lat: 35.5181,
    lng: 138.7523,
    author: "自分",
    genre: "自然・絶景",
    tripId: "t3",
    comments: [],
  },
];

export default function Home() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeFriend, setActiveFriend] = useState("すべて");

  // トリップ新規作成用のステート
  const [newTripName, setNewTripName] = useState("");
  const [newTripColor, setNewTripColor] = useState("#ec4899");

  // コメント投稿用の入力フィールド状態管理
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});
  const [commentAuthors, setCommentAuthors] = useState<{ [postId: string]: string }>({});

  // 読み込み時にlocalStorageから取得
  useEffect(() => {
    // 1. トリップの読み込み
    const savedTrips = localStorage.getItem("tabi_trips");
    let loadedTrips: Trip[] = [];
    if (savedTrips) {
      try {
        loadedTrips = JSON.parse(savedTrips);
        setTrips(loadedTrips);
      } catch (e) {
        console.error("トリップデータの読み込みに失敗しました:", e);
        loadedTrips = INITIAL_TRIPS;
        setTrips(loadedTrips);
      }
    } else {
      loadedTrips = INITIAL_TRIPS;
      setTrips(loadedTrips);
      localStorage.setItem("tabi_trips", JSON.stringify(INITIAL_TRIPS));
    }

    // 2. ログの読み込み
    const savedLogs = localStorage.getItem("tabi_logs");
    if (savedLogs) {
      try {
        setLogs(JSON.parse(savedLogs));
      } catch (e) {
        console.error("ログデータの読み込みに失敗しました:", e);
        setLogs(INITIAL_LOGS);
      }
    } else {
      setLogs(INITIAL_LOGS);
      localStorage.setItem("tabi_logs", JSON.stringify(INITIAL_LOGS));
    }

    setIsLoaded(true);
  }, []);

  // 新規ログを追加
  const handleAddLog = (newLog: Omit<Log, "id">) => {
    const log: Log = {
      ...newLog,
      id: Date.now().toString(),
    };
    const updated = [log, ...logs];
    setLogs(updated);
    localStorage.setItem("tabi_logs", JSON.stringify(updated));
  };

  // ログを削除
  const handleDeleteLog = (id: string) => {
    if (confirm("この旅ログを削除してもよろしいですか？")) {
      const updated = logs.filter((log) => log.id !== id);
      setLogs(updated);
      localStorage.setItem("tabi_logs", JSON.stringify(updated));
    }
  };

  // トリップの表示・非表示切り替え
  const handleToggleTripVisibility = (tripId: string) => {
    const updated = trips.map((trip) => {
      if (trip.id === tripId) {
        return { ...trip, isVisible: !trip.isVisible };
      }
      return trip;
    });
    setTrips(updated);
    localStorage.setItem("tabi_trips", JSON.stringify(updated));
  };

  // トリップの新規作成
  const handleAddTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTripName.trim()) return;

    const newTrip: Trip = {
      id: "t_" + Date.now().toString(),
      name: newTripName.trim(),
      color: newTripColor,
      isVisible: true,
    };

    const updated = [...trips, newTrip];
    setTrips(updated);
    localStorage.setItem("tabi_trips", JSON.stringify(updated));

    setNewTripName("");
    alert(`新しいフォルダ「${newTrip.name}」を作成しました！`);
  };

  // コメントを新規投稿する処理
  const handleAddComment = (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    const commentText = commentInputs[postId] || "";
    const commentAuthor = commentAuthors[postId] || "自分";

    if (!commentText.trim()) return;

    const newComment: Comment = {
      id: Date.now().toString(),
      author: commentAuthor,
      text: commentText,
      date: new Date().toISOString().split("T")[0],
    };

    const updatedLogs = logs.map((log) => {
      if (log.id === postId) {
        return {
          ...log,
          comments: [...(log.comments || []), newComment],
        };
      }
      return log;
    });

    setLogs(updatedLogs);
    localStorage.setItem("tabi_logs", JSON.stringify(updatedLogs));

    setCommentInputs({
      ...commentInputs,
      [postId]: "",
    });
  };

  // コメント入力の変更検知
  const handleCommentChange = (postId: string, value: string) => {
    setCommentInputs({
      ...commentInputs,
      [postId]: value,
    });
  };

  // コメント投稿者の選択変更
  const handleCommentAuthorChange = (postId: string, value: string) => {
    setCommentAuthors({
      ...commentAuthors,
      [postId]: value,
    });
  };

  // 選択された「お友達」と「表示設定のフォルダ」の両方でログを絞り込み
  const filteredLogs = logs.filter((log) => {
    // 友達フィルター
    const friendMatches = activeFriend === "すべて" || log.author === activeFriend;
    // トリップ表示フィルター
    const trip = trips.find((t) => t.id === log.tripId);
    const tripIsVisible = trip ? trip.isVisible : true;

    return friendMatches && tripIsVisible;
  });

  return (
    <div className="container">
      {/* ヘッダー部分 */}
      <header className="header">
        <h1>TabiLog ── 旅のキロク</h1>
        <p>訪れた特別な場所、美しい思い出を写真と一緒に残すログアプリ</p>
      </header>

      {/* 2カラム構成：友達バー ＆ トリップマネージャー */}
      <section className="social-grid">
        {/* 左側：友達バー */}
        <div className="friend-section">
          <h3 className="friend-section-title">👥 友達のキロクを見る</h3>
          <div className="friend-bar">
            {FRIENDS.map((friend) => (
              <div
                key={friend.name}
                className={`friend-avatar-wrapper ${activeFriend === friend.name ? "active" : ""}`}
                onClick={() => setActiveFriend(friend.name)}
              >
                <div className="friend-avatar">{friend.emoji}</div>
                <div className="friend-name">{friend.name}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 右側：トリップマネージャー（フォルダ分けと表示切り替え） */}
        <div className="trip-section">
          <h3 className="friend-section-title">📂 旅のフォルダ（ファイル）管理</h3>
          
          {/* トリップリスト */}
          <div className="trip-list">
            {trips.map((trip) => {
              const tripCount = logs.filter(log => log.tripId === trip.id).length;
              return (
                <div key={trip.id} className="trip-item">
                  <label className="trip-item-left" onClick={() => handleToggleTripVisibility(trip.id)}>
                    <input
                      type="checkbox"
                      checked={trip.isVisible}
                      onChange={() => {}} // labelクリックで動くため空でOK
                      style={{ cursor: "pointer" }}
                    />
                    <span className="trip-color-dot" style={{ backgroundColor: trip.color }}></span>
                    <span>{trip.name} ({tripCount}件)</span>
                  </label>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontStyle: "italic" }}>
                    {trip.isVisible ? "🗺️ ルート線を表示中" : "🙈 非表示"}
                  </span>
                </div>
              );
            })}
          </div>

          {/* 新規トリップ作成フォーム */}
          <form onSubmit={handleAddTrip} className="trip-form">
            <input
              type="text"
              placeholder="新しい旅行フォルダ名..."
              className="input-text"
              style={{ padding: "0.4rem 0.75rem", fontSize: "0.8rem" }}
              value={newTripName}
              onChange={(e) => setNewTripName(e.target.value)}
              required
            />
            <select
              className="trip-select-color"
              value={newTripColor}
              onChange={(e) => setNewTripColor(e.target.value)}
            >
              {TRIP_COLORS.map(color => (
                <option key={color.hex} value={color.hex}>
                  🎨 {color.name}
                </option>
              ))}
            </select>
            <button type="submit" className="btn-trip-submit">
              ➕ 作成
            </button>
          </form>
        </div>
      </section>

      {/* 地図ベースの機能 */}
      {isLoaded && (
        <Map
          logs={filteredLogs}
          trips={trips}
          onAddLog={handleAddLog}
          onDeleteLog={handleDeleteLog}
        />
      )}

      {/* タイムライン */}
      <section style={{ marginTop: "3rem" }}>
        <h2 className="logs-section-title">
          ✨ {activeFriend === "すべて" ? "みんな" : `${activeFriend}`}の旅ログ一覧 ({filteredLogs.length}件)
        </h2>
        
        {filteredLogs.length === 0 ? (
          <div className="empty-state">
            <p style={{ fontSize: "1.2rem", fontWeight: "bold", marginBottom: "0.5rem" }}>
              表示するキロクがありません
            </p>
            <p>
              上のフォルダチェックボックスをONにするか、新しいキロクを登録してみましょう！
            </p>
          </div>
        ) : (
          <div className="timeline">
            {filteredLogs.map((log) => {
              const badge = GENRE_BADGES[log.genre] || { emoji: "🎒", color: "#6b21a8", bgColor: "#f3e8ff" };
              const associatedTrip = trips.find(t => t.id === log.tripId);
              
              return (
                <article key={log.id} className="card">
                  {/* 写真が登録されている場合のみ写真エリアを表示 */}
                  {log.imageUrl ? (
                    <div className="card-image-wrapper">
                      <img
                        src={log.imageUrl}
                        alt={log.title}
                        className="card-image"
                      />
                    </div>
                  ) : (
                    <div
                      className="card-image-wrapper"
                      style={{
                        height: "100%",
                        minHeight: "150px",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        backgroundColor: "var(--border)",
                        color: "var(--text-muted)",
                        flexDirection: "column",
                        gap: "0.25rem"
                      }}
                    >
                      <span style={{ fontSize: "2rem" }}>🔒</span>
                      <span style={{ fontSize: "0.75rem", fontWeight: "bold" }}>写真非公開</span>
                    </div>
                  )}

                  {/* テキスト情報を表示するエリア */}
                  <div className="card-content">
                    <div>
                      {/* メタ情報 */}
                      <div className="card-meta">
                        <span className="card-location">📍 {log.location}</span>
                        <time className="card-date">{log.date}</time>
                      </div>
                      
                      <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginBottom: "0.5rem", flexWrap: "wrap" }}>
                        <span style={{ fontSize: "0.85rem", color: "var(--primary)", fontWeight: "bold" }}>
                          👤 投稿者: {log.author}
                        </span>
                        
                        <span
                          style={{
                            fontSize: "0.75rem",
                            color: badge.color,
                            backgroundColor: badge.bgColor,
                            padding: "2px 8px",
                            borderRadius: "12px",
                            fontWeight: "bold",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.2rem"
                          }}
                        >
                          {badge.emoji} {log.genre}
                        </span>
                        
                        {/* トリップ名バッジを追加 */}
                        {associatedTrip && (
                          <span
                            style={{
                              fontSize: "0.75rem",
                              color: associatedTrip.color,
                              border: `1.5px solid ${associatedTrip.color}`,
                              padding: "1px 8px",
                              borderRadius: "12px",
                              fontWeight: "bold",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "0.2rem",
                              backgroundColor: "transparent"
                            }}
                          >
                            📂 {associatedTrip.name}
                          </span>
                        )}
                      </div>

                      <h3 className="card-title">{log.title}</h3>
                      {log.description ? (
                        <p className="card-text">{log.description}</p>
                      ) : (
                        <p className="card-text" style={{ fontStyle: "italic", color: "var(--text-muted)" }}>
                          思い出メモはありません。
                        </p>
                      )}

                      {/* コメントセクション */}
                      <div className="comments-container">
                        <h4 className="comments-title">💬 コメント ({log.comments?.length || 0}件)</h4>
                        
                        {/* コメント一覧 */}
                        {log.comments && log.comments.length > 0 && (
                          <div className="comment-list">
                            {log.comments.map((comment) => (
                              <div key={comment.id} className="comment-item">
                                <span className="comment-date">{comment.date}</span>
                                <span className="comment-author">{comment.author}:</span>
                                <span className="comment-text">{comment.text}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* コメント投稿フォーム */}
                        <form onSubmit={(e) => handleAddComment(log.id, e)} className="comment-form">
                          <select
                            className="comment-select"
                            value={commentAuthors[log.id] || "自分"}
                            onChange={(e) => handleCommentAuthorChange(log.id, e.target.value)}
                          >
                            <option value="自分">👤 自分</option>
                            <option value="さくら">🌸 さくら</option>
                            <option value="たくみ">🌊 たくみ</option>
                            <option value="ゆうと">⚽ ゆうと</option>
                          </select>
                          <input
                            type="text"
                            placeholder="コメントを入力..."
                            className="comment-input-field"
                            value={commentInputs[log.id] || ""}
                            onChange={(e) => handleCommentChange(log.id, e.target.value)}
                            required
                          />
                          <button type="submit" className="btn-comment-submit">
                            送信
                          </button>
                        </form>
                      </div>
                    </div>
                    
                    <div className="card-footer">
                      <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                        作成ID: {log.id}
                      </span>
                      <button
                        onClick={() => handleDeleteLog(log.id)}
                        className="btn-delete"
                      >
                        🗑️ 削除
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
