// Un componente es una función que recibe `props` y devuelve JSX (HTML en JavaScript).
// JSX parece HTML pero es JavaScript: podés usar {} para insertar expresiones.

import type { MenuProductDto } from '../types'

interface Props {
  product: MenuProductDto
  onClick: () => void
}

export default function ProductCard({ product, onClick }: Props) {
  if (!product.isAvailable) return null

  return (
    // `onClick` se pasa desde el padre, el componente no sabe qué hace — solo lo llama
    <button
      onClick={onClick}
      className="w-full text-left bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
    >
      {product.productImageUrl && (
        <img
          src={product.productImageUrl}
          alt={product.productName}
          className="w-full h-40 object-cover"
        />
      )}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900">{product.productName}</h3>
        {product.productDescription && (
          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{product.productDescription}</p>
        )}
        <p className="mt-3 font-bold text-orange-500">${product.price.toFixed(2)}</p>
      </div>
    </button>
  )
}
