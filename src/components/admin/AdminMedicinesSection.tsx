import { useState, type FormEvent } from 'react';
import {
  Droplets,
  Eye,
  EyeOff,
  Pill,
  Plus,
  ShoppingBag,
  Syringe,
  Trash2,
  X,
} from 'lucide-react';
import { useClinicData } from '../../context/ClinicDataContext';
import { SafeImage } from '../SafeImage';
import type {
  InjectionItem,
  MedicineItem,
  MedicineOrderRecord,
  SyrupBottleItem,
} from '../../types';

const DEFAULT_TABLET_IMG = '/src/assets/images/tablet_card_pain_fever_1798030604784.jpg';
const DEFAULT_SYRUP_IMG = '/src/assets/images/syrup_card_amber_pine_1798030606179.jpg';
const DEFAULT_INJECTION_IMG = '/src/assets/images/injection_card_vitamin_b12_1798030725182.jpg';

const ORDER_BADGE: Record<MedicineOrderRecord['status'], string> = {
  'Order Placed': 'bg-amber-100 text-amber-800',
  Confirmed: 'bg-[#EDF3EE] text-[#1D3729]',
  Ready: 'bg-[#D5E3D8] text-[#1D3729]',
  Delivered: 'bg-[#1D3729] text-white',
  Cancelled: 'bg-red-100 text-red-700',
};

export function AdminMedicinesSection() {
  const {
    medicineTablets,
    syrupBottles,
    injections,
    orders,
    upsertTablet,
    toggleTabletHidden,
    deleteTablet,
    upsertSyrup,
    toggleSyrupHidden,
    deleteSyrup,
    upsertInjection,
    toggleInjectionHidden,
    deleteInjection,
    updateOrderStatus,
    deleteOrder,
  } = useClinicData();

  const [tab, setTab] = useState<'tablets' | 'syrups' | 'injections' | 'orders'>('tablets');
  const [addOpen, setAddOpen] = useState(false);

  // Add item form
  const [name, setName] = useState('');
  const [price, setPrice] = useState('PKR 250');
  const [detail, setDetail] = useState('');
  const [usage, setUsage] = useState('');
  const [image, setImage] = useState('');

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddItem = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (tab === 'tablets') {
      const item: MedicineItem = {
        id: `med-${Date.now()}`,
        name: name.trim(),
        category: 'Pain & Fever',
        form: 'Tablet',
        strength: detail.trim() || '500 mg',
        packSize: 'Pack of 10',
        price: price.trim() || 'PKR 150',
        usage: usage.trim() || 'Clinic-verified oral tablet.',
        prescription: 'OTC',
        image: image || DEFAULT_TABLET_IMG,
      };
      upsertTablet(item);
    } else if (tab === 'syrups') {
      const item: SyrupBottleItem = {
        id: `syrup-${Date.now()}`,
        name: name.trim(),
        purpose: detail.trim() || 'Daily Relief',
        volume: '120 ml',
        ageGroup: 'Adults & Children',
        flavor: 'Mint',
        price: price.trim() || 'PKR 280',
        dosageNote: usage.trim() || 'Sealed pharmacy syrup bottle.',
        bottleTone: 'pine',
        prescription: 'OTC',
        image: image || DEFAULT_SYRUP_IMG,
      };
      upsertSyrup(item);
    } else if (tab === 'injections') {
      const item: InjectionItem = {
        id: `inj-${Date.now()}`,
        name: name.trim(),
        category: 'Vitamin & Energy',
        route: detail.trim() || 'IM / IV Vial · 10 mL',
        packSize: 'Single Vial',
        storage: 'Store 2–8°C',
        price: price.trim() || 'PKR 350',
        usage: usage.trim() || 'Cold-chain verified sterile injection.',
        prescription: 'Clinic Administered',
        image: image || DEFAULT_INJECTION_IMG,
      };
      upsertInjection(item);
    }

    setName('');
    setPrice('PKR 250');
    setDetail('');
    setUsage('');
    setImage('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1813]">
            Medicines &amp; Pharmacy Orders
          </h1>
          <p className="text-[13.5px] text-[#526158]">
            Manage Tablets, Syrup Bottles, Injections, and incoming patient orders live.
          </p>
        </div>
        {tab !== 'orders' && (
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] font-semibold cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>
              Add {tab === 'tablets' ? 'Tablet' : tab === 'syrups' ? 'Syrup' : 'Injection'}
            </span>
          </button>
        )}
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 bg-white rounded-2xl border border-[#DCE3DD] p-1.5 sm:p-2">
        {[
          { id: 'tablets' as const, label: `Tablets (${medicineTablets.length})`, icon: Pill },
          { id: 'syrups' as const, label: `Syrup Bottles (${syrupBottles.length})`, icon: Droplets },
          { id: 'injections' as const, label: `Injections (${injections.length})`, icon: Syringe },
          { id: 'orders' as const, label: `Patient Orders (${orders.length})`, icon: ShoppingBag },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl text-[12px] sm:text-[13px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
              tab === id
                ? 'bg-[#1D3729] text-white'
                : 'text-[#526158] hover:bg-[#EDF3EE] hover:text-[#1D3729]'
            }`}
          >
            <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Product Grids */}
      {tab !== 'orders' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(tab === 'tablets'
            ? medicineTablets.map((m) => ({
                id: m.id,
                name: m.name,
                subtitle: `${m.form} · ${m.strength}`,
                price: m.price,
                image: m.image,
                hidden: m.hidden,
                onToggle: () => toggleTabletHidden(m.id),
                onDelete: () => deleteTablet(m.id),
              }))
            : tab === 'syrups'
            ? syrupBottles.map((s) => ({
                id: s.id,
                name: s.name,
                subtitle: `${s.volume} · ${s.purpose}`,
                price: s.price,
                image: s.image,
                hidden: s.hidden,
                onToggle: () => toggleSyrupHidden(s.id),
                onDelete: () => deleteSyrup(s.id),
              }))
            : injections.map((inj) => ({
                id: inj.id,
                name: inj.name,
                subtitle: inj.route,
                price: inj.price,
                image: inj.image,
                hidden: inj.hidden,
                onToggle: () => toggleInjectionHidden(inj.id),
                onDelete: () => deleteInjection(inj.id),
              }))
          ).map((item) => (
            <div
              key={item.id}
              className={`bg-white rounded-2xl border p-4 shadow-xs flex flex-col ${
                item.hidden ? 'border-amber-200 opacity-65' : 'border-[#DCE3DD]'
              }`}
            >
              <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#EDF3EE] mb-3">
                <SafeImage
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                  fallbackTitle={item.name}
                />
              </div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-[15px] font-bold text-[#0F1813] truncate">
                    {item.name}
                  </h3>
                  <p className="text-[12px] text-[#526158] truncate">{item.subtitle}</p>
                </div>
                <span className="text-[13.5px] font-bold text-[#1D3729] whitespace-nowrap tabular-nums">
                  {item.price}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4">
                <button
                  type="button"
                  onClick={item.onToggle}
                  className={`inline-flex items-center justify-center gap-1 h-9 rounded-lg text-[12.5px] font-semibold cursor-pointer ${
                    item.hidden
                      ? 'bg-[#E3ECE5] hover:bg-[#D5E3D8] text-[#1D3729]'
                      : 'bg-[#1D3729] hover:bg-[#14271D] text-white'
                  }`}
                >
                  {item.hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{item.hidden ? 'Show' : 'Hide'}</span>
                </button>
                <button
                  type="button"
                  onClick={item.onDelete}
                  className="inline-flex items-center justify-center gap-1 h-9 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[12.5px] font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Orders Table */}
      {tab === 'orders' && (
        <div className="bg-white rounded-2xl border border-[#DCE3DD] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13.5px]">
              <thead className="bg-[#EDF3EE] text-[#526158] text-[12px] uppercase">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Order</th>
                  <th className="px-4 py-3.5 font-semibold">Customer</th>
                  <th className="px-4 py-3.5 font-semibold">Product</th>
                  <th className="px-4 py-3.5 font-semibold">Total</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F0]">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#F6F7F4]">
                    <td className="px-5 py-3.5 font-semibold tabular-nums">{order.id}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#0F1813]">{order.customerName}</p>
                      <p className="text-[12px] text-[#526158] tabular-nums">{order.phoneNumber}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium">{order.productName}</p>
                      <p className="text-[12px] text-[#526158]">Qty {order.quantity} · {order.fulfillment}</p>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#1D3729] tabular-nums">
                      PKR {order.totalPrice.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold ${ORDER_BADGE[order.status]}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(
                            order.id,
                            e.target.value as MedicineOrderRecord['status']
                          )
                        }
                        className="h-8 px-2 rounded-lg border border-[#DCE3DD] text-[12px] mr-2"
                      >
                        <option value="Order Placed">Order Placed</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Ready">Ready</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => deleteOrder(order.id)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label="Delete order"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-[#526158]">
                      No medicine orders placed yet. Orders placed from the Medicines page appear here live.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Medicine Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4" onClick={() => setAddOpen(false)}>
          <form
            onSubmit={handleAddItem}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#0F1813]">
                Add {tab === 'tablets' ? 'Tablet / Capsule' : tab === 'syrups' ? 'Syrup Bottle' : 'Injection'}
              </h3>
              <button type="button" onClick={() => setAddOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Product Name" className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="PKR 250" className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" />
              <input type="text" value={detail} onChange={(e) => setDetail(e.target.value)} placeholder={tab === 'tablets' ? '500 mg' : tab === 'syrups' ? 'Cough Relief' : 'IM / IV Vial'} className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" />
            </div>
            <textarea rows={2} value={usage} onChange={(e) => setUsage(e.target.value)} placeholder="Short usage / dosage description..." className="w-full px-3 py-2 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" />
            <label className="block">
              <span className="block text-[12px] font-semibold mb-1">Optional Photo Upload</span>
              <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e.target.files?.[0])} className="w-full text-[12.5px]" />
            </label>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setAddOpen(false)} className="px-4 py-2 rounded-xl border border-[#DCE3DD] text-[13px] font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13px] font-semibold cursor-pointer">Add Product</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
