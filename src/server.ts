import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import dotenv from 'dotenv';

import prismaPlugin from './plugins/prisma';
import authRoutes from './routes/authRoute';
import rewardsRoutes from './routes/rewardsRoute';
import pointsRoutes from './routes/pointsRoute';

dotenv.config();

const fastify = Fastify({ logger: true });

fastify.register(cors, { origin: '*' });
fastify.register(jwt, { secret: process.env.JWT_SECRET || 'supersecret' });
fastify.register(prismaPlugin);

fastify.register(authRoutes, { prefix: '/api/auth' });
fastify.register(rewardsRoutes, { prefix: '/api/rewards' });
fastify.register(pointsRoutes, { prefix: '/api/points' });

const start = async () => {
  try {
    await fastify.listen({ port: 4000, host: '0.0.0.0' });
    console.log('Server running on http://localhost:4000');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
