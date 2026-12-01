import { Skeleton } from '../../../../components/ui/skeleton'
import { AppBar } from './app-bar'

/** o lugar de cada bloco enquanto a ficha é lida */
export function SheetSkeleton() {
  return (
    <>
      <AppBar />
      <main aria-busy="true" className="flex flex-col gap-4 px-6 pt-4 pb-6">
        <p role="status" className="sr-only">
          Carregando a ficha…
        </p>
        <div className="grid grid-cols-[minmax(0,1fr)_400px] gap-4 wide:grid-cols-[minmax(0,1fr)_460px]">
          <Skeleton className="h-52" />
          <Skeleton className="h-52" />
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_250px] gap-4 wide:grid-cols-[minmax(0,1fr)_260px]">
          <div className="grid grid-cols-6 gap-3">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-36" />
            ))}
          </div>
          <Skeleton className="h-36" />
        </div>
        <div className="grid grid-cols-[250px_minmax(0,1fr)] gap-4 wide:grid-cols-[270px_minmax(0,1fr)_260px]">
          <Skeleton className="h-96" />
          <Skeleton className="h-64" />
          <Skeleton className="hidden h-96 wide:block" />
        </div>
      </main>
    </>
  )
}
