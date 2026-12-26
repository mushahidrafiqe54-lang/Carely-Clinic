import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { CLINIC_CONTACT } from '../data/clinicData';
import { SafeImage } from './SafeImage';
import type { MedicineOrderRecord, PharmacyProduct } from '../types';

export const MEDICINE_ORDERS_STORAGE_KEY = 'carely_medicine_orders_v1';

export function parsePricePkr(priceStr: string): number {
  const num = parseInt(priceStr.replace(/[^\d]/g, ''), 10);
  return Number.isNaN(num) ? 0 : num;
}

export function formatPricePkr(amount: number): string {
  return `PKR ${amount.toLocaleString('en-US')}`;
}

export function loadStoredOrders(): MedicineOrderRecord[] {
  try {
    const raw = localStorage.getItem(MEDICINE_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredOrders(orders: MedicineOrderRecord[]): void {
  try {
    localStorage.setItem(MEDICINE_ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // ignore storage quota errors
  }
}

interface OrderMedicineModalProps {
  product: PharmacyProduct | null;
  onClose: () => void;
  onOrderPlaced?: (order: MedicineOrderRecord) => void;
}

export function OrderMedicineModal({
  product,
  onClose,
  onOrderPlaced,
}: OrderMedicineModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [fulfillment, setFulfillment] = useState<'Clinic Pickup' | 'Home Delivery'>('Home Delivery');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<MedicineOrderRecord | null>(null);

  useEffect(() => {
    if (product) {
      setQuantity(1);
      setError('');
      setConfirmedOrder(null);
    }
  }, [product]);

  if (!product) return null;

  const unitPrice = parsePricePkr(product.price);
  const totalPrice = unitPrice * quantity;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (phoneNumber.replace(/\D/g, '').length < 8) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (fulfillment === 'Home Delivery' && !address.trim()) {
      setError('Please enter your delivery address.');
      return;
    }

    setError('');
    const newOrder: MedicineOrderRecord = {
      id: `ORD-${Date.now().toString().slice(-5)}`,
      productId: product.id,
      productName: product.name,
      productKind: product.kind,
      productImage: product.image,
      unitPrice,
      quantity,
      totalPrice,
      customerName: customerName.trim(),
      phoneNumber: phoneNumber.trim(),
      fulfillment,
      address: fulfillment === 'Home Delivery' ? address.trim() : undefined,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString(),
      status: 'Order Placed',
    };

    const existing = loadStoredOrders();
    saveStoredOrders([newOrder, ...existing]);
    setConfirmedOrder(newOrder);
    onOrderPlaced?.(newOrder);
  };

  const whatsappConfirmUrl = confirmedOrder
    ? `https://wa.me/${CLINIC_CONTACT.whatsappNumber}?text=${encodeURIComponent(
        `Hello Dr. Saleem Tabani Clinic, I placed an order (${confirmedOrder.id}):\n- Item: ${confirmedOrder.productName} (${confirmedOrder.productKind})\n- Quantity: ${confirmedOrder.quantity}\n- Total: ${formatPricePkr(confirmedOrder.totalPrice)}\n- Option: ${confirmedOrder.fulfillment}${confirmedOrder.address ? `\n- Address: ${confirmedOrder.address}` : ''}\n- Name: ${confirmedOrder.customerName}\n- Phone: ${confirmedOrder.phoneNumber}`
      )}`
    : '';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0F1813]/65 backdrop-blur-sm p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-[26px] sm:rounded-[30px] max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Dark Forest Green Modal Top Band */}
        <div className="bg-[#1D3729] text-white px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-3 sm:gap-4 sticky top-0 z-10">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-white/12 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[12px] text-[#B9CEC0]">Clinic Pharmacy Order</p>
              <h2 id="order-modal-title" className="text-[17px] sm:text-[19px] font-bold tracking-[-0.02em] truncate">
                {confirmedOrder ? 'Order Confirmed' : 'Order Medicine'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Close order modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6">
          {confirmedOrder ? (
            <div className="text-center py-2">
              <div className="w-14 h-14 rounded-full bg-[#E3ECE5] text-[#1D3729] flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <p className="text-[12.5px] font-semibold text-[#6F8877] mb-1 tabular-nums">
                Order ID: {confirmedOrder.id}
              </p>
              <h3 className="text-[22px] font-bold text-[#0F1813] mb-2">
                Thank you, {confirmedOrder.customerName}!
              </h3>
              <p className="text-[14px] leading-relaxed text-[#526158] mb-5">
                Your order has been saved. Our pharmacist Fahad Riaz will confirm stock and preparation shortly on{' '}
                <span className="font-semibold text-[#0F1813] tabular-nums">
                  {confirmedOrder.phoneNumber}
                </span>
                .
              </p>

              <div className="rounded-2xl bg-[#F4F8F5] border border-[#DCE3DD] p-4 flex items-center gap-4 text-left mb-6">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#E3ECE5] shrink-0">
                  <SafeImage
                    src={confirmedOrder.productImage}
                    alt={confirmedOrder.productName}
                    className="w-full h-full object-cover"
                    fallbackTitle={confirmedOrder.productName}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14.5px] font-bold text-[#0F1813] truncate">
                    {confirmedOrder.productName}
                  </p>
                  <p className="text-[12.5px] text-[#526158] tabular-nums">
                    Qty {confirmedOrder.quantity} · {confirmedOrder.fulfillment}
                  </p>
                  <p className="text-[14.5px] font-bold text-[#1D3729] mt-0.5 tabular-nums">
                    Total: {formatPricePkr(confirmedOrder.totalPrice)}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={whatsappConfirmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[14px] font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 rounded-full bg-[#E3ECE5] hover:bg-[#D5E3D8] text-[#1D3729] text-[14px] font-semibold transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Selected Item Card with Studio Image */}
              <div className="rounded-2xl bg-[#F4F8F5] border border-[#DCE3DD] p-3 sm:p-3.5 flex items-center gap-3 sm:gap-4">
                <div className="w-16 h-14 sm:w-20 sm:h-16 rounded-xl overflow-hidden bg-[#E3ECE5] shrink-0">
                  <SafeImage
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    fallbackTitle={product.name}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] sm:text-[11.5px] font-semibold text-[#6F8877] truncate">
                    {product.kind} · {product.prescription}
                  </p>
                  <p className="text-[14.5px] sm:text-[15.5px] font-bold text-[#0F1813] leading-snug truncate">
                    {product.name}
                  </p>
                  <p className="text-[12px] sm:text-[12.5px] text-[#526158] truncate">{product.subtitle}</p>
                </div>
                <span className="text-[14px] sm:text-[15px] font-bold text-[#1D3729] shrink-0 tabular-nums">
                  {product.price}
                </span>
              </div>

              {/* Quantity & Total Row */}
              <div className="flex items-center justify-between gap-4 py-2 px-1">
                <div>
                  <p className="text-[13.5px] font-semibold text-[#0F1813]">Quantity</p>
                  <p className="text-[12px] text-[#6F7D74]">Select number of packs/bottles</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-full bg-[#EDF3EE] hover:bg-[#DCE7DE] text-[#1D3729] flex items-center justify-center cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-6 text-center text-[15px] font-bold text-[#0F1813] tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="w-9 h-9 rounded-full bg-[#EDF3EE] hover:bg-[#DCE7DE] text-[#1D3729] flex items-center justify-center cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Delivery vs Pickup Switch */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setFulfillment('Home Delivery')}
                  className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2.5 sm:px-3 rounded-xl text-[12.5px] sm:text-[13.5px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    fulfillment === 'Home Delivery'
                      ? 'bg-[#1D3729] text-white border-[#1D3729]'
                      : 'bg-white text-[#4C5C52] border-[#D7E0D8] hover:bg-[#F3F7F4]'
                  }`}
                >
                  <Truck className="w-4 h-4 shrink-0" />
                  <span>Home Delivery</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillment('Clinic Pickup')}
                  className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2.5 sm:px-3 rounded-xl text-[12.5px] sm:text-[13.5px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    fulfillment === 'Clinic Pickup'
                      ? 'bg-[#1D3729] text-white border-[#1D3729]'
                      : 'bg-white text-[#4C5C52] border-[#D7E0D8] hover:bg-[#F3F7F4]'
                  }`}
                >
                  <Store className="w-4 h-4 shrink-0" />
                  <span>Clinic Pickup</span>
                </button>
              </div>

              {/* Customer Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#35463C] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Ali Raza"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DED6] bg-[#FAFBF9] text-[14px] text-[#0F1813] focus:outline-none focus:border-[#1D3729]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#35463C] mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+92 300 0000000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DED6] bg-[#FAFBF9] text-[14px] text-[#0F1813] focus:outline-none focus:border-[#1D3729]"
                  />
                </div>
              </div>

              {fulfillment === 'Home Delivery' && (
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#35463C] mb-1">
                    Delivery Address
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Street / Area, Lahore"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DED6] bg-[#FAFBF9] text-[14px] text-[#0F1813] focus:outline-none focus:border-[#1D3729]"
                  />
                </div>
              )}

              <div>
                <label className="block text-[12.5px] font-semibold text-[#35463C] mb-1">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Prescription reference or preferred time"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DED6] bg-[#FAFBF9] text-[14px] text-[#0F1813] focus:outline-none focus:border-[#1D3729]"
                />
              </div>

              {error && (
                <p className="text-[13px] font-medium text-[#9E2A2B] bg-[#FDF1F1] border border-[#F5D3D3] rounded-xl px-3.5 py-2">
                  {error}
                </p>
              )}

              {/* Total & Submit */}
              <div className="pt-3 border-t border-[#E6ECE7] flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div>
                  <p className="text-[12px] text-[#6F7D74]">Total Amount</p>
                  <p className="text-[20px] font-bold text-[#1D3729] tabular-nums">
                    {formatPricePkr(totalPrice)}
                  </p>
                </div>
                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[14px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Confirm Order</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
