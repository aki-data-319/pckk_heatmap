"use client"

import { useState } from "react"

interface TokyoArea {
  id: string
  name: string
  demandScore: number
  posts: number
  supportAmount: number
  competitors: number
}

const tokyoAreas: TokyoArea[] = [
  { id: "shibuya", name: "渋谷区", demandScore: 95, posts: 234, supportAmount: 1250000, competitors: 12 },
  { id: "shinjuku", name: "新宿区", demandScore: 87, posts: 189, supportAmount: 980000, competitors: 15 },
  { id: "toshima", name: "豊島区", demandScore: 82, posts: 156, supportAmount: 750000, competitors: 8 },
  { id: "chiyoda", name: "千代田区", demandScore: 85, posts: 167, supportAmount: 890000, competitors: 10 },
  { id: "minato", name: "港区", demandScore: 78, posts: 145, supportAmount: 680000, competitors: 14 },
  { id: "chuo", name: "中央区", demandScore: 73, posts: 134, supportAmount: 620000, competitors: 11 },
  { id: "taito", name: "台東区", demandScore: 70, posts: 123, supportAmount: 580000, competitors: 9 },
  { id: "sumida", name: "墨田区", demandScore: 68, posts: 112, supportAmount: 520000, competitors: 7 },
  { id: "koto", name: "江東区", demandScore: 65, posts: 98, supportAmount: 480000, competitors: 6 },
  { id: "shinagawa", name: "品川区", demandScore: 72, posts: 128, supportAmount: 590000, competitors: 13 },
  { id: "meguro", name: "目黒区", demandScore: 69, posts: 115, supportAmount: 540000, competitors: 8 },
  { id: "ota", name: "大田区", demandScore: 63, posts: 89, supportAmount: 420000, competitors: 5 },
  { id: "setagaya", name: "世田谷区", demandScore: 66, posts: 102, supportAmount: 460000, competitors: 7 },
  { id: "shibuya2", name: "渋谷区南", demandScore: 74, posts: 136, supportAmount: 630000, competitors: 9 },
  { id: "nakano", name: "中野区", demandScore: 67, posts: 108, supportAmount: 500000, competitors: 6 },
  { id: "suginami", name: "杉並区", demandScore: 64, posts: 95, supportAmount: 440000, competitors: 5 },
  { id: "nerima", name: "練馬区", demandScore: 61, posts: 87, supportAmount: 400000, competitors: 4 },
  { id: "itabashi", name: "板橋区", demandScore: 62, posts: 91, supportAmount: 410000, competitors: 5 },
  { id: "kita", name: "北区", demandScore: 60, posts: 84, supportAmount: 380000, competitors: 4 },
  { id: "arakawa", name: "荒川区", demandScore: 58, posts: 79, supportAmount: 360000, competitors: 3 },
  { id: "adachi", name: "足立区", demandScore: 56, posts: 74, supportAmount: 340000, competitors: 3 },
  { id: "katsushika", name: "葛飾区", demandScore: 57, posts: 76, supportAmount: 350000, competitors: 3 },
  { id: "edogawa", name: "江戸川区", demandScore: 59, posts: 81, supportAmount: 370000, competitors: 4 },
]

const getScoreColor = (score: number) => {
  if (score >= 90) return "from-emerald-400 to-emerald-600" // 超高需要
  if (score >= 80) return "from-orange-400 to-orange-600" // 高需要
  if (score >= 70) return "from-blue-400 to-blue-600" // 中需要
  if (score >= 60) return "from-purple-400 to-purple-600" // 普通
  return "from-gray-400 to-gray-600" // 低需要
}

const getScoreLabel = (score: number) => {
  if (score >= 90) return { emoji: "🔥", label: "超高需要" }
  if (score >= 80) return { emoji: "📈", label: "高需要" }
  if (score >= 70) return { emoji: "📊", label: "中需要" }
  if (score >= 60) return { emoji: "📉", label: "普通" }
  return { emoji: "😴", label: "低需要" }
}

export default function TokyoMap() {
  const [selectedArea, setSelectedArea] = useState<string | null>(null)
  const [hoveredArea, setHoveredArea] = useState<string | null>(null)

  const formatAmount = (amount: number) => {
    return (amount / 10000).toFixed(0) + "万円"
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">東京23区 需要分析マップ</h2>
          <p className="text-gray-600">各エリアをクリックして詳細を確認</p>
        </div>

        {/* 凡例 */}
        <div className="flex justify-center items-center gap-8 mb-8 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gradient-to-r from-emerald-400 to-emerald-600"></div>
            <span className="text-sm font-medium text-gray-700">🔥 超高需要 (90+)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gradient-to-r from-orange-400 to-orange-600"></div>
            <span className="text-sm font-medium text-gray-700">📈 高需要 (80-89)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gradient-to-r from-blue-400 to-blue-600"></div>
            <span className="text-sm font-medium text-gray-700">📊 中需要 (70-79)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gradient-to-r from-purple-400 to-purple-600"></div>
            <span className="text-sm font-medium text-gray-700">📉 普通 (60-69)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gradient-to-r from-gray-400 to-gray-600"></div>
            <span className="text-sm font-medium text-gray-700">😴 低需要 (60未満)</span>
          </div>
        </div>

        {/* メッシュグリッド */}
        <div className="grid grid-cols-6 gap-3 mb-8">
          {tokyoAreas.map((area) => {
            const scoreInfo = getScoreLabel(area.demandScore)
            const isSelected = selectedArea === area.id
            const isHovered = hoveredArea === area.id

            return (
              <div
                key={area.id}
                className={`
                  relative p-4 rounded-xl cursor-pointer transition-all duration-300 transform
                  bg-gradient-to-br ${getScoreColor(area.demandScore)}
                  hover:scale-105 hover:shadow-xl
                  ${isSelected ? "scale-110 shadow-2xl ring-4 ring-blue-300" : ""}
                  ${isHovered ? "shadow-lg" : "shadow-md"}
                `}
                onClick={() => setSelectedArea(area.id)}
                onMouseEnter={() => setHoveredArea(area.id)}
                onMouseLeave={() => setHoveredArea(null)}
              >
                {/* エリア名 */}
                <div className="text-white text-center">
                  <div className="text-lg mb-1">{scoreInfo.emoji}</div>
                  <div className="text-sm font-bold mb-1">{area.name}</div>
                  <div className="text-xs opacity-90">{area.demandScore}点</div>
                </div>

                {/* ホバー時の詳細情報 */}
                {isHovered && (
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 p-3 bg-black bg-opacity-90 text-white text-xs rounded-lg shadow-lg z-10 whitespace-nowrap">
                    <div>投稿数: {area.posts}件</div>
                    <div>支援額: {formatAmount(area.supportAmount)}</div>
                    <div>競合: {area.competitors}店舗</div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* 選択エリア詳細情報 */}
        {selectedArea && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
            {(() => {
              const area = tokyoAreas.find((a) => a.id === selectedArea)
              if (!area) return null

              const scoreInfo = getScoreLabel(area.demandScore)

              return (
                <div>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="text-3xl">{scoreInfo.emoji}</div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-800">{area.name}</h3>
                      <p className="text-blue-600 font-medium">{scoreInfo.label}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white rounded-lg p-4 text-center shadow-sm">
                      <div className="text-2xl font-bold text-blue-600">{area.demandScore}</div>
                      <div className="text-sm text-gray-600">需要スコア</div>
                    </div>
                    <div className="bg-white rounded-lg p-4 text-center shadow-sm">
                      <div className="text-2xl font-bold text-green-600">{area.posts}</div>
                      <div className="text-sm text-gray-600">投稿数</div>
                    </div>
                    <div className="bg-white rounded-lg p-4 text-center shadow-sm">
                      <div className="text-2xl font-bold text-orange-600">{formatAmount(area.supportAmount)}</div>
                      <div className="text-sm text-gray-600">支援総額</div>
                    </div>
                    <div className="bg-white rounded-lg p-4 text-center shadow-sm">
                      <div className="text-2xl font-bold text-purple-600">{area.competitors}</div>
                      <div className="text-sm text-gray-600">競合店舗</div>
                    </div>
                  </div>
                </div>
              )
            })()}
          </div>
        )}

        {/* 操作説明 */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            💡 各エリアにマウスを合わせると詳細が表示され、クリックで詳細分析が確認できます
          </p>
        </div>
      </div>
    </div>
  )
}
