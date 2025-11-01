import { FastifyInstance } from 'fastify';

export default async function rewardsRoutes(fastify: FastifyInstance) {
  fastify.get('/', async (request, reply) => {
    const rewards = await fastify.prisma.reward.findMany();
    return rewards;
  });

  fastify.post('/redeem/:id', async (request: any, reply) => {
    const { id } = request.params;
    const userId = request.user.userId;

    const reward = await fastify.prisma.reward.findUnique({ where: { id: Number(id) } });
    if (!reward) return reply.status(404).send({ error: 'Reward not found' });

    const user = await fastify.prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.points < reward.pointsRequired) {
      return reply.status(400).send({ error: 'Not enough points' });
    }

    await fastify.prisma.user.update({
      where: { id: userId },
      data: { points: { decrement: reward.pointsRequired } },
    });

    await fastify.prisma.transaction.create({
      data: { userId, rewardId: reward.id, points: reward.pointsRequired, type: 'redeem' },
    });

    return { success: true, message: `Redeemed ${reward.title}` };
  });
}
