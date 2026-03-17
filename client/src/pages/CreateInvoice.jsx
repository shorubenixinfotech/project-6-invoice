import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Save } from 'lucide-react';

const CreateInvoice = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        invoice_number: `INV-${Date.now()}`,
        customer_name: '',
        customer_address: '',
        invoice_date: new Date().toISOString().split('T')[0],
        gstin: '',
        items: [
            { description: '', hsn_sac: '', quantity: 1, unit: '', price_per_unit: 0, gst_rate: 18, amount: 0 }
        ]
    });

    const calculateItemAmount = (item) => {
        const baseAmount = item.quantity * item.price_per_unit;
        const gstAmount = (baseAmount * item.gst_rate) / 100;
        return baseAmount + gstAmount;
    };

    // Fetch next invoice number when date changes
    React.useEffect(() => {
        const fetchNextNumber = async () => {
            try {
                const dateParam = formData.invoice_date;
                const res = await fetch(`http://localhost:5000/api/invoices/next-number?date=${dateParam}`);
                if (res.ok) {
                    const data = await res.json();
                    setFormData(prev => ({ ...prev, invoice_number: data.nextNumber }));
                }
            } catch (err) {
                console.error("Failed to fetch next invoice number", err);
            }
        };
        fetchNextNumber();
    }, [formData.invoice_date]);

    const handleItemChange = (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index][field] = value;

        // Recalculate amount
        newItems[index].amount = calculateItemAmount(newItems[index]);

        setFormData({ ...formData, items: newItems });
    };

    const addItem = () => {
        setFormData({
            ...formData,
            items: [...formData.items, { description: '', hsn_sac: '', quantity: 1, unit: '', price_per_unit: 0, gst_rate: 18, amount: 0 }]
        });
    };

    const removeItem = (index) => {
        if (formData.items.length > 1) {
            const newItems = formData.items.filter((_, i) => i !== index);
            setFormData({ ...formData, items: newItems });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const total_amount = formData.items.reduce((sum, item) => sum + item.amount, 0);
        const payload = { ...formData, total_amount };

        try {
            const res = await fetch('http://localhost:5000/api/invoices', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const data = await res.json();
                navigate(`/invoice/${data.id}`, { state: { autoDownload: true } });
            } else {
                alert('Failed to save invoice');
            }
        } catch (err) {
            console.error(err);
            alert('Error saving invoice');
        } finally {
            setLoading(false);
        }
    };

    const totalAmount = formData.items.reduce((sum, item) => sum + item.amount, 0);

    return (
        <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-md border border-gray-100">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Create New Invoice</h2>
            <form onSubmit={handleSubmit} className="space-y-6">

                {/* Customer Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Invoice Number</label>
                        <input
                            required
                            type="text"
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            value={formData.invoice_number}
                            onChange={e => setFormData({ ...formData, invoice_number: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                        <input
                            required
                            type="date"
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            value={formData.invoice_date}
                            onChange={e => setFormData({ ...formData, invoice_date: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
                        <input
                            required
                            type="text"
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            value={formData.customer_name}
                            onChange={e => setFormData({ ...formData, customer_name: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Customer GSTIN</label>
                        <input
                            type="text"
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            value={formData.gstin}
                            onChange={e => setFormData({ ...formData, gstin: e.target.value })}
                        />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                        <textarea
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            rows="3"
                            value={formData.customer_address}
                            onChange={e => setFormData({ ...formData, customer_address: e.target.value })}
                        />
                    </div>
                </div>

                {/* Items */}
                <div>
                    <h3 className="text-lg font-medium text-gray-700 mb-3">Items</h3>
                    <div className="space-y-4">
                        {formData.items.map((item, index) => (
                            <div key={index} className="flex gap-4 items-start p-4 bg-gray-50 rounded-lg border border-gray-200">
                                <div className="flex-1 space-y-2">
                                    <input
                                        placeholder="Item Description"
                                        className="w-full p-2 border rounded"
                                        value={item.description}
                                        onChange={e => handleItemChange(index, 'description', e.target.value)}
                                    />
                                    <div className="flex gap-2">
                                        <input
                                            placeholder="HSN/SAC"
                                            className="w-1/3 p-2 border rounded"
                                            value={item.hsn_sac}
                                            onChange={e => handleItemChange(index, 'hsn_sac', e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="w-20">
                                    <label className="text-xs text-gray-500">Qty</label>
                                    <input
                                        type="number"
                                        className="w-full p-2 border rounded"
                                        value={item.quantity}
                                        onChange={e => handleItemChange(index, 'quantity', Number(e.target.value))}
                                    />
                                </div>
                                <div className="w-28">
                                    <label className="text-xs text-gray-500">Price/Unit</label>
                                    <input
                                        type="number"
                                        className="w-full p-2 border rounded"
                                        value={item.price_per_unit}
                                        onChange={e => handleItemChange(index, 'price_per_unit', Number(e.target.value))}
                                    />
                                </div>
                                <div className="w-20">
                                    <label className="text-xs text-gray-500">GST %</label>
                                    <input
                                        type="number"
                                        className="w-full p-2 border rounded"
                                        value={item.gst_rate}
                                        onChange={e => handleItemChange(index, 'gst_rate', Number(e.target.value))}
                                    />
                                </div>
                                <div className="w-32 text-right">
                                    <label className="text-xs text-gray-500 block">Total</label>
                                    <span className="font-bold text-gray-700">₹{item.amount.toFixed(2)}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => removeItem(index)}
                                    className="p-2 text-red-500 hover:bg-red-50 rounded mt-5"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={addItem}
                        className="mt-4 flex items-center space-x-2 text-primary hover:text-blue-700 font-medium"
                    >
                        <Plus size={20} />
                        <span>Add Item</span>
                    </button>
                </div>

                <div className="flex justify-end border-t pt-4">
                    <div className="text-right">
                        <div className="text-gray-500">Total Amount</div>
                        <div className="text-3xl font-bold text-primary">₹{totalAmount.toFixed(2)}</div>
                    </div>
                </div>

                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-blue-600 shadow-md flex items-center space-x-2"
                    >
                        <Save size={20} />
                        <span>{loading ? 'Saving...' : 'Save Invoice'}</span>
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateInvoice;
