import { useEffect } from 'react'
import './App.css'
import { apiFetch } from './api/client'
import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import Home from './pages/Home'
import Store from './pages/Store'
import ProductDetail from './pages/ProductDetail'
import Login from './pages/Login'
import Register from './pages/Register'
import NotFound from './pages/NotFound'
import Cart from './pages/Cart'
import ProtectedRoute from './routes/ProtectedRoute'
import Checkout from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'
import Orders from './pages/Orders'
import OrderDetail from './pages/OrderDetail'
import AdminRoute from './routes/AdminRoute'
import AdminLayout from './components/AdminLayout'
import AdminHome from './pages/admin/AdminHome'
import AdminProducts from './pages/admin/AdminProducts'
import AdminOrders from './pages/admin/AdminOrders'

export default function App() {
  return (
    <Routes>
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path='/admin' element={<AdminHome />} />
          <Route path='/admin/products' element={<AdminProducts />} />
          <Route path='/admin/orders' element={<AdminOrders />} />
        </Route>
      </Route>
      <Route element={<Layout />}>
        <Route path='/' element={<Home />} />
        <Route path='/store' element={<Store />} />
        <Route path='/sneakers/:id' element={<ProductDetail />} />
        <Route path='/login' element={<Login />} />
        <Route path='/register' element={<Register />} />
        <Route element={<ProtectedRoute />}>
          <Route path='/cart' element={<Cart />} />
          <Route path='/checkout' element={<Checkout />} />
          <Route path='/order-success' element={<OrderSuccess />} />
          <Route path='/orders' element={<Orders />} />
          <Route path='/orders/:id' element={<OrderDetail />} />
        </Route>
        <Route path='*' element={<NotFound />} />
      </Route>
    </Routes>
  )
}
