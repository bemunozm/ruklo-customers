import { execSync } from 'node:child_process';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

// BD de prueba aislada (no toca dev.db). Debe fijarse antes de instanciar Prisma.
process.env.DATABASE_URL = 'file:./test.db';

describe('Customers (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    execSync('npx prisma migrate deploy', { env: process.env, stdio: 'ignore' });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.customer.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /customers', () => {
    it('crea un cliente normalizando todos los campos', async () => {
      const res = await request(app.getHttpServer())
        .post('/customers')
        .send({
          name: 'andrea vega',
          email: 'Andrea.Vega@gmail.com',
          phone: '9 1235 4001',
          dni: '18555888-8',
        })
        .expect(201);

      expect(res.body).toMatchObject({
        name: 'Andrea Vega',
        email: 'andrea.vega@gmail.com',
        phone: '+56912354001',
        dni: '18555888-8',
        needsReview: false,
      });
    });

    it('autocorrige el typo de dominio y lo marca', async () => {
      const res = await request(app.getHttpServer())
        .post('/customers')
        .send({ name: 'Tatiana Rios', email: 'tatiana.rios@gmail.con' })
        .expect(201);

      expect(res.body.email).toBe('tatiana.rios@gmail.com');
      expect(res.body.emailAutocorrected).toBe(true);
    });

    it('guarda el RUT con DV inválido pero lo marca (no bloquea)', async () => {
      const res = await request(app.getHttpServer())
        .post('/customers')
        .send({ name: 'Camila Rojas', email: 'camila.rojas@gmail.com', dni: '18234567-1' })
        .expect(201);

      expect(res.body.dni).toBe('18234567-1');
      expect(res.body.dniValid).toBe(false);
    });

    it('rechaza un cliente sin identidad válida (400)', async () => {
      await request(app.getHttpServer())
        .post('/customers')
        .send({ name: 'Sin Contacto', email: 'no-arroba', phone: 'no tengo' })
        .expect(400);
    });

    it('rechaza un nombre que no es un nombre (400)', async () => {
      await request(app.getHttpServer())
        .post('/customers')
        .send({ name: '12.345.678-9', email: 'persona@gmail.com' })
        .expect(400);
    });

    it('deduplica por email: completa los campos faltantes en vez de duplicar', async () => {
      await request(app.getHttpServer())
        .post('/customers')
        .send({ name: 'andrea vega', email: 'andrea.vega@gmail.com', phone: '+56912354001' })
        .expect(201);

      const second = await request(app.getHttpServer())
        .post('/customers')
        .send({ name: 'Andrea Vega', email: 'andrea.vega@gmail.com', dni: '18555888-8' })
        .expect(201);

      expect(second.body.dni).toBe('18555888-8'); // se completó el dni que faltaba
      expect(await prisma.customer.count()).toBe(1); // sigue siendo un solo cliente
    });
  });

  describe('GET /customers', () => {
    beforeEach(async () => {
      await request(app.getHttpServer())
        .post('/customers')
        .send({ name: 'Roberto Silva', email: 'roberto.silva@gmail.com', phone: '+56912351001' });
      await request(app.getHttpServer())
        .post('/customers')
        .send({ name: 'QA Account', email: 'qa@empresa.test' });
    });

    it('busca por email normalizado (acepta mayúsculas)', async () => {
      const res = await request(app.getHttpServer())
        .get('/customers')
        .query({ email: 'ROBERTO.SILVA@GMAIL.COM' })
        .expect(200);

      expect(res.body).toHaveLength(1);
      expect(res.body[0].name).toBe('Roberto Silva');
    });

    it('busca por texto parcial en el nombre', async () => {
      const res = await request(app.getHttpServer()).get('/customers').query({ q: 'silva' }).expect(200);
      expect(res.body).toHaveLength(1);
    });

    it('excluye cuentas de prueba por defecto', async () => {
      const res = await request(app.getHttpServer()).get('/customers').expect(200);
      expect(res.body.every((c: { isTest: boolean }) => c.isTest === false)).toBe(true);
    });

    it('incluye cuentas de prueba con includeTest=true', async () => {
      const res = await request(app.getHttpServer())
        .get('/customers')
        .query({ includeTest: 'true' })
        .expect(200);
      expect(res.body.some((c: { isTest: boolean }) => c.isTest === true)).toBe(true);
    });
  });
});
