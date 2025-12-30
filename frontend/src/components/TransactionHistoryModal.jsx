import { useState, useEffect } from 'react';
import api from '../lib/axios';
import { X, Printer, Search } from 'lucide-react';

export default function TransactionHistoryModal({ isOpen, onClose, onPrint }) {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (isOpen) {
            fetchTransactions();
        }
    }, [isOpen]);

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const res = await api.get('/v1/transactions');
            setTransactions(res.data);
        } catch (err) {
            console.error('Failed to fetch transactions:', err);
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = (transaction) => {
        if (onPrint) onPrint(transaction);
    };

    const filteredTransactions = transactions.filter(t =>
        t.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.id.toString().includes(searchTerm)
    );

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
                {/* Header */}
                <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                    <h2 className="text-xl font-bold flex items-center">
                        <span className="mr-2">📜</span> Transaction History
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-gray-200 rounded-full transition"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Filters */}
                <div className="p-4 border-b bg-white">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by ID or Customer Name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto p-4">
                    {loading ? (
                        <div className="flex justify-center items-center h-40">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-100 sticky top-0">
                                    <tr>
                                        <th className="px-4 py-2 border">ID</th>
                                        <th className="px-4 py-2 border">Date</th>
                                        <th className="px-4 py-2 border">Customer</th>
                                        <th className="px-4 py-2 border">Total</th>
                                        <th className="px-4 py-2 border text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredTransactions.length > 0 ? (
                                        filteredTransactions.map(t => (
                                            <tr key={t.id} className="hover:bg-gray-50 transition">
                                                <td className="px-4 py-3 border font-mono">#{t.id}</td>
                                                <td className="px-4 py-3 border text-sm">
                                                    {new Date(t.payment_time).toLocaleString()}
                                                </td>
                                                <td className="px-4 py-3 border">
                                                    {t.customer_name || 'Guest'}
                                                </td>
                                                <td className="px-4 py-3 border font-bold text-blue-600">
                                                    Rp {t.total_amount.toLocaleString()}
                                                </td>
                                                <td className="px-4 py-3 border text-center">
                                                    <button
                                                        onClick={() => handlePrint(t)}
                                                        className="inline-flex items-center px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition text-sm"
                                                    >
                                                        <Printer size={16} className="mr-1" />
                                                        Reprint
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="px-4 py-10 text-center text-gray-500">
                                                No transactions found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t bg-gray-50 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition font-semibold"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
