import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, FileText } from 'lucide-react';

const Dashboard = () => {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('http://localhost:5000/api/invoices')
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setInvoices(data);
                } else {
                    console.error('Expected array but got:', data);
                    setInvoices([]);
                }
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-medium text-gray-700">Recent Invoices</h3>
                <Link to="/create" className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
                    <Plus size={20} />
                    <span>Create New Invoice</span>
                </Link>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="text-gray-500 text-sm">Total Revenue</div>
                    <div className="text-3xl font-bold text-gray-800 mt-2">
                        ₹{invoices.reduce((acc, inv) => acc + parseFloat(inv.total_amount), 0).toFixed(2)}
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="text-gray-500 text-sm">Total Invoices</div>
                    <div className="text-3xl font-bold text-gray-800 mt-2">{invoices.length}</div>
                </div>
            </div>

            {/* Invoices Table */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="p-4 font-semibold text-gray-600">Invoice #</th>
                                <th className="p-4 font-semibold text-gray-600">Date</th>
                                <th className="p-4 font-semibold text-gray-600">Customer</th>
                                <th className="p-4 font-semibold text-gray-600">Amount</th>
                                <th className="p-4 font-semibold text-gray-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan="6" className="p-4 text-center">Loading...</td></tr>
                            ) : invoices.map((invoice) => (
                                <tr key={invoice.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-4 font-medium text-primary">#{invoice.invoice_number}</td>
                                    <td className="p-4">{new Date(invoice.invoice_date).toLocaleDateString()}</td>
                                    <td className="p-4">{invoice.customer_name}</td>
                                    <td className="p-4 font-bold">₹{parseFloat(invoice.total_amount).toFixed(2)}</td>
                                    <td className="p-4">
                                        <Link to={`/invoice/${invoice.id}`} className="text-gray-500 hover:text-primary">
                                            <FileText size={20} />
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                            {!loading && invoices.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-gray-500">
                                        No invoices found. Create one to get started.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
