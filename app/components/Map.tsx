"use client";

import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";

// ジャンル別のカラーマーカーの定義
const genreIcons: { [key: string]: L.Icon } = {
  "自然・絶景": L.icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
    shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  }),
  "グルメ": L.icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png",
    shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  }),
  "観光・歴史": L.icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
    shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  }),
  "宿泊・レジャー": L.icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
    shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  }),
  "その他": L.icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png",
    shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  }),
};

// デフォルトマーカー
const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// 新規登録ピン用のマーカー
const NewPinIcon = L.icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-gold.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export interface Comment {
  id: string;
  author: string;
  text: string;
  date: string;
}

export interface Trip {
  id: string;
  name: string;
  color: string;
  isVisible: boolean;
}

export interface Log {
  id: string;
  title: string;
  location: string;
  date: string;
  description: string;
  imageUrl: string;
  lat: number;
  lng: number;
  author: string;
  genre: string;
  tripId: string; // 所属する旅行フォルダ（ファイル）ID
  comments?: Comment[];
}

interface MapProps {
  logs: Log[];
  trips: Trip[];
  onAddLog: (log: Omit<Log, "id">) => void;
  onDeleteLog: (id: string) => void;
}

// 地図の中心を移動させるためのコントローラーコンポーネント
function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

// 地図クリックを検知するコンポーネント
function MapClickHandler({ onClick }: { onClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function Map({ logs, trips, onAddLog, onDeleteLog }: MapProps) {
  // 初期位置：日本全体が見える位置
  const [mapCenter, setMapCenter] = useState<[number, number]>([36.2048, 138.2529]);
  const [mapZoom, setMapZoom] = useState(5);

  // 検索・登録用のステート
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ lat: string; lon: string; display_name: string }[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // 新規登録フォーム用ステート
  const [newLogCoords, setNewLogCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formLocation, setFormLocation] = useState("");
  const [formDate, setFormDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [formDescription, setFormDescription] = useState("");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [formAuthor, setFormAuthor] = useState("自分");
  const [formGenre, setFormGenre] = useState("その他");
  const [formTripId, setFormTripId] = useState(""); // トリップフォルダ選択

  // tripsリストが更新されたら、初期値として最初のトリップを選択状態にする
  useEffect(() => {
    if (trips.length > 0 && !formTripId) {
      setFormTripId(trips[0].id);
    }
  }, [trips, formTripId]);

  // Nominatim（OpenStreetMap）を使った場所検索
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchResults([]);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(searchQuery)}`
      );
      const data = await response.json();
      setSearchResults(data);
    } catch (error) {
      console.error("検索エラー:", error);
      alert("場所の検索中にエラーが発生しました。");
    } finally {
      setIsSearching(false);
    }
  };

  // 検索結果をクリックしたときの処理
  const selectSearchResult = (item: { lat: string; lon: string; display_name: string }) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    
    setMapCenter([lat, lng]);
    setMapZoom(14);
    setNewLogCoords({ lat, lng });
    
    const shortName = item.display_name.split(",")[0] || searchQuery;
    setFormLocation(shortName);
    
    setSearchResults([]);
    setSearchQuery("");
  };

  // Geolocation APIを使って現在地を取得する
  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("お使いのブラウザは現在地情報の取得に対応していません。");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setMapCenter([latitude, longitude]);
        setMapZoom(14);
        setNewLogCoords({ lat: latitude, lng: longitude });
        setFormLocation("現在地付近");
      },
      (error) => {
        console.error("現在地取得エラー:", error);
        alert("現在地を取得できませんでした。位置情報の利用許可を確認してください。");
      }
    );
  };

  // 地図を直接クリックしたときの処理
  const handleMapClick = (lat: number, lng: number) => {
    setNewLogCoords({ lat, lng });
  };

  // フォーム送信（新規登録）
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogCoords) return;

    const finalTitle = formTitle.trim() || "無題のキロク";
    const finalLocation = formLocation.trim() || "秘密の場所";
    const finalImageUrl = formImageUrl.trim();
    const finalTripId = formTripId || (trips.length > 0 ? trips[0].id : "default");

    onAddLog({
      title: finalTitle,
      location: finalLocation,
      date: formDate,
      description: formDescription.trim(),
      imageUrl: finalImageUrl,
      lat: newLogCoords.lat,
      lng: newLogCoords.lng,
      author: formAuthor,
      genre: formGenre,
      tripId: finalTripId,
      comments: [],
    });

    setFormTitle("");
    setFormLocation("");
    setFormDescription("");
    setFormImageUrl("");
    setFormAuthor("自分");
    setFormGenre("その他");
    setNewLogCoords(null);
    alert("新しい旅のキロクを登録しました！");
  };

  const handleCancel = () => {
    setNewLogCoords(null);
  };

  // 表示設定になっている旅行フォルダのピンだけを絞り込み
  const visibleLogs = logs.filter((log) => {
    const trip = trips.find((t) => t.id === log.tripId);
    return trip ? trip.isVisible : true; // 旅行フォルダが存在しない場合はデフォルトで表示
  });

  return (
    <div>
      <div className="map-section">
        {/* 操作エリア：検索と現在地取得 */}
        <div className="controls">
          <form onSubmit={handleSearch} style={{ position: "relative" }}>
            <div className="search-box">
              <input
                type="text"
                placeholder="場所や駅名を入力して検索..."
                className="input-text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-secondary">
                🔍 検索
              </button>
            </div>
            
            {/* 検索結果ドロップダウン */}
            {searchResults.length > 0 && (
              <div className="search-results">
                {searchResults.map((item, idx) => (
                  <div
                    key={idx}
                    className="search-item"
                    onClick={() => selectSearchResult(item)}
                  >
                    📍 {item.display_name}
                  </div>
                ))}
              </div>
            )}
          </form>

          <div className="quick-actions">
            <button className="btn btn-outline" onClick={handleGetCurrentLocation}>
              🧭 現在地を取得して登録
            </button>
            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", display: "flex", alignItems: "center" }}>
              💡 地図上の好きな場所を直接クリックしてピン留めすることもできます。
            </span>
          </div>
        </div>

        {/* 地図表示エリア */}
        <div className="map-wrapper">
          <MapContainer
            center={mapCenter}
            zoom={mapZoom}
            style={{ height: "100%", width: "100%", zIndex: 1 }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            <MapController center={mapCenter} zoom={mapZoom} />
            <MapClickHandler onClick={handleMapClick} />

            {/* 1. ピン同士を結ぶ移動ルート線の描画 (表示対象の旅行フォルダごと) */}
            {trips.filter((t) => t.isVisible).map((trip) => {
              // この旅行フォルダに所属するピンを日付順に並び替え
              const tripLogs = logs
                .filter((log) => log.tripId === trip.id)
                .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
              
              if (tripLogs.length < 2) return null;
              
              const positions = tripLogs.map((log) => [log.lat, log.lng] as [number, number]);
              
              return (
                <Polyline
                  key={trip.id}
                  positions={positions}
                  color={trip.color}
                  weight={4}
                  dashArray="8, 10" // スタイリッシュな点線
                  opacity={0.85}
                />
              );
            })}

            {/* 2. 表示対象のピンだけを表示 */}
            {visibleLogs.map((log) => {
              const markerIcon = genreIcons[log.genre] || DefaultIcon;
              const associatedTrip = trips.find((t) => t.id === log.tripId);

              return (
                <Marker key={log.id} position={[log.lat, log.lng]} icon={markerIcon}>
                  <Popup className="custom-leaflet-popup">
                    <div style={{ maxWidth: "180px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: "0.75rem", color: "var(--primary)", fontWeight: "bold" }}>
                          👤 {log.author}
                        </span>
                        <span style={{ fontSize: "0.7rem", backgroundColor: "var(--border)", padding: "1px 5px", borderRadius: "10px", fontWeight: "bold" }}>
                          {log.genre}
                        </span>
                      </div>
                      <strong style={{ fontSize: "0.95rem", display: "block", marginTop: "4px" }}>{log.title}</strong>
                      <div style={{ fontSize: "0.8rem", color: "var(--secondary)", marginTop: "2px" }}>
                        📍 {log.location}
                      </div>
                      
                      {associatedTrip && (
                        <div style={{ fontSize: "0.75rem", color: associatedTrip.color, fontWeight: "bold", marginTop: "2px" }}>
                          📂 フォルダ: {associatedTrip.name}
                        </div>
                      )}
                      
                      <div style={{ fontSize: "0.75rem", color: "#6b6359" }}>{log.date}</div>
                      
                      {log.imageUrl && (
                        <img src={log.imageUrl} alt={log.title} className="popup-img" />
                      )}
                      
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "4px" }}>
                        💬 コメント: {log.comments?.length || 0}件
                      </div>

                      <button
                        onClick={() => onDeleteLog(log.id)}
                        className="btn-delete"
                        style={{ width: "100%", marginTop: "6px", display: "block" }}
                      >
                        削除
                      </button>
                    </div>
                  </Popup>
                </Marker>
              );
            })}

            {/* 新規登録ピンのプレビュー */}
            {newLogCoords && (
              <Marker position={[newLogCoords.lat, newLogCoords.lng]} icon={NewPinIcon}>
                <Popup>
                  <div>ここに新しい旅ログを登録します</div>
                </Popup>
              </Marker>
            )}
          </MapContainer>
        </div>
      </div>

      {/* 新規登録フォーム (ピンが立った時に出現) */}
      {newLogCoords && (
        <div className="form-card">
          <h3 className="form-title">📝 新しい旅のキロクを登録する</h3>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
            🔒 情報公開に抵抗がある方は、タイトルや場所は空欄のままでも登録できます。（自動で「無題のキロク」「秘密の場所」になります）
          </p>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>旅行フォルダ (どの旅にまとめますか？) *</label>
                <select
                  className="input-text"
                  value={formTripId}
                  onChange={(e) => setFormTripId(e.target.value)}
                  style={{ fontWeight: "bold" }}
                >
                  {trips.map((trip) => (
                    <option key={trip.id} value={trip.id}>
                      📂 {trip.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>ジャンル (ピンの色が変わります) *</label>
                <select
                  className="input-text"
                  value={formGenre}
                  onChange={(e) => setFormGenre(e.target.value)}
                  style={{ fontWeight: "bold" }}
                >
                  <option value="その他">🎒 その他 (紫色のピン)</option>
                  <option value="自然・絶景">🏞️ 自然・絶景 (緑色のピン)</option>
                  <option value="グルメ">🍜 グルメ (オレンジ色のピン)</option>
                  <option value="観光・歴史">⛩️ 観光・歴史 (赤色のピン)</option>
                  <option value="宿泊・レジャー">🏨 宿泊・レジャー (青色のピン)</option>
                </select>
              </div>

              <div className="form-group">
                <label>投稿者 (だれとして投稿する？) *</label>
                <select
                  className="input-text"
                  value={formAuthor}
                  onChange={(e) => setFormAuthor(e.target.value)}
                  style={{ fontWeight: "bold" }}
                >
                  <option value="自分">👤 自分</option>
                  <option value="さくら">🌸 さくら (友達)</option>
                  <option value="たくみ">🌊 たくみ (友達)</option>
                  <option value="ゆうと">⚽ ゆうと (友達)</option>
                </select>
              </div>

              <div className="form-group">
                <label>タイトル (空欄可)</label>
                <input
                  type="text"
                  placeholder="例：満開の桜の小道を散策"
                  className="input-text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>場所の名前 (空欄可)</label>
                <input
                  type="text"
                  placeholder="例：上野恩賜公園"
                  className="input-text"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>日付</label>
                <input
                  type="date"
                  className="input-text"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                />
              </div>

              <div className="form-group full-width">
                <label>写真のURL (空欄可)</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  className="input-text"
                  value={formImageUrl}
                  onChange={(e) => setFormImageUrl(e.target.value)}
                />
              </div>

              <div className="form-group full-width">
                <label>思い出メモ (空欄可)</label>
                <textarea
                  placeholder="その場所で感じたこと、楽しかった思い出などを書きましょう！"
                  className="input-text"
                  style={{ height: "100px", resize: "vertical" }}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={handleCancel}>
                キャンセル
              </button>
              <button type="submit" className="btn btn-primary">
                ✨ キロクを保存する
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
