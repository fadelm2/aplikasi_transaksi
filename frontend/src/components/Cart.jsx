import useCartStore from '../store/cartStore';
import { Trash2, Plus, Minus } from 'lucide-react';
import api from '../lib/axios';
import { useState } from 'react';
import Receipt from "./Receipt";

export default function Cart() {
    const {
        cart,
        removeFromCart,
        updateQuantity,
        getTotal,
        customerName,
        setCustomerName,
        clearCart
    } = useCartStore();

    const [cashAmount, setCashAmount] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [lastTransaction, setLastTransaction] = useState(null);

    const total = getTotal();
    const cash = parseFloat(cashAmount) || 0;
    const change = cash > 0 ? cash - total : 0;

    // 🔐 RULE DOUBLE CHECK
    const shouldConfirmCash = (cash, total) => {
        const diff = cash - total;
        if (cash >= 100000) return true;
        if (diff >= 50000) return true;
        return false;
    };

    const handleCheckout = async () => {
        if (!cash || cash < total) {
            alert('❌ Insufficient cash!');
            return;
        }

        // ⚠️ DOUBLE CONFIRMATION
        if (shouldConfirmCash(cash, total)) {
            const confirmed = window.confirm(
                `⚠️ Please confirm cash amount\n\n` +
                `Total   : Rp ${total.toLocaleString()}\n` +
                `Cash    : Rp ${cash.toLocaleString()}\n` +
                `Change  : Rp ${change.toLocaleString()}\n\n` +
                `Is this correct?`
            );

            if (!confirmed) return;
        }

        setIsProcessing(true);

        try {
            const payload = {
                customer_name: customerName || 'Guest',
                cash_amount: cash,
                items: cart.map(item => ({
                    product_id: item.id,
                    quantity: item.quantity
                }))
            };

            const res = await api.post('/v1/transactions', payload);

            setLastTransaction(res.data);
            alert('✅ Transaction Successful!');
            clearCart();
            setCashAmount('');
        } catch (error) {
            console.error(error);
            alert('❌ Transaction Failed');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white shadow-lg p-4 w-96">
            <h2 className="text-xl font-bold mb-4">Current Order</h2>

            {/* CUSTOMER */}
            <input
                type="text"
                placeholder="Customer Name / Table #"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full border p-2 rounded mb-4"
            />

            {/* CART */}
            <div className="flex-1 overflow-y-auto space-y-3">
                {cart.length === 0 ? (
                    <p className="text-center text-gray-500 mt-10">
                        Cart is empty
                    </p>
                ) : (
                    cart.map(item => (
                        <div
                            key={item.id}
                            className="flex justify-between items-center bg-gray-50 p-2 rounded"
                        >
                            <div className="flex-1">
                                <h4 className="font-semibold text-sm">
                                    {item.name}
                                </h4>
                                <p className="text-xs text-gray-500">
                                    Rp {item.price.toLocaleString()}
                                </p>
                            </div>

                            <div className="flex items-center space-x-2">
                                <button
                                    onClick={() =>
                                        updateQuantity(item.id, item.quantity - 1)
                                    }
                                    className="p-1 bg-gray-200 rounded"
                                >
                                    <Minus size={14} />
                                </button>

                                <span className="text-sm font-bold">
                                    {item.quantity}
                                </span>

                                <button
                                    onClick={() =>
                                        updateQuantity(item.id, item.quantity + 1)
                                    }
                                    className="p-1 bg-gray-200 rounded"
                                >
                                    <Plus size={14} />
                                </button>
                            </div>

                            <button
                                onClick={() => removeFromCart(item.id)}
                                className="ml-2 text-red-500"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))
                )}
            </div>

            {/* TOTAL */}
            <div className="border-t pt-4 mt-4 space-y-2">
                <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>Rp {total.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-center">
                    <span>Cash</span>
                    <input
                        type="number"
                        value={cashAmount}
                        onChange={(e) => setCashAmount(e.target.value)}
                        className={`w-28 border p-1 rounded text-right ${
                            cash >= 100000 ? 'border-red-500 bg-red-50' : ''
                        }`}
                    />
                </div>

                <div className="flex justify-between text-sm text-gray-600">
                    <span>Change</span>
                    <span>
                        Rp {change > 0 ? change.toLocaleString() : 0}
                    </span>
                </div>

                <button
                    onClick={handleCheckout}
                    disabled={cart.length === 0 || isProcessing}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold mt-2 disabled:opacity-50"
                >
                    {isProcessing ? 'Processing...' : 'Charge'}
                </button>
            </div>

            {/* INFO TRANSACTION */}
            {lastTransaction && (
                <div className="mt-4 p-2 bg-green-100 text-green-800 text-sm rounded">
                    <div>
                        Last Trans: #{lastTransaction.id} – Change: Rp{" "}
                        {lastTransaction.change_amount.toLocaleString()}
                    </div>

                    <button
                        onClick={() => window.print()}
                        className="mt-2 px-3 py-1 bg-green-600 text-white rounded text-xs"
                    >
                        Print Receipt
                    </button>
                </div>
            )}

            {/* STRUK */}
            {lastTransaction && (
                <Receipt transaction={lastTransaction} />
            )}
        </div>
    );
}
