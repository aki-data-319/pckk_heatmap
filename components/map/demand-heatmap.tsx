"use client"

import type React from "react"
import { useState, useMemo, useCallback } from "react"

interface GridCell {
  x: number
  y: number
  demandScore: number
  posts: number
  supportAmount: number
  competitors: number
}

type Category = "all" | "food" | "service" | "event"

interface CategoryInfo {
  id: Category
  name: string
  emoji: string
  color: string
  description: string
}

const categories: CategoryInfo[] = [
  { id: "all", name: "すべて", emoji: "📊", color: "bg-gray-800", description: "全カテゴリーの需要分布" },
  { id: "food", name: "食べ物", emoji: "🍽️", color: "bg-red-500", description: "道路沿いで高需要" },
  { id: "service", name: "サービス", emoji: "🏢", color: "bg-blue-500", description: "建物内で高需要" },
  { id: "event", name: "イベント", emoji: "🎪", color: "bg-purple-500", description: "中心部・角地で高需要" },
]

// 定数を外部に移動
const GRID_CONFIG = {
  width: 800,
  height: 600,
  cols: 15,
  rows: 12,
} as const

const SCORE_THRESHOLDS = {
  ULTRA_HIGH: 90,
  HIGH: 80,
  MEDIUM: 70,
  LOW: 60,
} as const

// カテゴリー別の固定統計データ
const CATEGORY_STATS = {
  all: {
    ultraHighCount: 23,
    highCount: 31,
    averageScore: 67,
    maxScore: 98,
    totalPosts: 2847,
  },
  food: {
    ultraHighCount: 18,
    highCount: 25,
    averageScore: 72,
    maxScore: 95,
    totalPosts: 1156,
  },
  service: {
    ultraHighCount: 12,
    highCount: 19,
    averageScore: 64,
    maxScore: 89,
    totalPosts: 892,
  },
  event: {
    ultraHighCount: 8,
    highCount: 15,
    averageScore: 59,
    maxScore: 87,
    totalPosts: 634,
  },
} as const

// カテゴリー別の需要データ生成（最適化版）
const generateCategoryGridData = (category: Category): GridCell[] => {
  const gridData: GridCell[] = []
  const cellWidth = GRID_CONFIG.width / GRID_CONFIG.cols
  const cellHeight = GRID_CONFIG.height / GRID_CONFIG.rows

  for (let x = 0; x < GRID_CONFIG.cols; x++) {
    for (let y = 0; y < GRID_CONFIG.rows; y++) {
      let demandScore = 50

      // カテゴリー別の需要パターン（最適化済み）
      switch (category) {
        case "food": {
          const distanceToRoad = Math.min(Math.abs(y * cellHeight - 300), Math.abs(x * cellWidth - 400))
          demandScore = Math.max(30, 90 - distanceToRoad * 0.3)
          break
        }
        case "service": {
          const inBuilding =
            (x >= 1.5 && x <= 6.2 && y >= 1.3 && y <= 3.8) ||
            (x >= 8.8 && x <= 13.5 && y >= 1.3 && y <= 3.8) ||
            (x >= 1.5 && x <= 6.2 && y >= 6.2 && y <= 8.7) ||
            (x >= 8.8 && x <= 13.5 && y >= 6.2 && y <= 8.7)
          demandScore = inBuilding ? 75 + Math.random() * 20 : 40 + Math.random() * 20
          break
        }
        case "event": {
          const centerX = GRID_CONFIG.cols / 2
          const centerY = GRID_CONFIG.rows / 2
          const distanceFromCenter = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2)
          const cornerBonus = x <= 2 || x >= 13 || y <= 2 || y >= 10 ? 15 : 0
          demandScore = Math.max(25, 80 - distanceFromCenter * 8 + cornerBonus)
          break
        }
        case "all":
        default: {
          const centerX = GRID_CONFIG.cols / 2
          const centerY = GRID_CONFIG.rows / 2
          const distanceFromCenter = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2)
          const maxDistance = Math.sqrt(centerX ** 2 + centerY ** 2)
          demandScore = Math.max(30, 100 - (distanceFromCenter / maxDistance) * 50)
          break
        }
      }

      const randomVariation = (Math.random() - 0.5) * 25
      const finalScore = Math.max(20, Math.min(100, demandScore + randomVariation))

      gridData.push({
        x,
        y,
        demandScore: Math.round(finalScore),
        posts: Math.round(finalScore * 2.2 + Math.random() * 40),
        supportAmount: Math.round(finalScore * 7500 + Math.random() * 180000),
        competitors: Math.round(finalScore * 0.12 + Math.random() * 4),
      })
    }
  }

  return gridData
}

const getScoreColor = (score: number) => {
  if (score >= SCORE_THRESHOLDS.ULTRA_HIGH) return { color: "#10B981", opacity: 0.8 }
  if (score >= SCORE_THRESHOLDS.HIGH) return { color: "#F59E0B", opacity: 0.7 }
  if (score >= SCORE_THRESHOLDS.MEDIUM) return { color: "#3B82F6", opacity: 0.6 }
  if (score >= SCORE_THRESHOLDS.LOW) return { color: "#8B5CF6", opacity: 0.5 }
  return { color: "#6B7280", opacity: 0.4 }
}

const formatAmount = (amount: number) => {
  return (amount / 10000).toFixed(0) + "万円"
}

export default function DemandHeatmap() {
  const [selectedCategory, setSelectedCategory] = useState<Category>("all")
  const [hoveredCell, setHoveredCell] = useState<GridCell | null>(null)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [isTransitioning, setIsTransitioning] = useState(false)

  // カテゴリー変更時にデータを再生成（最適化）
  const gridData = useMemo(() => {
    return generateCategoryGridData(selectedCategory)
  }, [selectedCategory])

  const cellWidth = GRID_CONFIG.width / GRID_CONFIG.cols
  const cellHeight = GRID_CONFIG.height / GRID_CONFIG.rows

  // ホバーハンドラーの最適化
  const handleCellHover = useCallback((cell: GridCell, event: React.MouseEvent) => {
    setHoveredCell(cell)
    setMousePosition({ x: event.clientX, y: event.clientY })
  }, [])

  const handleMouseLeave = useCallback(() => {
    setHoveredCell(null)
  }, [])

  // カテゴリー変更ハンドラー（アニメーション付き）
  const handleCategoryChange = useCallback(
    (category: Category) => {
      if (category === selectedCategory) return

      setIsTransitioning(true)
      setTimeout(() => {
        setSelectedCategory(category)
        setIsTransitioning(false)
      }, 150)
    },
    [selectedCategory],
  )

  // 統計データを固定値から取得
  const stats = useMemo(() => {
    return CATEGORY_STATS[selectedCategory]
  }, [selectedCategory])

  // 現在のカテゴリー情報
  const currentCategory = categories.find((cat) => cat.id === selectedCategory)

  return (
    <div className="w-full max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-lg p-8">
        {/* ヘッダー部分の改善 */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">需要分析ヒートマップ</h2>
          <div className="flex items-center justify-center gap-2 text-gray-600">
            <span>{currentCategory?.emoji}</span>
            <span>{currentCategory?.description}</span>
          </div>
        </div>

        {/* 改善された凡例 */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: "#10B981", opacity: 0.8 }}></div>
            <span className="text-xs font-medium text-gray-700">超高需要 (90+)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: "#F59E0B", opacity: 0.7 }}></div>
            <span className="text-xs font-medium text-gray-700">高需要 (80-89)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: "#3B82F6", opacity: 0.6 }}></div>
            <span className="text-xs font-medium text-gray-700">中需要 (70-79)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: "#8B5CF6", opacity: 0.5 }}></div>
            <span className="text-xs font-medium text-gray-700">普通 (60-69)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: "#6B7280", opacity: 0.4 }}></div>
            <span className="text-xs font-medium text-gray-700">低需要 (60未満)</span>
          </div>
        </div>

        {/* 地図 + ヒートマップ（アニメーション改善） */}
        <div className="relative bg-gray-100 rounded-lg overflow-hidden">
          <svg
            viewBox="0 0 800 600"
            className="w-full h-auto cursor-crosshair transition-opacity duration-300"
            style={{
              maxHeight: "600px",
              opacity: isTransitioning ? 0.7 : 1,
            }}
          >
            {/* 背景 */}
            <rect width="800" height="600" fill="#ecfdf5" />

            {/* 道路（十字路） */}
            <rect x="0" y="280" width="800" height="40" fill="#9ca3af" />
            <rect x="380" y="0" width="40" height="600" fill="#9ca3af" />

            {/* 建物ブロック */}
            <rect x="80" y="80" width="250" height="150" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" rx="8" />
            <rect x="470" y="80" width="250" height="150" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" rx="8" />
            <rect x="80" y="370" width="250" height="150" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" rx="8" />
            <rect x="470" y="370" width="250" height="150" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" rx="8" />

            {/* グリッドライン */}
            <defs>
              <pattern id="grid" width={cellWidth} height={cellHeight} patternUnits="userSpaceOnUse">
                <path
                  d={`M ${cellWidth} 0 L 0 0 0 ${cellHeight}`}
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="0.5"
                  opacity="0.5"
                />
              </pattern>
            </defs>
            <rect width="800" height="600" fill="url(#grid)" />

            {/* 需要データレイヤー（アニメーション改善） */}
            {gridData.map((cell) => {
              const colorInfo = getScoreColor(cell.demandScore)
              const x = cell.x * cellWidth
              const y = cell.y * cellHeight

              return (
                <g key={`${cell.x}-${cell.y}`}>
                  <rect
                    x={x}
                    y={y}
                    width={cellWidth}
                    height={cellHeight}
                    fill={colorInfo.color}
                    opacity={colorInfo.opacity}
                    className="transition-all duration-300 hover:opacity-95 hover:stroke-white hover:stroke-1"
                    onMouseEnter={(e) => handleCellHover(cell, e)}
                    onMouseLeave={handleMouseLeave}
                  />

                  {/* 数値表示（改善） */}
                  {cell.demandScore >= SCORE_THRESHOLDS.MEDIUM && (
                    <text
                      x={x + cellWidth / 2}
                      y={y + cellHeight / 2}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="9"
                      fill="white"
                      fontWeight="bold"
                      className="pointer-events-none drop-shadow-sm"
                    >
                      {cell.demandScore}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>

          {/* 改善されたツールチップ */}
          {hoveredCell && (
            <div
              className="fixed z-50 bg-gray-900 bg-opacity-95 text-white p-4 rounded-lg shadow-xl pointer-events-none border border-gray-700"
              style={{
                left: Math.min(mousePosition.x + 15, window.innerWidth - 200),
                top: Math.max(mousePosition.y - 15, 10),
                transform: "translate(0, -100%)",
              }}
            >
              <div className="text-sm space-y-2">
                <div className="font-bold text-yellow-300 border-b border-gray-600 pb-1">
                  位置: ({hoveredCell.x}, {hoveredCell.y})
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-gray-300">需要スコア</span>
                    <div className="font-bold text-lg">{hoveredCell.demandScore}点</div>
                  </div>
                  <div>
                    <span className="text-gray-300">投稿数</span>
                    <div className="font-bold">{hoveredCell.posts}件</div>
                  </div>
                  <div>
                    <span className="text-gray-300">支援額</span>
                    <div className="font-bold">{formatAmount(hoveredCell.supportAmount)}</div>
                  </div>
                  <div>
                    <span className="text-gray-300">競合</span>
                    <div className="font-bold">{hoveredCell.competitors}店舗</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 改善されたカテゴリー選択ボタン */}
        <div className="flex flex-wrap justify-center items-center gap-3 my-8">
          {categories.map((category) => {
            const isSelected = selectedCategory === category.id
            const categoryPosts = CATEGORY_STATS[category.id].totalPosts

            return (
              <button
                key={category.id}
                onClick={() => handleCategoryChange(category.id)}
                className={`
                  flex items-center gap-2 px-4 py-3 rounded-full text-sm font-medium transition-all duration-200 transform
                  ${
                    isSelected
                      ? "bg-gray-800 text-white shadow-lg scale-105"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300 hover:scale-102"
                  }
                `}
                aria-label={`${category.name}カテゴリーを選択`}
              >
                <span className="text-lg">{category.emoji}</span>
                <span>{category.name}</span>
                <span
                  className={`
                    px-2 py-1 rounded-full text-xs font-bold
                    ${isSelected ? "bg-gray-600 text-white" : "bg-gray-400 text-white"}
                  `}
                >
                  {categoryPosts}
                </span>
              </button>
            )
          })}
        </div>

        {/* 改善された統計情報 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-5 text-center border border-green-200 hover:shadow-md transition-shadow">
            <div className="text-3xl font-bold text-green-600 mb-1">{stats.ultraHighCount}</div>
            <div className="text-sm text-gray-600">超高需要エリア</div>
            <div className="text-xs text-green-500 mt-1">90点以上</div>
          </div>
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-5 text-center border border-orange-200 hover:shadow-md transition-shadow">
            <div className="text-3xl font-bold text-orange-600 mb-1">{stats.highCount}</div>
            <div className="text-sm text-gray-600">高需要エリア</div>
            <div className="text-xs text-orange-500 mt-1">80-89点</div>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5 text-center border border-blue-200 hover:shadow-md transition-shadow">
            <div className="text-3xl font-bold text-blue-600 mb-1">{stats.averageScore}</div>
            <div className="text-sm text-gray-600">平均需要スコア</div>
            <div className="text-xs text-blue-500 mt-1">全エリア平均</div>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-5 text-center border border-purple-200 hover:shadow-md transition-shadow">
            <div className="text-3xl font-bold text-purple-600 mb-1">{stats.maxScore}</div>
            <div className="text-sm text-gray-600">最高需要スコア</div>
            <div className="text-xs text-purple-500 mt-1">ピーク値</div>
          </div>
        </div>

        {/* 改善された操作説明 */}
        <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center justify-center gap-2 text-blue-800 mb-2">
            <span>💡</span>
            <span className="font-medium">使い方ガイド</span>
          </div>
          <div className="text-sm text-blue-700 text-center space-y-1">
            <p>• カテゴリーボタンをクリックして需要分布を切り替え</p>
            <p>• グリッドセルにマウスを合わせて詳細データを確認</p>
            <p>• 色が濃いほど需要が高いエリアです</p>
          </div>
        </div>
      </div>
    </div>
  )
}
