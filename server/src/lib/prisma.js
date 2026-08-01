const { PrismaClient } = require('@prisma/client');

// Reuse a single PrismaClient across nodemon reloads instead of opening a
// new connection pool on every restart in development.
const prisma = global.__prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') global.__prisma = prisma;

module.exports = prisma;
