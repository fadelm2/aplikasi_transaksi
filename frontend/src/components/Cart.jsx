import useCartStore from '../store/cartStore';
import { Trash2, Plus, Minus } from 'lucide-react';
import api from '../lib/axios';
import { useState } from 'react';
import useAuthStore from '../store/authStore';

export default function Cart() {
    const { cart, removeFromCart, updateQuantity, getTotal, customerName, setCustomerName, clearCart } = useCartStore();
    const [cashAmount, setCashAmount] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [lastTransaction, setLastTransaction] = useState(null);

    const total = getTotal();
    const change = cashAmount ? parseFloat(cashAmount) - total : 0;

    const handleCheckout = async () => {
        if (!cashAmount || parseFloat(cashAmount) < total) {
            alert('Insufficient cash!');
            return;
        }

        setIsProcessing(true);
        try {
            const payload = {
                customer_name: customerName || 'Guest',
                cash_amount: parseFloat(cashAmount),
                items: cart.map(item => ({
                    product_id: item.id,
                    Quantity: item.quantity
                }))
            };

            const res = await api.post('/v1/transactions', payload);
            setLastTransaction(res.data);
            alert('Transaction Successful!');
            clearCart();
            setCashAmount('');
        } catch (error) {
            console.error(error);
            alert('Transaction Failed');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white shadow-lg p-4 w-96">
            <h2 className="text-xl font-bold mb-4">Current Order</h2>

            <div className="mb-4">
                <input
                    type="text"
                    placeholder="Customer Name/Table #"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full border p-2 rounded"
                />
            </div>

            <div className="flex-1 overflow-y-auto space-y-3">
                {cart.length === 0 ? (
                    <p className="text-center text-gray-500 mt-10">Cart is empty</p>
                ) : (
                    cart.map((item) => (
                        <div key={item.id} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                            <div className="flex-1">
                                <h4 className="font-semibold text-sm">{item.name}</h4>
                                <p className="text-xs text-gray-500">Rp {item.price.toLocaleString()}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 bg-gray-200 rounded hover:bg-gray-300">
                                    <Minus size={14} />
                                </button>
                                <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 bg-gray-200 rounded hover:bg-gray-300">
                                    <Plus size={14} />
                                </button>
                            </div>
                            <button onClick={() => removeFromCart(item.id)} className="ml-2 text-red-500 hover:text-red-700">
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))
                )}
            </div>

            <div className="border-t pt-4 mt-4 space-y-2">
                <div className="flex justify-between font-bold text-lg">
                    <span>Total:</span>
                    <span>Rp {total.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-center">
                    <span>Cash:</span>
                    <input
                        type="number"
                        value={cashAmount}
                        onChange={(e) => setCashAmount(e.target.value)}
                        className="w-24 border p-1 rounded text-right"
                    />
                </div>

                <div className="flex justify-between text-sm text-gray-600">
                    <span>Change:</span>
                    <span>Rp {change > 0 ? change.toLocaleString() : 0}</span>
                </div>

                <button
                    onClick={handleCheckout}
                    disabled={cart.length === 0 || isProcessing}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-400 mt-2"
                >
                    {isProcessing ? 'Processing...' : 'Charge'}
                </button>
            </div>

            {lastTransaction && (
                <div className="mt-4 p-2 bg-green-100 text-green-800 text-sm rounded">
                    Last Trans: #{lastTransaction.id} - Change: Rp {lastTransaction.change_amount.toLocaleString()}
                </div>
                // TODO: Print Button
            )}
        </div>
    );
}
