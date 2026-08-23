import React, { useState } from 'react';
import { Package, Truck, CheckCircle2, Clock, AlertCircle, PhoneCall, RefreshCw } from 'lucide-react';
import { OrderTrackingInfo } from '../types';

interface OrderTrackerViewProps {
  orderInfo: OrderTrackingInfo;
  onHelpRequest?: (issue: string) => void;
}

export const OrderTrackerView: React.FC<OrderTrackerViewProps> = ({
  orderInfo,
  onHelpRequest,
}) => {
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supportMessageSent, setSupportMessageSent] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Out for Delivery':
        return 'bg-amber-100 text-amber-800 border-amber-300 animate-pulse';
      case 'Shipped':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Delayed':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const handleEscalateSupport = () => {
    setSupportMessageSent(true);
    if (onHelpRequest) {
      onHelpRequest(`Help with order delay for ${orderInfo.orderId}`);
    }
  };

  return (
    <div id="order-tracker-card" className="bg-white rounded-2xl border border-emerald-200 shadow-md p-4 sm:p-5 my-3 text-left overflow-hidden">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-gray-900 text-sm sm:text-base">Order #{orderInfo.orderId}</h4>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${getStatusColor(orderInfo.currentStatus)}`}>
                {orderInfo.currentStatus}
              </span>
            </div>
            <p className="text-xs text-gray-500">Placed on {orderInfo.orderDate}</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[11px] text-gray-400 block">Expected Arrival</span>
          <span className="text-xs font-bold text-emerald-700">{orderInfo.expectedDelivery}</span>
        </div>
      </div>

      {/* Product Summary Mini Card */}
      <div className="flex items-center gap-3 my-3 p-2.5 bg-gray-50 rounded-xl border border-gray-100">
        <img
          src={orderInfo.productImage}
          alt={orderInfo.productName}
          className="w-12 h-12 object-cover rounded-lg shrink-0"
          referrerPolicy="no-referrer"
        />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-gray-900 truncate">{orderInfo.productName}</p>
          <p className="text-[11px] text-gray-500">Courier: {orderInfo.carrier} • Tracking #{orderInfo.trackingNumber}</p>
        </div>
      </div>

      {/* Timeline Steps */}
      <div className="py-2">
        <h5 className="text-xs font-bold text-gray-700 mb-3 flex items-center gap-1.5">
          <Truck className="w-3.5 h-3.5 text-emerald-600" />
          Live Tracking Timeline
        </h5>

        <div className="space-y-4 relative pl-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200">
          {orderInfo.steps.map((step, idx) => (
            <div key={idx} className="relative">
              <div className={`absolute -left-5 top-0.5 w-4 h-4 rounded-full border-2 bg-white flex items-center justify-center ${
                step.completed
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-gray-300'
              }`}>
                {step.completed && <CheckCircle2 className="w-3 h-3 text-white" />}
              </div>

              <div className="flex items-baseline justify-between">
                <span className={`text-xs font-bold ${step.current ? 'text-emerald-700' : step.completed ? 'text-gray-900' : 'text-gray-400'}`}>
                  {step.title} {step.current && '🔥'}
                </span>
                <span className="text-[10px] text-gray-400 font-medium">{step.date} • {step.time}</span>
              </div>
              <p className="text-[11px] text-gray-500 mt-0.5">{step.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Frustrated User / Help Bar */}
      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
          <span>Delivery issue or delay?</span>
        </div>

        {supportMessageSent ? (
          <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Mary is escalating your order!
          </span>
        ) : (
          <button
            onClick={handleEscalateSupport}
            className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
          >
            <PhoneCall className="w-3 h-3" /> Priority Help
          </button>
        )}
      </div>

    </div>
  );
};
