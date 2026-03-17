import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Printer, Download } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import { formatCurrency } from '../utils/numberToWords';

const InvoicePreview = () => {
    const { id } = useParams();
    const location = useLocation();
    const [invoice, setInvoice] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:5000/api/invoices/${id}`)
            .then(res => res.json())
            .then(data => {
                setInvoice(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [id]);

    const handlePrint = () => {
        window.print();
    };

    const handleDownload = () => {
        try {
            const element = document.getElementById('invoice-content');

            // Handle potential module import issues with Vite
            const worker = typeof html2pdf === 'function' ? html2pdf : (html2pdf.default || window.html2pdf);

            if (!worker) {
                alert('PDF library not loaded correctly. Please refresh.');
                return;
            }

            // Simplified options with CORS enabled
            const opt = {
                margin: 5,
                filename: `invoice-${invoice.invoice_number}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, logging: true },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            };

            // Force download by getting blob and creating anchor tag
            worker().set(opt).from(element).outputPdf('blob')
                .then((blob) => {
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = opt.filename;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                    console.log('PDF download force triggered');
                })
                .catch(err => {
                    console.error('PDF generation error:', err);
                    alert('Error generating PDF: ' + (err.message || JSON.stringify(err)));
                });
        } catch (err) {
            console.error('Download logic error:', err);
            alert('Failed to initiate download: ' + err.message);
        }
    };

    useEffect(() => {
        if (!loading && invoice && location.state?.autoDownload) {
            // Slight delay to ensure render
            setTimeout(() => {
                handleDownload();
            }, 500);

            // Clear state so it doesn't download on refresh (optional but good UX)
            // But modifying history state is complex, so we just rely on it being a one-time nav prop usually
            // or we could replace history. 
            // For simplicity, we just run it. The user can cancel if they refresh.
        }
    }, [loading, invoice, location.state]);

    if (loading) return <div className="p-8 text-center">Loading Invoice...</div>;
    if (!invoice) return <div className="p-8 text-center text-red-500">Invoice not found</div>;

    // Calculate totals
    const subTotal = invoice.items.reduce((sum, item) => sum + (item.quantity * item.price_per_unit), 0);
    const totalTax = invoice.items.reduce((sum, item) => sum + ((item.quantity * item.price_per_unit * item.gst_rate) / 100), 0);

    return (
        <div className="max-w-5xl mx-auto mb-10">
            {/* Toolbar */}
            <div className="flex justify-between items-center mb-6 print:hidden">
                <Link to="/" className="flex items-center text-gray-600 hover:text-primary">
                    <ArrowLeft size={20} className="mr-2" />
                    Back to Dashboard
                </Link>
                <div className="flex space-x-2">
                    <button
                        onClick={handleDownload}
                        className="flex items-center space-x-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <Download size={20} />
                        <span>Download PDF</span>
                    </button>
                    <button
                        onClick={handlePrint}
                        className="flex items-center space-x-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-secondary transition-colors"
                    >
                        <Printer size={20} />
                        <span>Print</span>
                    </button>
                </div>
            </div>

            {/* Invoice Container - A4 like Aspect */}
            <div className="bg-white p-8 print:p-0" id="invoice-content">

                {/* Header Section */}
                {/* Header Section */}
                <div className="bg-dark text-gray-900 p-8 rounded-lg relative overflow-hidden mb-8">
                    {/* Green Accent Decor */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary transform rotate-45 translate-x-32 -translate-y-32 opacity-20"></div>
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-secondary transform -rotate-45 -translate-x-16 translate-y-16 opacity-20"></div>

                    <div className="relative z-10 flex justify-between items-start">
                        <div>
                            <h1 className="text-4xl font-bold uppercase tracking-wider text-primary mb-2">THE JAISRI PRINT PACK</h1>
                            <div className="text-sm text-gray-700 leading-relaxed max-w-md">
                                941/1 Chairman P.K.S.A Arumugam Road,<br />
                                Sivakasi 626 189.<br />
                                Mobile: 9842719397<br />
                                Email: nrgjaisri@gmail.com
                            </div>
                            <div className="mt-4 flex gap-6 text-sm">
                                <div>
                                    <span className="text-gray-500 block text-xs uppercase">GSTIN</span>
                                    <span className="font-mono">33ALFPB8096D1ZB</span>
                                </div>
                                <div>
                                    <span className="text-gray-500 block text-xs uppercase">State</span>
                                    <span>33-Tamil Nadu</span>
                                </div>
                            </div>
                        </div>

                        {/* Right side could hold logo or just be empty/capitialize on the black theme */}
                        <div className="text-right">
                            {/* Optional: Add a stylized 'INVOICE' label or logo here if available */}
                        </div>
                    </div>
                </div>

                {/* Title & Meta */}
                <div className="flex justify-between items-start mt-8 px-4">
                    <div className="w-1/2">
                        <h3 className="text-primary font-bold text-lg mb-2">Bill To</h3>
                        <div className="text-xl font-bold text-gray-800">{invoice.customer_name}</div>
                        <div className="text-gray-600 whitespace-pre-line text-sm mt-1">{invoice.customer_address}</div>
                        <div className="mt-3 text-sm">
                            <span className="font-bold">GSTIN/UIN:</span> {invoice.gstin || 'N/A'}
                        </div>
                    </div>
                    <div className="w-1/2 text-right">
                        <h2 className="text-4xl font-bold text-gray-800 mb-4">Tax Invoice</h2>
                        <div className="flex justify-end gap-8 text-sm">
                            <div className="text-right">
                                <div className="font-bold text-gray-600">Invoice No.:</div>
                                <div className="font-bold text-gray-800">{invoice.invoice_number}</div>
                            </div>
                            <div className="text-right">
                                <div className="font-bold text-gray-600">Date:</div>
                                <div className="font-bold text-gray-800">{new Date(invoice.invoice_date).toLocaleDateString()}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Items Table */}
                <div className="mt-8">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-dark text-gray-900 text-sm uppercase">
                                <th className="p-3 text-left rounded-l-md w-10">#</th>
                                <th className="p-3 text-left">Item Name</th>
                                <th className="p-3 text-center">HSN/SAC</th>
                                <th className="p-3 text-center">Qty</th>
                                <th className="p-3 text-right">Price/Unit</th>
                                <th className="p-3 text-right">GST</th>
                                <th className="p-3 text-right rounded-r-md">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm text-gray-700">
                            {invoice.items.map((item, idx) => (
                                <tr key={idx} className="border-b border-gray-100">
                                    <td className="p-3 font-bold">{idx + 1}</td>
                                    <td className="p-3 font-medium">{item.description}</td>
                                    <td className="p-3 text-center">{item.hsn_sac}</td>
                                    <td className="p-3 text-center font-bold">{item.quantity}</td>
                                    <td className="p-3 text-right">₹{parseFloat(item.price_per_unit).toFixed(2)}</td>
                                    <td className="p-3 text-right text-xs">
                                        ₹{((item.quantity * item.price_per_unit * item.gst_rate) / 100).toFixed(2)} <br />
                                        <span className="text-gray-400">({item.gst_rate}%)</span>
                                    </td>
                                    <td className="p-3 text-right font-bold text-gray-900">₹{parseFloat(item.amount).toFixed(2)}</td>
                                </tr>
                            ))}
                            {/* Fill empty rows for aesthetics if needed */}
                            {Array.from({ length: Math.max(0, 5 - invoice.items.length) }).map((_, i) => (
                                <tr key={`empty-${i}`} className="border-b border-gray-50 h-10">
                                    <td colSpan="7"></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Totals Section */}
                <div className="flex mt-0">
                    <div className="w-2/3 p-4">
                        <div className="text-sm text-primary font-bold mb-1">Invoice Amount In Words</div>
                        <div className="text-gray-600 text-sm italic border-b pb-2 mb-4">
                            {formatCurrency(parseFloat(invoice.total_amount))}
                        </div>

                        <div className="text-sm text-primary font-bold mb-2">Terms And Conditions</div>
                        <div className="text-xs text-gray-500">
                            1. Certified that the particulars given above are true and correct<br />
                            2. Good once sold cannot be taken back on any account.<br />
                            3. Our responsibility ceases at the goods leaves our godown and we are not responsible for any loss or damage during transit<br />
                            4. Interest will be charged at 24% per annum, if the bill amount not paid within due date<br />
                            5. Subject to Sivakasi Jurisidiction.
                        </div>


                    </div>

                    <div className="w-1/3">
                        <div className="flex justify-between p-2 border-b border-gray-200 bg-gray-50">
                            <span className="text-sm font-bold text-gray-600">Sub Total</span>
                            <span className="text-sm font-bold">₹{subTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between p-2 border-b border-gray-200">
                            <span className="text-sm text-gray-600">Total GST</span>
                            <span className="text-sm">₹{totalTax.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between p-3 bg-primary text-white rounded-md mt-2">
                            <span className="font-bold">Total</span>
                            <span className="font-bold text-lg">₹{parseFloat(invoice.total_amount).toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between p-2 mt-2 text-sm border-t">
                            <span>Received</span>
                            <span>₹0.00</span>
                        </div>
                        <div className="flex justify-between p-2 text-sm font-bold">
                            <span>₹{parseFloat(invoice.total_amount).toFixed(2)}</span>
                        </div>

                        <div className="mt-12 text-xs font-bold text-gray-800 text-right">
                            For: THE JAISRI PRINT PACK
                            <div className="h-16 mt-2 border-b border-gray-300 w-40 ml-auto"></div>
                            Authorized Signatory
                        </div>
                    </div>
                </div>

                <div className="mt-8 text-center text-xs text-gray-400">
                    Powered by THE JAISRI PRINT PACK
                </div>
            </div>

            <style>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    #invoice-content, #invoice-content * {
                        visibility: visible;
                    }
                    #invoice-content {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        margin: 0;
                        padding: 20px;
                        box-shadow: none;
                    }
                }
            `}</style>
        </div>
    );
};

export default InvoicePreview;
