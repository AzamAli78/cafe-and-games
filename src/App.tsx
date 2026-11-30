import { useEffect, useMemo, useState } from 'react'
import TabBar, { type TabId } from '@/components/TabBar'
import MenuTab from '@/components/MenuTab'
import GamesTab from '@/components/GamesTab'
import Arrival from '@/components/Arrival'
import { currentTableNumber } from '@/lib/table'
import { track, withTable } from '@/lib/analytics'

export default function App() {
  const [tab, setTab] = useState<TabId>('menu')
  /** A game takes over the whole screen; the tab bar hides while one is open. */
  const [gameOpen, setGameOpen] = useState(false)
  const table = useMemo(() => currentTableNumber(), [])

  useEffect(() => {
    track('menu_viewed', withTable())
  }, [])

  return (
    <div className="min-h-[100svh] flex flex-col">
      <Arrival table={table} />
      {/* Each tab owns its own sticky header, so the menu can keep the header
          and its filter bar in one box and slide the pair out of the way. */}
      <main
        id="main"
        className={gameOpen ? 'flex-1 flex' : 'flex-1 pb-[calc(72px+var(--safe-b))]'}
      >
        {tab === 'menu' && !gameOpen && <MenuTab table={table} />}
        {tab === 'games' && <GamesTab table={table} onGameOpenChange={setGameOpen} />}
      </main>

      {!gameOpen && <TabBar active={tab} onChange={setTab} />}
    </div>
  )
}
