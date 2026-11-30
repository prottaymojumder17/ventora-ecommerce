'use client';

import { useState } from 'react';
import Link from 'next/link';

import { useCart } from '@/context/CartContext';

import { Trash2, ArrowRight, ShieldCheck } from 'lucide-react';

import Toast from '@/components/Toast';

export default function CartPage() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    cartSubtotal,
    cartLoading
  } = useCart();

  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [processing, setProcessing] = useState(false);

  const showMessage = message => {
    setToastMsg(message);
    setShowToast(true);
  };

  const handleRemove = async item => {
    try {
      await removeFromCart(
        item.productId || item._id,
        item.selectedSize,
        item.selectedColor
      );

      showMessage('Item removed from cart');
    } catch (error) {
      showMessage(error.response?.data?.message || 'Unable to remove item');
    }
  };

  const handleQuantity = async (item, quantity) => {
    try {
      setProcessing(true);

      await updateQuantity(
        item.productId || item._id,
        quantity,
        item.selectedSize,
        item.selectedColor
      );
    } catch (error) {
      showMessage(error.response?.data?.message || 'Unable to update quantity');
    } finally {
      setProcessing(false);
    }
  };

  if (cartLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading your cart...</p>
      </main>
    );
  }

  return (
    <main className="bg-background min-h-screen pb-20 pt-10 w-full">
      <div className="w-full px-4 sm:px-6 lg:px-8 max-w-[1920px] mx-auto">
        <h1 className="text-3xl font-light text-primary mb-8 uppercase tracking-widest">
          Shopping Cart
        </h1>

        {cartItems.length === 0 ? (
          <div className="text-center py-20 bg-surface rounded-2xl border border-muted w-full">
            <p className="text-gray-500 mb-6 text-lg">Your cart is empty.</p>

            <Link
              href="/shop"
              className="bg-primary text-white px-8 py-3 rounded font-medium hover:bg-black transition-colors inline-block"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8 w-full">
            <div className="flex-grow space-y-4">
              {cartItems.map(item => (
                <div
                  key={`${item.productId || item._id}-${item.selectedSize || ''}-${item.selectedColor || ''}`}
                  className="flex flex-col sm:flex-row gap-6 bg-surface p-6 rounded-xl border border-muted shadow-sm items-center w-full"
                >
                  <div className="w-32 h-32 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={
                        item.images?.[0] ||
                        'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=200'
                      }
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between h-full w-full">
                    <div className="flex justify-between items-start w-full">
                      <div>
                        <h3 className="font-semibold text-lg text-primary">
                          {item.name}
                        </h3>

                        <p className="text-sm text-gray-500 mt-2">
                          {item.selectedSize && (
                            <span className="mr-4">
                              Size:{' '}
                              <span className="font-medium text-primary">
                                {item.selectedSize}
                              </span>
                            </span>
                          )}

                          {item.selectedColor && (
                            <span>
                              Color:{' '}
                              <span className="font-medium text-primary">
                                {item.selectedColor}
                              </span>
                            </span>
                          )}
                        </p>
                      </div>

                      <button
                        disabled={processing}
                        onClick={() => handleRemove(item)}
                        className="text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
                        aria-label="Remove product"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>

                    <div className="flex justify-between items-end mt-6 w-full">
                      <div className="flex items-center border border-muted rounded-md bg-background">
                        <button
                          disabled={processing}
                          onClick={() =>
                            handleQuantity(item, item.quantity - 1)
                          }
                          className="px-4 py-2 text-gray-500 hover:bg-muted disabled:opacity-50"
                        >
                          -
                        </button>

                        <span className="px-4 py-2 text-sm font-medium">
                          {item.quantity}
                        </span>

                        <button
                          disabled={processing || item.quantity >= 99}
                          onClick={() =>
                            handleQuantity(item, item.quantity + 1)
                          }
                          className="px-4 py-2 text-gray-500 hover:bg-muted disabled:opacity-50"
                        >
                          +
                        </button>
                      </div>

                      <p className="font-semibold text-xl text-primary">
                        ৳{item.price * item.quantity}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="w-full lg:w-[400px] flex-shrink-0">
              <div className="bg-surface p-8 rounded-xl border border-muted shadow-sm sticky top-24">
                <h2 className="text-xl font-semibold text-primary mb-6 uppercase tracking-wider">
                  Order Summary
                </h2>

                <div className="space-y-4 text-sm mb-6 border-b border-muted pb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>

                    <span className="font-medium text-primary">
                      ৳{cartSubtotal}
                    </span>
                  </div>

                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>

                    <span className="text-accent font-medium">
                      Calculated at checkout
                    </span>
                  </div>
                </div>

                <div className="flex justify-between font-semibold text-primary text-xl mb-8">
                  <span>Total</span>

                  <span>৳{cartSubtotal}</span>
                </div>

                <Link
                  href="/checkout"
                  className="w-full bg-primary text-white py-4 rounded font-medium hover:bg-black transition-colors flex items-center justify-center gap-2 uppercase tracking-wider"
                >
                  Proceed to Checkout
                  <ArrowRight size={18} />
                </Link>

                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-500">
                  <ShieldCheck size={16} />
                  Secure Checkout
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {showToast && (
        <Toast message={toastMsg} onClose={() => setShowToast(false)} />
      )}
    </main>
  );
}
