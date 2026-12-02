const { error } = require('node:console');
const prisma = require('../lib/prisma');

const validTransitions = {
    PENDING: ['SHIPPED', 'CANCELLED'],
    SHIPPED: ['OUT_FOR_DELIVERY'],
    OUT_FOR_DELIVERY: ['DELIVERED'],
    DELIVERED: ['RETURN_REQUESTED'],
    CANCELLED: [],
    RETURN_REQUESTED: [],
};

const userAllowedStatuses = ['CANCELLED', 'RETURN_REQUESTED'];

const orderInclude = {
    orderItems: {
        include: {
            variant: {
                include: {
                    colorway: {include: {sneaker: true, images: true}},
                },
            },
        },
    },
}

async function checkout(req, res) {
    try {
        const { shippingName, shippingPhone, shippingAddress } = req.body ?? {}

        const name = String(shippingName ?? '').trim()
        const phone = String(shippingPhone ?? '').trim()
        const address = String(shippingAddress ?? '').trim()

        if (!name || !address) {
            return res.status(400).json({error: 'Name and delivery address are required'})
        }

        if (phone.replace(/\D/g, '').length < 10) {
            return res.status(400).json({error: 'Enter a valid phone number'})
        }

        const cart = await prisma.cart.findUnique({
            where: {userId: req.user.userId},
            include: {
                cartItems: {
                    include: {variant: true},
                },
            },
        });

        if (!cart || cart.cartItems.length === 0) {
            return res.status(400).json({error: 'Your cart is empty'});
        }

        const order = await prisma.$transaction(async(tx) => {
            for (const item of cart.cartItems) {
                if (item.quantity > item.variant.stock) {
                    throw new Error(`Insufficient stock for variant ${item.variantId}`);
                }
            }

            const newOrder = await tx.order.create({
                data: {
                    userId: req.user.userId,
                    status: 'PENDING',
                    shippingName: name,
                    shippingPhone: phone,
                    shippingAddress: address,
                    orderItems: {
                        create: cart.cartItems.map((item) => ({
                            variantId: item.variantId,
                            quantity: item.quantity,
                            purchasedPrice: item.variant.discountedPrice,
                        })),
                    },
                },
            });

            for (const item of cart.cartItems) {
                await tx.sneakerVariant.update({
                    where: {id: item.variantId},
                    data: {
                        stock: {decrement: item.quantity},
                    },
                });
            }

            await tx.cartItem.deleteMany({
                where: {cartId: cart.id},
            });

            return newOrder;
        });

        res.status(201).json(order);
    } catch (err) {
        console.error(err);
        res.status(500).json({error: 'Checkout Failed'});
    }
}

async function getUserOrders(req, res) {
    try {
        const orders = await prisma.order.findMany({
            where: {userId: req.user.userId},
            include: orderInclude,
            orderBy: {purchasedDate: 'desc'}
        });

        res.status(200).json(orders);
    } catch (err) {
        console.error(err);
        res.status(500).json({error: 'Failed to fetch Orders'});
    }
}

async function getOrderById(req, res) {
    try {
        const orderId = Number(req.params.id);

        const order = await prisma.order.findUnique({
            where: {id: orderId},
            include: orderInclude,
        });

        if (!order) return res.status(404).json({error: 'Invalid order'});

        if (order.userId !== req.user.userId) {
            return res.status(404).json({error: 'Invalid order'});
        }

        res.status(200).json(order);
    } catch (err) {
        console.error(err);
        res.status(500).json({error: 'Failed to fetch order'});
    }
}

async function updateOrderStatus(req, res) {
    try {
        const orderId = Number(req.params.id);
        const {newStatus} = req.body;

        const order = await prisma.order.findUnique({
            where: {id: orderId},
        });

        if (!order) return res.status(404).json({error: 'Invalid Order'});
        
        if (!validTransitions[order.status].includes(newStatus)) {
            return res.status(400).json({error: 'Invalid transition request'});
        }

        if (req.user.role !== 'ADMIN' && !userAllowedStatuses.includes(newStatus)) {
            return res.status(403).json({error: 'Not authorized to perform this task'});
        }

        if (req.user.role !== 'ADMIN' && order.userId !== req.user.userId) {
            return res.status(404).json({ error: 'Invalid Order' });
        }

        if (newStatus === 'CANCELLED') {
            const cancelled = await prisma.$transaction(async (tx) => {
                const result = await tx.order.updateMany({
                    where: {id: orderId, status: 'PENDING'},
                    data: {status: 'CANCELLED'},
                })
                if (result.count === 0) return false

                const items = await tx.orderItem.findMany({where: {orderId}})
                for (const item of items) {
                    await tx.sneakerVariant.update({
                        where: {id: item.variantId},
                        data: {stock: {increment: item.quantity}},
                    })
                }
                return true
            })

            if (!cancelled) {
                return res.status(409).json({error: 'This order can no longer be cancelled'})
            }
        } else {
            await prisma.order.update({
                where: {id: orderId},
                data: {status: newStatus},
            })
        }

        res.status(200).json({message: 'Order status updated'});
    } catch (err) {
        console.error(err);
        res.status(500).json({error: 'Failed to update order status'});
    }
}

module.exports = {checkout, getUserOrders, getOrderById, updateOrderStatus};