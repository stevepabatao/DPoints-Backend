import { FastifyInstance } from 'fastify';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { hashPassword, comparePassword, signToken } from '../utils/auth';

export default async function authRoutes(fastify: FastifyInstance) {

  // Register new user
  fastify.post('/register', async (request: any, reply) => {
    const { email, password } = request.body;

    const existingUser = await fastify.prisma.user.findUnique({ where: { email } });
    if (existingUser) return reply.status(400).send({ error: 'Email already registered' });

    const hashedPassword = await hashPassword(password);
    const user = await fastify.prisma.user.create({
      data: { email, password: hashedPassword },
    });

    const token = signToken(user.id, process.env.JWT_SECRET || 'supersecret');
    return { userId: user.id, email: user.email, token };
  });

  // Login
  fastify.post('/login', async (request: any, reply) => {
    const { email, password } = request.body;

    const user = await fastify.prisma.user.findUnique({ where: { email } });
    if (!user) return reply.status(404).send({ error: 'User not found' });

    const valid = await comparePassword(password, user.password);
    if (!valid) return reply.status(401).send({ error: 'Invalid password' });

    const token = signToken(user.id, process.env.JWT_SECRET || 'supersecret');
    return { userId: user.id, email: user.email, token };
  });

  // Verify JWT middleware
  fastify.decorate('authenticate', async (request: any, reply: any) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.send(err);
    }
  });
}
