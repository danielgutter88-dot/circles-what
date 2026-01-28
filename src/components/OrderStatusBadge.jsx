const STATUS_MAP = {
  received: { label: 'Received', color: 'bg-blue-100 text-blue-700' },
  preparing: { label: 'Preparing', color: 'bg-yellow-100 text-yellow-700' },
  ready: { label: 'Ready', color: 'bg-green-100 text-green-700' },
  'out-for-delivery': { label: 'Out for Delivery', color: 'bg-purple-100 text-purple-700' },
  completed: { label: 'Completed', color: 'bg-gray-100 text-gray-700' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700' },
};

export default function OrderStatusBadge({ status, large }) {
  const info = STATUS_MAP[status] || { label: status, color: 'bg-gray-100 text-gray-700' };
  return (
    <span
      className={`badge ${info.color} ${large ? 'text-sm px-4 py-1.5' : ''}`}
    >
      {info.label}
    </span>
  );
}
