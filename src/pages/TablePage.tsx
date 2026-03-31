// Primera pantalla: el cliente llega por el QR con /mesa/5
// Busca la mesa, guarda tableId + menuId en el store, y redirige al menú.

import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getTableByNumber } from '../api/tables'
import { useCartStore } from '../store/cartStore'
import LoadingSpinner from '../components/LoadingSpinner'

export default function TablePage() {
  // `useParams` lee los parámetros de la URL. Si la ruta es /mesa/:tableNumber,
  // y el usuario entró a /mesa/5, entonces tableNumber === "5"
  const { tableNumber } = useParams<{ tableNumber: string }>()
  const navigate = useNavigate()
  const setTable = useCartStore(s => s.setTable)

  // `useQuery` recibe:
  //   queryKey: identifica esta query en el caché (array con un nombre y los parámetros)
  //   queryFn:  función async que devuelve los datos
  // Internamente maneja loading, error y cacheo automático.
  const { data: table, isLoading, isError } = useQuery({
    queryKey: ['table', tableNumber],
    queryFn: () => getTableByNumber(Number(tableNumber)),
    enabled: !!tableNumber,
    retry: false,
  })

  // `useEffect` se ejecuta cuando cambian las dependencias del array [].
  // Aquí: cuando `table` tenga datos, guardamos en el store y navegamos.
  useEffect(() => {
    if (table) {
      setTable(table.id, table.menuId)
      navigate(`/menu/${table.menuId}`, { replace: true })
    }
  }, [table, setTable, navigate])

  if (isLoading) return <LoadingSpinner text="Buscando tu mesa..." />

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-6 text-center">
        <p className="text-5xl">😕</p>
        <h1 className="text-xl font-bold text-gray-900">Mesa no encontrada</h1>
        <p className="text-gray-500">Escaneá el código QR nuevamente o pedile ayuda al mozo.</p>
      </div>
    )
  }

  return <LoadingSpinner text="Cargando menú..." />
}
