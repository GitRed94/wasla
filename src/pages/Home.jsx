import { useRef, useState } from 'react'
import SearchHero from '../components/home/SearchHero'
import CategoryTiles from '../components/home/CategoryTiles'
import AllCategoriesDialog from '../components/home/AllCategoriesDialog'
import AmbianceImage from '../components/home/AmbianceImage'
import PopularProviders from '../components/home/PopularProviders'

export default function Home() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const otherTileRef = useRef(null)

  return (
    <main className="bg-surface">
      <div className="max-w-6xl mx-auto px-5 pt-7 pb-6">
        <div className="lg:grid lg:grid-cols-2 lg:gap-10 lg:items-center">
          <SearchHero />
          <AmbianceImage className="hidden lg:block" />
        </div>
        <div className="mt-10">
          <CategoryTiles ref={otherTileRef} onOpenAll={() => setDialogOpen(true)} />
        </div>
      </div>
      <PopularProviders />
      <div className="max-w-6xl mx-auto px-5 pb-10 lg:hidden">
        <AmbianceImage className="max-w-xl mx-auto" />
      </div>
      <AllCategoriesDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        returnFocusRef={otherTileRef}
      />
    </main>
  )
}
