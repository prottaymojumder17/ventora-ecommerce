'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle, Package, ArrowRight, Printer } from 'lucide-react';
import { formatPrice } from '@/lib/formatPrice';

export default function OrderSuccessPage() {
  const [orderData, setOrderData] = useState(null);

  useEffect(() => {
    const savedOrder = localStorage.getItem('lastOrder');

    if (savedOrder) {
      try {
        setOrderData(JSON.parse(savedOrder));
      } catch (error) {
        console.error('Failed to parse order data:', error);
      }
    }
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <main className="bg-background min-h-screen flex items-center justify-center px-4 w-full py-20 print:bg-white print:py-0 print:block">
      {/* Print CSS */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 8mm;
          }

          html,
          body {
            width: 100% !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
            overflow: visible !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          body * {
            visibility: hidden;
          }

          #printable-invoice,
          #printable-invoice * {
            visibility: visible;
          }

          #printable-invoice {
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;

            border: none !important;
            border-radius: 0 !important;
            box-shadow: none !important;

            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }

          #printable-invoice > div {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }

          #printable-invoice table {
            width: 100% !important;
            border-collapse: collapse !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }

          #printable-invoice tr,
          #printable-invoice td,
          #printable-invoice th {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }

          #printable-invoice .invoice-header {
            padding: 20px !important;
          }

          #printable-invoice .invoice-body {
            padding: 20px !important;
          }

          #printable-invoice .invoice-section {
            margin-bottom: 20px !important;
            padding-bottom: 20px !important;
          }

          #printable-invoice .invoice-footer {
            padding: 12px !important;
          }

          #printable-invoice .invoice-items th,
          #printable-invoice .invoice-items td {
            padding: 10px !important;
          }

          #printable-invoice .invoice-totals {
            padding: 16px !important;
          }

          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="w-full max-w-4xl">
        {/* Success Message */}
        <div className="text-center mb-10 no-print">
          <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={48} className="text-green-500" />
          </div>

          <h1 className="text-4xl font-light text-primary mb-4">
            Thank You for Your Order!
          </h1>

          <p className="text-gray-500 text-lg">
            Your order has been placed successfully.
          </p>
        </div>

        {/* Invoice Area */}
        {orderData && (
          <div
            id="printable-invoice"
            className="bg-white rounded-3xl border border-muted shadow-xl overflow-hidden mb-10"
          >
            {/* Invoice Header */}
            <div className="invoice-header bg-primary p-8 text-white flex justify-between items-start">
              <div>
                <h2 className="text-4xl font-bold tracking-widest uppercase mb-3 text-accent">
                  Ventora.
                </h2>

                <p className="text-gray-300 text-sm leading-relaxed">
                  123 Fashion Street, Gulshan
                  <br />
                  Dhaka 1212, Bangladesh
                  <br />
                  support@ventora.com | +880 1712 345678
                </p>
              </div>

              <div className="text-right">
                <h3 className="text-2xl font-light mb-2 text-white">
                  PAYMENT SLIP
                </h3>

                <div className="bg-white/10 p-3 rounded-lg border border-white/20">
                  <p className="text-sm text-gray-300 mb-1">Order Number:</p>

                  <p className="font-mono text-xl text-white font-bold">
                    #{orderData._id?.slice(-8).toUpperCase()}
                  </p>
                </div>
              </div>
            </div>

            {/* Invoice Body */}
            <div className="invoice-body p-8">
              {/* Customer & Payment Info */}
              <div className="invoice-section grid grid-cols-1 md:grid-cols-2 gap-10 mb-8 border-b border-gray-100 pb-8">
                {/* Customer Information */}
                <div>
                  <h4 className="text-xs font-bold text-accent uppercase tracking-wider mb-3 border-b border-accent/20 pb-1 inline-block">
                    Billed To
                  </h4>

                  <p className="font-semibold text-primary text-xl mb-1">
                    {orderData.shippingAddress?.fullName}
                  </p>

                  <p className="text-gray-600 text-sm mb-1">
                    Phone: {orderData.shippingAddress?.phone}
                  </p>

                  <p className="text-gray-600 text-sm mb-1">
                    Address: {orderData.shippingAddress?.address}
                  </p>

                  <p className="text-gray-600 text-sm">
                    {orderData.shippingAddress?.city}{' '}
                    {orderData.shippingAddress?.postalCode}
                  </p>
                </div>

                {/* Payment Details */}
                <div className="md:text-right">
                  <h4 className="text-xs font-bold text-accent uppercase tracking-wider mb-3 border-b border-accent/20 pb-1 inline-block">
                    Payment Details
                  </h4>

                  <p className="text-sm text-gray-600 mb-1">
                    Date:{' '}
                    <span className="font-medium text-primary">
                      {orderData.createdAt
                        ? new Date(orderData.createdAt).toLocaleDateString()
                        : ''}
                    </span>
                  </p>

                  <p className="text-sm text-gray-600 mb-1">
                    Method:{' '}
                    <span className="font-medium text-primary">
                      {orderData.paymentMethod}
                    </span>
                  </p>

                  <p className="text-sm text-gray-600">
                    Status:{' '}
                    <span className="font-bold text-orange-500 uppercase">
                      {orderData.status}
                    </span>
                  </p>
                </div>
              </div>

              {/* Items Table */}
              <div className="invoice-section mb-8">
                <table className="invoice-items w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-600 text-sm">
                      <th className="py-4 px-4 font-semibold rounded-tl-lg">
                        Item Description
                      </th>

                      <th className="py-4 px-4 font-semibold text-center">
                        Qty
                      </th>

                      <th className="py-4 px-4 font-semibold text-right">
                        Price
                      </th>

                      <th className="py-4 px-4 font-semibold text-right rounded-tr-lg">
                        Total
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {orderData.orderItems?.map((item, idx) => (
                      <tr
                        key={idx}
                        className="border-b border-gray-100 text-sm"
                      >
                        <td className="py-4 px-4">
                          <p className="font-semibold text-primary">
                            {item.name}
                          </p>

                          {(item.size || item.color) && (
                            <p className="text-xs text-gray-500 mt-1">
                              {item.size && `Size: ${item.size}`}{' '}
                              {item.color && `| Color: ${item.color}`}
                            </p>
                          )}
                        </td>

                        <td className="py-4 px-4 text-center text-gray-700">
                          {item.quantity}
                        </td>

                        <td className="py-4 px-4 text-right text-gray-700">
                          ৳{formatPrice(item.price)}
                        </td>

                        <td className="py-4 px-4 text-right font-medium text-primary">
                          ৳{formatPrice(item.price * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals Box */}
              <div className="flex justify-end">
                <div className="invoice-totals w-full md:w-1/2 bg-gray-50 p-6 rounded-2xl border border-gray-100">
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>

                      <span className="font-medium">
                        ৳{formatPrice(orderData.itemsPrice)}
                      </span>
                    </div>

                    <div className="flex justify-between text-gray-600">
                      <span>Shipping Fee</span>

                      <span className="font-medium">
                        ৳{formatPrice(orderData.shippingPrice)}
                      </span>
                    </div>

                    {orderData.discount > 0 && (
                      <div className="flex justify-between text-green-600 font-medium">
                        <span>Discount</span>

                        <span>-৳{formatPrice(orderData.discount)}</span>
                      </div>
                    )}

                    <div className="flex justify-between font-bold text-primary text-xl border-t border-gray-200 pt-4 mt-2">
                      <span>Total Paid</span>

                      <span className="text-accent">
                        ৳{formatPrice(orderData.totalPrice)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="invoice-footer bg-primary/5 p-5 text-center text-xs text-gray-500 border-t border-gray-100">
              <p className="font-medium text-primary mb-1">
                Thank you for shopping with Ventora.
              </p>

              <p>
                This is a computer-generated invoice. No signature is required.
              </p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center no-print">
          <button
            onClick={handlePrint}
            className="bg-primary text-white px-8 py-4 rounded-xl font-medium hover:bg-black transition-colors flex items-center justify-center gap-2"
          >
            <Printer size={18} />
            Download / Print Slip
          </button>

          <Link
            href="/account"
            className="bg-surface border border-muted text-primary px-8 py-4 rounded-xl font-medium hover:border-accent transition-colors flex items-center justify-center gap-2"
          >
            <Package size={18} />
            Track Order
          </Link>

          <Link
            href="/shop"
            className="bg-surface border border-muted text-primary px-8 py-4 rounded-xl font-medium hover:border-accent transition-colors flex items-center justify-center gap-2"
          >
            Continue Shopping
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </main>
  );
}
