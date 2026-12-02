const prisma = require("../lib/prisma");

async function requireAdmin(req, res, next) {
    try {
        const user = await prisma.user.findUnique({
            where: {id: req.user.userId},
            select: {role: true},
        })
        if (!user || user.role !== 'ADMIN') {
            return res.status(403).json({error: 'Not authorized to perform this operation'});
        }
        next();
    } catch (error) {
        console.error(error)
        res.status(500).json({error:'Server error'})
    }
}

module.exports = requireAdmin;