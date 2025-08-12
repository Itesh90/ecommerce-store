'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter, MoreHorizontal, Eye, Check, Truck, CheckCircle, XCircle } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Badge } from '@/components/ui/badge';
import { trpc } from '@/lib/trpc/client';

type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

type Order = {
  id: string;
  orderNumber: string;
  customer: {
    id: string;
    name: string;
    email: string;
  };
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
};

// Mock data - replace with actual data from your API
const mockOrders: Order[] = [
  {
    id: '1',
    orderNumber: 'ORD-2023-001',
    customer: {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
    },
    total: 125.99,
    status: 'processing',
    createdAt: '2023-06-15T10:30:00Z',
    updatedAt: '2023-06-15T10:30:00Z',
  },
  {
    id: '2',
    orderNumber: 'ORD-2023-002',
    customer: {
      id: '2',
      name: 'Jane Smith',
      email: 'jane@example.com',
    },
    total: 89.50,
    status: 'shipped',
    createdAt: '2023-06-14T15:45:00Z',
    updatedAt: '2023-06-14T16:30:00Z',
  },
  {
    id: '3',
    orderNumber: 'ORD-2023-003',
    customer: {
      id: '3',
      name: 'Bob Johnson',
      email: 'bob@example.com',
    },
    total: 210.75,
    status: 'delivered',
    createdAt: '2023-06-10T09:15:00Z',
    updatedAt: '2023-06-12T11:20:00Z',
  },
];

const statusOptions: { value: OrderStatus; label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }[] = [
  { value: 'pending', label: 'Pending', variant: 'outline' },
  { value: 'processing', label: 'Processing', variant: 'default' },
  { value: 'shipped', label: 'Shipped', variant: 'default' },
  { value: 'delivered', label: 'Delivered', variant: 'secondary' },
  { value: 'cancelled', label: 'Cancelled', variant: 'destructive' },
];

export default function OrdersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  
  // TODO: Uncomment when API is ready
  // const { data, isLoading } = trpc.order.list.useQuery({
  //   search: searchTerm,
  //   status: statusFilter !== 'all' ? statusFilter : undefined,
  //   page: 1,
  //   limit: 50,
  // });

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    // TODO: Replace with API call
    setOrders(orders.map(order => 
      order.id === orderId ? { ...order, status } : order
    ));
    
    // Example API call:
    // updateOrderStatusMutation.mutate(
    //   { id: orderId, status },
    //   {
    //     onSuccess: () => {
    //       toast({
    //         title: 'Success',
    //         description: 'Order status updated successfully',
    //       });
    //       // Invalidate orders query
    //       // utils.order.list.invalidate();
    //     },
    //     onError: (error) => {
    //       toast({
    //         title: 'Error',
    //         description: error.message,
    //         variant: 'destructive',
    //       });
    //     },
    //   }
    // );
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer.email.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: OrderStatus) => {
    const statusOption = statusOptions.find(opt => opt.value === status);
    return (
      <Badge variant={statusOption?.variant || 'outline'} className="capitalize">
        {status}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between space-y-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
            <p className="text-muted-foreground">
              Manage customer orders
            </p>
          </div>
        </div>

        <div className="rounded-md border bg-card">
          <div className="p-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search orders..."
                  className="w-full bg-background pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'all')}
                >
                  <option value="all">All Statuses</option>
                  {statusOptions.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[100px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">
                      <Link 
                        href={`/dashboard/orders/${order.id}`}
                        className="hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{order.customer.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {order.customer.email}
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(order.createdAt)}</TableCell>
                    <TableCell>${order.total.toFixed(2)}</TableCell>
                    <TableCell>{getStatusBadge(order.status)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Actions</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link 
                              href={`/dashboard/orders/${order.id}`} 
                              className="flex items-center"
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </Link>
                          </DropdownMenuItem>
                          
                          {order.status === 'pending' && (
                            <DropdownMenuItem
                              onClick={() => updateOrderStatus(order.id, 'processing')}
                            >
                              <Check className="mr-2 h-4 w-4" />
                              Mark as Processing
                            </DropdownMenuItem>
                          )}
                          
                          {order.status === 'processing' && (
                            <DropdownMenuItem
                              onClick={() => updateOrderStatus(order.id, 'shipped')}
                            >
                              <Truck className="mr-2 h-4 w-4" />
                              Mark as Shipped
                            </DropdownMenuItem>
                          )}
                          
                          {order.status === 'shipped' && (
                            <DropdownMenuItem
                              onClick={() => updateOrderStatus(order.id, 'delivered')}
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Mark as Delivered
                            </DropdownMenuItem>
                          )}
                          
                          {order.status !== 'cancelled' && order.status !== 'delivered' && (
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => updateOrderStatus(order.id, 'cancelled')}
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              Cancel Order
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    {searchTerm || statusFilter !== 'all' 
                      ? 'No orders found matching your criteria.'
                      : 'No orders found.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </DashboardLayout>
  );
}
