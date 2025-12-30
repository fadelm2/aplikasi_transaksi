import { useEffect, useState } from 'react';
import api from '../lib/axios';
import ProductCard from '../components/ProductCard';
import Cart from '../components/Cart';
import { useNavigate } from 'react-router-dom';
import { Search, Clock } from 'lucide-react';
import TransactionHistoryModal from '../components/TransactionHistoryModal';
import Receipt from '../components/Receipt';
import useAuthStore from "../store/authStore.js";

export default function POS() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [search, setSearch] = useState('');
    const logout = useAuthStore((state) => state.logout);
    const navigate = useNavigate();
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [transactionToPrint, setTransactionToPrint] = useState(null);

    const handlePrint = (transaction) => {
        setTransactionToPrint(transaction);
        // Small delay to ensure state is updated before print
        setTimeout(() => {
            window.print();
        }, 100);
    };

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await api.get('/v1/products');
            setProducts(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await api.get('/v1/categories');
            setCategories(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const filteredProducts = products.filter((p) => {
        const matchesCategory = selectedCategory === 'All' || (p.category && p.category.name === selectedCategory);
        const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    return (
        <div className="flex h-screen overflow-hidden bg-gray-100">
            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Header */}
                <header className="bg-white shadow p-4 flex justify-between items-center z-10">
                    <h1 className="text-xl font-bold text-gray-800">Ice Cream POS</h1>
                    <div className="flex items-center space-x-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-10 pr-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
                            />
                        </div>
                        <button
                            onClick={() => setIsHistoryOpen(true)}
                            className="flex items-center space-x-1 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition text-sm font-medium border border-blue-200"
                        >
                            <Clock size={16} />
                            <span>History</span>
                        </button>
                        <button onClick={() => { logout(); navigate('/login'); }} className="text-sm text-red-600 hover:text-red-800 font-medium">
                            Logout
                        </button>
                    </div>
                </header>

                {/* Categories */}
                <div className="p-4 overflow-x-auto whitespace-nowrap bg-gray-50 border-b">
                    <button
                        onClick={() => setSelectedCategory('All')}
                        className={`px-4 py-2 rounded-full text-sm font-medium mr-2 transition ${selectedCategory === 'All' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-200'}`}
                    >
                        All
                    </button>
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.name)}
                            className={`px-4 py-2 rounded-full text-sm font-medium mr-2 transition ${selectedCategory === cat.name ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-200'}`}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>

                {/* Product Grid */}
                <main className="flex-1 overflow-y-auto p-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {filteredProducts.map((product) => (
                            <ProductCard key={product.id} product={product} />

                        ))}
                    </div>
                </main>
            </div>

            {/* Cart Sidebar */}
            <aside className="w-96 z-20">
                <Cart onPrint={handlePrint} />
            </aside>

            {/* Transaction History Modal */}
            <TransactionHistoryModal
                isOpen={isHistoryOpen}
                onClose={() => setIsHistoryOpen(false)}
                onPrint={handlePrint}
            />

            {/* Global Printable Receipt */}
            {transactionToPrint && (
                <Receipt transaction={transactionToPrint} />
            )}
        </div>
    );
}
