export default function Receipt({ transaction }) {
    return (
        <div
            id="receipt"
            className="hidden print:block text-sm w-[280px] text-black bg-white"
        >
            <h2 className="text-center font-bold">TOKO ES CREAM JAYA</h2>

            <hr className="my-2" />

            <div className="text-xs">
                <div>ID: {transaction.id}</div>
                <div>
                    Date: {new Date(transaction.created_at).toLocaleString()}
                </div>
            </div>

            <hr className="my-2" />

            <div className="flex justify-between font-bold text-xs">
                <span>Total</span>
                <span>Rp {transaction.total_amount.toLocaleString()}</span>
            </div>

            <div className="flex justify-between text-xs">
                <span>Cash</span>
                <span>Rp {transaction.cash_amount.toLocaleString()}</span>
            </div>

            <div className="flex justify-between text-xs">
                <span>Change</span>
                <span>Rp {transaction.change_amount.toLocaleString()}</span>
            </div>

            <p className="text-center text-xs mt-2">
                Terima kasih 🙏
            </p>
        </div>
    );
}
