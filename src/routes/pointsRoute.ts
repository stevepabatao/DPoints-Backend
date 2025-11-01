import { FastifyInstance } from 'fastify';

export default async function pointsRoutes(fastify: FastifyInstance) {

  // Get user points
  fastify.get('/:userId', async (request: any, reply) => {
    const { userId } = request.params;
    const user = await fastify.prisma.user.findUnique({ where: { id: Number(userId) } });
    if (!user) return reply.status(404).send({ error: 'User not found' });
    return { points: user.points };
  });

  // Add points (earn)
  fastify.post('/earn/:userId', async (request: any, reply) => {
    const { userId } = request.params;
    const { points } = request.body;

    const user = await fastify.prisma.user.update({
      where: { id: Number(userId) },
      data: { points: { increment: points } },
    });

    await fastify.prisma.transaction.create({
      data: { userId: Number(userId), points, type: 'earn' },
    });

    return { success: true, points: user.points };
  });

  // Redeem points (manual)
  fastify.post('/redeem/:userId', async (request: any, reply) => {
    const { userId } = request.params;
    const { points } = request.body;

    const user = await fastify.prisma.user.findUnique({ where: { id: Number(userId) } });
    if (!user) return reply.status(404).send({ error: 'User not found' });
    if (user.points < points) return reply.status(400).send({ error: 'Not enough points' });

    const updatedUser = await fastify.prisma.user.update({
      where: { id: Number(userId) },
      data: { points: { decrement: points } },
    });

    await fastify.prisma.transaction.create({
      data: { userId: Number(userId), points, type: 'redeem' },
    });

    return { success: true, points: updatedUser.points };
  });
}
