import DemandHeatmap from "@/components/map/demand-heatmap"

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-100">
      {/* ヘッダー */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-gray-800">まちプラ</h1>
          </div>
          <div className="flex items-center gap-2 bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-medium">
            <span>🔥</span>
            <span>ヒートマップ</span>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="py-8">
        <div className="container mx-auto">
          <DemandHeatmap />
        </div>
      </main>
    </div>
  )
}
