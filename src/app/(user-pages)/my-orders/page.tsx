'use client'

import { OrderApi } from '@/api/order'
import { orderQueryKeys } from '@/api/order/queryKeys'
import { GetUserOrdersResponse, UserOrder } from '@/api/order/types'
import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import CancelOrderModal from './CancelOrderModal'

const orderApi = new OrderApi()

type OrderStatus = 'DELIVERED' | 'OUT_FOR_DELIVERY' | 'ORDER_CONFIRMED' | 'BEING_PROCESSED' | 'CANCELLED'

interface OrderItem {
  id: string
  orderNumber: string
  date: string
  itemCount: number
  price: string
  image: string
  status: OrderStatus
}

// Map backend status to frontend OrderStatus
const mapBackendStatus = (backendStatus: string): OrderStatus => {
  const statusMap: Record<string, OrderStatus> = {
    DELIVERED: 'DELIVERED',
    OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
    CONFIRMED: 'ORDER_CONFIRMED',
    PENDING: 'BEING_PROCESSED',
    IN_PREPARATION: 'BEING_PROCESSED',
    CANCELLED: 'CANCELLED',
  }
  return statusMap[backendStatus] || 'BEING_PROCESSED'
}

// Format date from ISO string
const formatDate = (isoDate: string): string => {
  const date = new Date(isoDate)
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

// Convert backend UserOrder to frontend OrderItem
const convertUserOrderToOrderItem = (order: UserOrder): OrderItem => {
  return {
    id: order.order_id,
    orderNumber: order.order_number,
    date: formatDate(order.placed_at),
    itemCount: order.total_products,
    price: `PKR ${parseFloat(order.total_amount).toLocaleString()}`,
    image: order.first_product_image || '',
    status: mapBackendStatus(order.status),
  }
}

const statusConfig: Record<
  OrderStatus,
  {
    label: string
    textClass: string
    dotClass: string
    action?: { label: string; variant?: 'default' }
  }
> = {
  DELIVERED: {
    label: 'Delivered',
    textClass: 'text-[#45B136]',
    dotClass: 'bg-[#45B136]',
    action: { label: 'Re - order' },
  },
  OUT_FOR_DELIVERY: {
    label: 'Out for delivery',
    textClass: 'text-[#F59E0B]',
    dotClass: 'bg-[#F59E0B]',
  },
  ORDER_CONFIRMED: {
    label: 'Order confirmed',
    textClass: 'text-[#3B82F6]',
    dotClass: 'bg-[#3B82F6]',
    action: { label: 'Cancel order' },
  },
  BEING_PROCESSED: {
    label: 'Being processed',
    textClass: 'text-[#8B5CF6]',
    dotClass: 'bg-[#8B5CF6]',
  },
  CANCELLED: {
    label: 'Cancelled',
    textClass: 'text-[#DC2626]',
    dotClass: 'bg-[#DC2626]',
  },
}

interface OrderRowProps {
  order: OrderItem
  orderId: string
  onReorder: (orderId: string) => void
  onCancel: (orderId: string) => void
  isLoading: boolean
}

const OrderRow = ({ order, orderId, onReorder, onCancel, isLoading }: OrderRowProps) => {
  const [imageError, setImageError] = useState(false)
  const status = statusConfig[order.status]
  const hasImage = order.image && !imageError

  const handleActionClick = () => {
    if (isLoading) return
    if (order.status === 'DELIVERED') {
      onReorder(orderId)
    } else if (order.status === 'ORDER_CONFIRMED') {
      onCancel(orderId)
    }
  }

  return (
    <div className="grid grid-cols-12 items-start gap-y-6 py-10 md:py-12  border-b border-[#D9D3C8] last:border-b-0">
      <div className="col-span-12 md:col-span-8 flex flex-col sm:flex-row sm:items-start gap-5 md:gap-6">
        <div className="sm:w-[220px] sm:h-[140px] w-[170px] h-[110px] shrink-0  flex items-center justify-center overflow-hidden relative">
          {hasImage ? (
            <Image
              src={order.image}
              alt={`Order ${order.orderNumber}`}
              fill
              className="object-contain"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="text-center px-2">
              <p className="text-[#8E8A83] text-[12px] leading-[1.2]">Image arriving soon</p>
            </div>
          )}
        </div>

        <div className="pt-1">
          <h3 className="text-[20px] leading-6 text-[#252525] font-medium">
            <Link href={`/my-orders/${orderId}`} className="hover:underline">
              Order# {order.orderNumber}
            </Link>
          </h3>

          <div className="mt-3 flex flex-wrap items-center gap-5 text-[16px] leading-5 font-normal text-[#25252599]">
            <span>{order.date}</span>
            <span className="text-[#25252599]">•</span>
            <span>{order.itemCount} items</span>
          </div>
          <div className='flex justify-between w-full '>
            <p className="mt-10 text-[20px] leading-6 text-[#252525] tobia-medium">
              {order.price}
            </p>

          </div>
        </div>
      </div>

      <div className="col-span-12 md:col-span-4 flex flex-col items-start md:items-end gap-8 mt-1">
        <div className={`flex items-center gap-2 text-[16px] leading-5 ${status.textClass}`}>
          <span className={`w-[7px] h-[7px] rounded-full ${status.dotClass}`} />
          <span>{status.label}</span>
        </div>

        {status.action && (
          <button
            onClick={handleActionClick}
            disabled={isLoading}
            className="min-w-[130px] h-[50px] px-5 border border-[#6F695F] text-[#3A342C] text-[16px] leading-5 hover:bg-[#E8E2D7] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Processing...' : status.action.label}
          </button>
        )}
      </div>
      <div>
      </div>
    </div>
  )
}

const Breadcrumbs = () => {
  return (

    <nav className="flex items-center gap-2 max-w-[1440px] mx-auto px-5 sm:px-8 md:px-10 lg:px-14 xl:px-20 pt-5">
      <Link href="/" className="text-[14px] font-light text-[#25252599] hover:text-[#252525] transition-colors leading-5">
        Home
      </Link>
      <svg width="6" height="10" viewBox="0 0 6 10" fill="none">
        <path d="M1 1L5 5L1 9" stroke="#25252599" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Link href="/profile" className="text-[14px] font-light text-[#25252599] hover:text-[#252525] transition-colors leading-5">
        Profile
      </Link>
      <svg width="6" height="10" viewBox="0 0 6 10" fill="none">
        <path d="M1 1L5 5L1 9" stroke="#25252599" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-[14px] font-light text-[#252525] leading-5">
        My orders
      </span>
    </nav>
  )
}



export default function MyOrdersPage() {
  const queryClient = useQueryClient()
  const [actionError, setActionError] = useState<string | null>(null)
  const [cancelModalOpen, setCancelModalOpen] = useState(false)
  const [cancelTargetOrderId, setCancelTargetOrderId] = useState<string | null>(null)
  const {
    data: userOrders = [],
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: orderQueryKeys.userOrders(),
    queryFn: async () => {
      const response = await orderApi.getUserOrders<GetUserOrdersResponse>()
      return response.data?.data || []
    },
  })

  const reorderMutation = useMutation({
    mutationFn: (orderId: string) => orderApi.reorder(orderId),
    onMutate: () => {
      setActionError(null)
    },
    onSuccess: async (_result, orderId) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: orderQueryKeys.userOrders() }),
        queryClient.invalidateQueries({ queryKey: orderQueryKeys.userOrderDetail(orderId) }),
      ])
    },
    onError: (err) => {
      console.error('Failed to reorder:', err)
      setActionError(err instanceof Error ? err.message : 'Failed to reorder')
    },
  })

  const cancelOrderMutation = useMutation({
    mutationFn: (orderId: string) => orderApi.cancelOrder(orderId),
    onMutate: () => {
      setActionError(null)
    },
    onSuccess: async (_result, orderId) => {
      setCancelModalOpen(false)
      setCancelTargetOrderId(null)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: orderQueryKeys.userOrders() }),
        queryClient.invalidateQueries({ queryKey: orderQueryKeys.userOrderDetail(orderId) }),
      ])
    },
    onError: (err) => {
      console.error('Failed to cancel order:', err)
      setActionError(err instanceof Error ? err.message : 'Failed to cancel order')
    },
  })

  const handleReorder = (orderId: string) => {
    reorderMutation.mutate(orderId)
  }

  // const handleCancelOrder = (orderId: string) => {
  //   cancelOrderMutation.mutate(orderId)
  // }
  const handleCancelOrder = (orderId: string) => {
    setCancelTargetOrderId(orderId)
    setCancelModalOpen(true)
  }
  const orders = userOrders.map(convertUserOrderToOrderItem)
  const cancelTargetOrder = cancelTargetOrderId
    ? userOrders.find((o) => o.order_id === cancelTargetOrderId)
    : null
  if (isPending) {
    return (
      <section className="w-full bg-[#F6F2E8] min-h-screen">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-10 lg:px-14 xl:px-16 pt-8 md:pt-10 pb-14 md:pb-20">

          <h1 className="text-[34px] md:text-[40px] leading-[1.1] text-[#252525] font-normal">
            My orders
          </h1>
          <div className="mt-8 text-center text-[#8E8A83]">Loading your orders...</div>
        </div>
      </section>
    )
  }

  if (isError) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch orders'

    return (
      <section className="w-full bg-[#F6F2E8] min-h-screen">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-10 lg:px-14 xl:px-16 pt-8 md:pt-10 pb-14 md:pb-20">
          <h1 className="text-[34px] md:text-[40px] leading-[1.1] text-[#252525] font-normal">
            My orders
          </h1>
          <div className="mt-8 text-center text-red-600">Error: {errorMessage}</div>
        </div>
      </section>
    )
  }

  if (orders.length === 0) {
    return (
      <section className="w-full bg-[#F6F2E8] min-h-screen">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-10 lg:px-14 xl:px-16 pt-8 md:pt-10 pb-14 md:pb-20">

          <h1 className="text-[34px] md:text-[40px] leading-[1.1] text-[#252525] font-normal">
            My orders
          </h1>
          <div className="mt-8 flex flex-col justify-center text-center text-[#8E8A83]">
            <div className="flex flex-col items-center">

              <Image src="/images/empty-cart.png" alt="Curating your orders" width={392} height={345} className='sm:w-[392px] h-[345px] object-contain' />
              <h2 className='font-normla text-[32px] mt-10 mb-2 leading-10 text-[#252525] '>We couldn't locate those orders</h2>
              <p className='font-light text-[16px] leading-5 text-[#252525B8] max-w-[420px] mx-auto'>It looks like you haven't placed any orders yet. Start your journey with a beautiful baskit!</p>
            </div>

          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="w-full bg-[#F6F2E8] min-h-screen">
      <Breadcrumbs />
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-10 lg:px-14 xl:px-50 pt-8 md:pt-10 pb-14 md:pb-20">
        <h1 className="text-[28px]  leading-8 text-[#252525] tobia-medium">
          My orders
        </h1>

        {actionError && <div className="mt-6 text-center text-red-600">Error: {actionError}</div>}

        <div className="mt-5">
          {orders.map((order, index) => (
            // Keep row-level action loading tied to the specific order id
            <OrderRow
              key={order.id}
              order={order}
              orderId={userOrders[index]?.order_id || order.id}
              onReorder={handleReorder}
              onCancel={handleCancelOrder}
              isLoading={
                (reorderMutation.isPending && reorderMutation.variables === (userOrders[index]?.order_id || order.id)) ||
                (cancelOrderMutation.isPending &&
                  cancelOrderMutation.variables === (userOrders[index]?.order_id || order.id))
              }
            />
          ))}
        </div>
      </div>
      <CancelOrderModal
        isOpen={cancelModalOpen}
        onClose={() => { setCancelModalOpen(false); setCancelTargetOrderId(null) }}
        onConfirm={(_reason) => {
          if (cancelTargetOrderId) cancelOrderMutation.mutate(cancelTargetOrderId)
        }}
        isSubmitting={cancelOrderMutation.isPending}
        orderNumber={cancelTargetOrder?.order_number || '-'}
        receiverName='-'
        address='-'
        itemCount={cancelTargetOrder?.total_products || 0}
        totalAmount={cancelTargetOrder?.total_amount ? `PKR ${parseFloat(cancelTargetOrder.total_amount).toLocaleString()}` : '-'}
      />
    </section>
  )
}
