'use client';
import { useCart } from '@/context/CartContext';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function CartDrawer({ isOpen, onClose }) {
  const { cartItems, removeFromCart, updateQuantity, cartTotal } = useCart();
  const router = useRouter();

  if (!isOpen) return null;

  const handleCheckout = () => {
    onClose();
    router.push('/checkout');
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-[100] backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* Drawer */}
      <div className="fixed top-0 right-0 h-full w-full max-w-md bg-surface z-[110] shadow-2xl flex flex-col animate-slide-left">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-muted">
          <h2 className="text-xl font-semibold text-primary flex items-center gap-2">
            <ShoppingBag size={20} /> Your Cart ({cartItems.length})
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-primary transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-grow overflow-y-auto p-6 space-y-6">
          {cartItems.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500 mb-4">Your cart is empty.</p>
              <button
                onClick={() => {
                  onClose();
                  router.push('/shop');
                }}
                className="bg-primary text-white px-6 py-2 rounded font-medium hover:bg-black transition-colors"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            cartItems.map(item => (
              <div
                key={`${item._id}-${item.size}-${item.color}`}
                className="flex gap-4 bg-background p-3 rounded-xl border border-muted relative"
              >
                <div className="w-20 h-24 bg-white rounded-lg overflow-hidden flex-shrink-0">
                  <img
                    src={
                      item.images?.[0] ||
                      'https://images.unsplash.com/photo-1523381210434-271e8be1f52b'
                    }
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-grow flex flex-col justify-between">
                  <div>
                    <h4 className="font-medium text-primary text-sm line-clamp-1">
                      {item.name}
                    </h4>
                    <p className="text-xs text-gray-500 mt-1">
                      {item.size} / {item.color}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center border border-muted rounded bg-white">
                      <button
                        onClick={() =>
                          updateQuantity(
                            item._id,
                            item.size,
                            item.color,
                            item.quantity - 1
                          )
                        }
                        className="px-2 py-1 text-gray-500 hover:bg-muted"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-3 py-1 text-xs font-medium">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateQuantity(
                            item._id,
                            item.size,
                            item.color,
                            item.quantity + 1
                          )
                        }
                        className="px-2 py-1 text-gray-500 hover:bg-muted"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <p className="font-semibold text-primary text-sm">
                      ৳{item.price.toLocaleString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() =>
                    removeFromCart(item._id, item.size, item.color)
                  }
                  className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="p-6 border-t border-muted bg-surface">
            <div className="flex justify-between font-bold text-primary text-lg mb-4">
              <span>Subtotal</span>
              <span>৳{cartTotal.toLocaleString()}</span>
            </div>
            <p className="text-xs text-gray-500 mb-4 text-center">
              Shipping & taxes calculated at checkout
            </p>
            <button
              onClick={handleCheckout}
              className="w-full bg-primary text-white py-4 rounded-xl font-semibold hover:bg-black transition-colors uppercase tracking-wider"
            >
              Go to Checkout
            </button>
          </div>
        )}
      </div>
    </>
  );
}
