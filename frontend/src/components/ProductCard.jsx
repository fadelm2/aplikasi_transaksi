import useCartStore from '../store/cartStore';

export default function ProductCard({ product }) {
    const addToCart = useCartStore((state) => state.addToCart);

    return (
        <div
            onClick={() => product.has_stock && product.stock <= 0 ? null : addToCart(product)}
            className={`bg-white rounded-lg shadow hover:shadow-lg transition cursor-pointer p-4 flex flex-col items-center 
        ${product.has_stock && product.stock <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
            <div className="h-32 w-full bg-gray-200 rounded mb-4 flex items-center justify-center text-gray-400">
                {/* Placeholder for image */}
                {product.image ? <img src={product.image} alt={product.name} className="h-full object-cover" /> : <span>No Image</span>}
            </div>
            <h3 className="font-semibold text-lg text-gray-800 text-center">{product.name}</h3>
            <p className="text-blue-600 font-bold mt-2">Rp {product.price.toLocaleString()}</p>
            {product.has_stock && (
                <p className={`text-xs mt-1 ${product.stock < 5 ? 'text-red-500' : 'text-gray-500'}`}>
                    Stock: {product.stock}
                </p>
            )}
        </div>
    );
}
