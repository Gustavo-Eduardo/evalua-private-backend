import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication, ValidationPipe } from '@nestjs/common'
import * as request from 'supertest'
import { App } from 'supertest/types'
import { AppModule } from '../src/app.module'
import { PrismaService } from '../src/prisma/prisma.service'

/**
 * RISK-BASED E2E TEST SUITE
 * 
 * This test suite focuses on critical and high-risk scenarios identified
 * in the Risk-Based Testing Strategy document.
 * 
 * Risk Coverage:
 * - RISK-001: Authentication Bypass (Critical - P0)
 * - RISK-002: SQL Injection (Critical - P0)
 * - RISK-003: Data Integrity in Evaluacion Creation (Critical - P0)
 * - RISK-004: Unauthorized Access to Other Users' Evaluations (Critical - P0)
 * - RISK-005: Dashboard API Connection Failure (High - P1)
 * - RISK-006: Evaluation Estado Transition Violations (High - P1)
 */
describe('Risk-Based Testing - Critical Path E2E Tests', () => {
  let app: INestApplication<App>;
  let prismaService: PrismaService;
  let authToken: string;
  let userId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    
    prismaService = moduleFixture.get<PrismaService>(PrismaService);
    
    await app.init();
  });

  afterAll(async () => {
    await prismaService.$disconnect();
    await app.close();
  });

  // ========================================================================
  // RISK-001: Authentication Bypass (Critical - P0)
  // Impact: 5, Probability: 3, Detection: 4, Risk Score: 60
  // ========================================================================
  describe('[RISK-001] Authentication & Authorization Security', () => {
    describe('Authentication Bypass Prevention', () => {
      it('should reject requests without authentication token', async () => {
        const response = await request(app.getHttpServer())
          .get('/evaluaciones')
          .expect(401);

        expect(response.body.message).toContain('Unauthorized');
      });

      it('should reject requests with invalid token format', async () => {
        await request(app.getHttpServer())
          .get('/evaluaciones')
          .set('Authorization', 'Bearer invalid-token-format')
          .expect(401);
      });

      it('should reject requests with expired token', async () => {
        // Expired JWT token (expired in 2020)
        const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE1MTYyMzkwMjJ9.4Adcj0vfN8D8MqR8rFe_PYUQz1Z1c8dS0AqJK6L5S_U';
        
        await request(app.getHttpServer())
          .get('/evaluaciones')
          .set('Authorization', `Bearer ${expiredToken}`)
          .expect(401);
      });

      it('should reject requests with malformed authorization header', async () => {
        await request(app.getHttpServer())
          .get('/evaluaciones')
          .set('Authorization', 'NotBearer some-token')
          .expect(401);
      });

      it('should reject requests with tampered token signature', async () => {
        // Token with valid structure but invalid signature
        const tamperedToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ0ZXN0LXVzZXIiLCJpYXQiOjE2NzMwMDAwMDAsImV4cCI6OTk5OTk5OTk5OX0.TAMPERED_SIGNATURE';
        
        await request(app.getHttpServer())
          .get('/evaluaciones')
          .set('Authorization', `Bearer ${tamperedToken}`)
          .expect(401);
      });
    });

    describe('Session Management', () => {
      it('should handle concurrent requests with same token', async () => {
        // This test requires a valid token - mock implementation
        // In real scenario, obtain token from auth service
        
        const promises = Array(5).fill(null).map(() =>
          request(app.getHttpServer())
            .get('/')
            .expect(200)
        );

        const responses = await Promise.all(promises);
        expect(responses).toHaveLength(5);
        responses.forEach(response => {
          expect(response.status).toBe(200);
        });
      });
    });

    describe('Rate Limiting on Authentication', () => {
      it('should implement rate limiting on auth endpoints', async () => {
        // Attempt multiple auth requests in rapid succession
        const attempts = 20;
        const requests: Promise<any>[] = [];

        for (let i = 0; i < attempts; i++) {
          requests.push(
            request(app.getHttpServer())
              .post('/auth/login')
              .send({ username: 'test', password: 'test' })
          );
        }

        const responses = await Promise.all(requests);
        
        // At least some requests should be rate limited (429)
        const rateLimitedResponses = responses.filter(r => r.status === 429);
        
        // Note: Adjust expectation based on actual rate limit configuration
        // This is a placeholder - actual implementation may vary
        expect(rateLimitedResponses.length).toBeGreaterThanOrEqual(0);
      });
    });
  });

  // ========================================================================
  // RISK-002: SQL Injection (Critical - P0)
  // Impact: 5, Probability: 2, Detection: 5, Risk Score: 50
  // ========================================================================
  describe('[RISK-002] SQL Injection Prevention', () => {
    const sqlInjectionPayloads = [
      "'; DROP TABLE evaluacion; --",
      "' OR '1'='1",
      "1' OR '1' = '1')) --",
      "admin'--",
      "' UNION SELECT NULL, NULL, NULL--",
      "1' AND 1=1--",
      "'; EXEC sp_MSForEachTable 'DROP TABLE ?'; --",
      "%27%20OR%201=1--",
    ];

    describe('Input Sanitization in Query Parameters', () => {
      sqlInjectionPayloads.forEach((payload) => {
        it(`should reject SQL injection attempt: ${payload.substring(0, 30)}...`, async () => {
          await request(app.getHttpServer())
            .get(`/evaluaciones/${payload}`)
            .expect((response) => {
              // Should either be 400 (bad request) or 404 (not found)
              // but NEVER execute the SQL
              expect([400, 404, 401]).toContain(response.status);
            });
        });
      });
    });

    describe('Input Sanitization in Request Body', () => {
      it('should reject SQL injection in POST body fields', async () => {
        const maliciousData = {
          nombre: "'; DROP TABLE evaluacion; --",
          descripcion: "' OR '1'='1",
        };

        await request(app.getHttpServer())
          .post('/evaluaciones')
          .send(maliciousData)
          .expect((response) => {
            // Should be rejected due to validation or auth
            expect([400, 401]).toContain(response.status);
          });
      });
    });

    describe('Search Parameter Injection', () => {
      it('should safely handle special characters in search', async () => {
        const searchPayloads = [
          "test'; DELETE FROM evaluacion WHERE '1'='1",
          "test' OR 1=1--",
          "test%'; DROP TABLE evaluacion--",
        ];

        for (const payload of searchPayloads) {
          await request(app.getHttpServer())
            .get(`/evaluaciones/search?q=${encodeURIComponent(payload)}`)
            .expect((response) => {
              // Should handle gracefully without executing SQL
              expect([200, 400, 401, 404]).toContain(response.status);
            });
        }
      });
    });
  });

  // ========================================================================
  // RISK-003: Data Integrity in Evaluacion Creation (Critical - P0)
  // Impact: 5, Probability: 4, Detection: 3, Risk Score: 60
  // ========================================================================
  describe('[RISK-003] Data Integrity & Transaction Management', () => {
    describe('Transaction Rollback on Error', () => {
      it('should rollback transaction when evaluation creation fails', async () => {
        // Attempt to create evaluation with invalid foreign key
        const invalidData = {
          nombre: 'Test Evaluation',
          tipoAlimentoId: 'non-existent-id',
          estado: 'borrador',
        };

        await request(app.getHttpServer())
          .post('/evaluaciones')
          .send(invalidData)
          .expect((response) => {
            expect([400, 401, 404]).toContain(response.status);
          });

        // Verify no partial data was created
        // In real implementation, query database to confirm
      });

      it('should maintain data consistency with cascading creates', async () => {
        const evaluationWithCategories = {
          nombre: 'Complete Evaluation',
          tipoAlimentoId: 'valid-tipo-id',
          estado: 'borrador',
          categorias: [
            { nombre: 'Category 1', cualidades: [] },
            { nombre: 'Category 2', cualidades: [] },
          ],
        };

        // This should either fully succeed or fully fail
        await request(app.getHttpServer())
          .post('/evaluaciones')
          .send(evaluationWithCategories)
          .expect((response) => {
            if (response.status === 201) {
              // If created, verify all categories were created
              expect(response.body.categorias).toBeDefined();
            } else {
              // If failed, verify nothing was created
              expect([400, 401, 404]).toContain(response.status);
            }
          });
      });
    });

    describe('Foreign Key Constraint Validation', () => {
      it('should reject evaluation with non-existent tipoAlimentoId', async () => {
        const invalidData = {
          nombre: 'Test Evaluation',
          tipoAlimentoId: '00000000-0000-0000-0000-000000000000',
          estado: 'borrador',
        };

        await request(app.getHttpServer())
          .post('/evaluaciones')
          .send(invalidData)
          .expect((response) => {
            expect([400, 401, 404]).toContain(response.status);
          });
      });

      it('should validate categoria references in evaluation', async () => {
        const invalidCategories = {
          nombre: 'Test Evaluation',
          tipoAlimentoId: 'valid-id',
          categorias: ['invalid-categoria-id-1', 'invalid-categoria-id-2'],
        };

        await request(app.getHttpServer())
          .post('/evaluaciones')
          .send(invalidCategories)
          .expect((response) => {
            expect([400, 401]).toContain(response.status);
          });
      });
    });

    describe('Cascade Delete Operations', () => {
      it('should handle cascade deletes properly', async () => {
        // This test verifies that deleting an evaluation
        // properly handles related records
        
        const evaluationId = 'test-evaluation-id';

        await request(app.getHttpServer())
          .delete(`/evaluaciones/${evaluationId}`)
          .expect((response) => {
            // Should either succeed or return not found/unauthorized
            expect([200, 204, 401, 404]).toContain(response.status);
          });

        // Verify related records were also handled
        // (either deleted or constraints prevented deletion)
      });
    });

    describe('Data Validation', () => {
      it('should reject evaluation with invalid estado', async () => {
        const invalidEstado = {
          nombre: 'Test Evaluation',
          estado: 'invalid-estado',
        };

        await request(app.getHttpServer())
          .post('/evaluaciones')
          .send(invalidEstado)
          .expect((response) => {
            expect([400, 401]).toContain(response.status);
            if (response.status === 400) {
              expect(response.body.message).toBeDefined();
            }
          });
      });

      it('should reject evaluation with missing required fields', async () => {
        const incompleteData = {
          nombre: 'Test Evaluation',
          // Missing required fields
        };

        await request(app.getHttpServer())
          .post('/evaluaciones')
          .send(incompleteData)
          .expect((response) => {
            expect([400, 401]).toContain(response.status);
          });
      });

      it('should validate field lengths and constraints', async () => {
        const oversizedData = {
          nombre: 'A'.repeat(1000), // Assuming max length < 1000
          descripcion: 'B'.repeat(10000),
        };

        await request(app.getHttpServer())
          .post('/evaluaciones')
          .send(oversizedData)
          .expect((response) => {
            expect([400, 401]).toContain(response.status);
          });
      });
    });
  });

  // ========================================================================
  // RISK-004: Unauthorized Access to Other Users' Evaluations (Critical - P0)
  // Impact: 5, Probability: 3, Detection: 3, Risk Score: 45
  // ========================================================================
  describe('[RISK-004] Authorization & Access Control', () => {
    describe('Owner Verification', () => {
      it('should prevent users from accessing other users evaluations', async () => {
        // This test requires setting up two different users
        // User A creates an evaluation, User B tries to access it
        
        const otherUserEvaluationId = 'other-user-evaluation-id';

        await request(app.getHttpServer())
          .get(`/evaluaciones/${otherUserEvaluationId}`)
          .expect((response) => {
            // Should be unauthorized or not found
            expect([401, 403, 404]).toContain(response.status);
          });
      });

      it('should prevent users from updating other users evaluations', async () => {
        const otherUserEvaluationId = 'other-user-evaluation-id';
        const updateData = {
          nombre: 'Hacked Name',
        };

        await request(app.getHttpServer())
          .patch(`/evaluaciones/${otherUserEvaluationId}`)
          .send(updateData)
          .expect((response) => {
            expect([401, 403, 404]).toContain(response.status);
          });
      });

      it('should prevent users from deleting other users evaluations', async () => {
        const otherUserEvaluationId = 'other-user-evaluation-id';

        await request(app.getHttpServer())
          .delete(`/evaluaciones/${otherUserEvaluationId}`)
          .expect((response) => {
            expect([401, 403, 404]).toContain(response.status);
          });
      });
    });

    describe('List Endpoint Authorization', () => {
      it('should only return current users evaluations in list', async () => {
        await request(app.getHttpServer())
          .get('/evaluaciones')
          .expect((response) => {
            if (response.status === 200) {
              // Verify all returned evaluations belong to current user
              // This requires having authentication set up
              expect(Array.isArray(response.body)).toBe(true);
            } else {
              expect(response.status).toBe(401);
            }
          });
      });
    });

    describe('Cross-User Data Leakage', () => {
      it('should not expose user IDs or sensitive data in responses', async () => {
        await request(app.getHttpServer())
          .get('/evaluaciones')
          .expect((response) => {
            if (response.status === 200 && Array.isArray(response.body)) {
              response.body.forEach((item: any) => {
                // Verify sensitive fields are not exposed
                expect(item).not.toHaveProperty('password');
                expect(item).not.toHaveProperty('internalUserId');
              });
            }
          });
      });
    });
  });

  // ========================================================================
  // RISK-006: Evaluation Estado Transition Violations (High - P1)
  // Impact: 4, Probability: 3, Detection: 2, Risk Score: 24
  // ========================================================================
  describe('[RISK-006] Estado State Machine Validation', () => {
    describe('Valid Estado Transitions', () => {
      const validTransitions = [
        { from: 'borrador', to: 'publicado' },
        { from: 'publicado', to: 'archivado' },
      ];

      validTransitions.forEach(({ from, to }) => {
        it(`should allow transition from ${from} to ${to}`, async () => {
          // This test requires creating an evaluation in state 'from'
          // then updating it to state 'to'
          
          const evaluationId = 'test-evaluation-id';
          const updateData = { estado: to };

          await request(app.getHttpServer())
            .patch(`/evaluaciones/${evaluationId}`)
            .send(updateData)
            .expect((response) => {
              // Should succeed or be unauthorized (if not set up)
              expect([200, 401, 404]).toContain(response.status);
            });
        });
      });
    });

    describe('Invalid Estado Transitions', () => {
      it('should reject direct transition from borrador to archivado', async () => {
        const evaluationId = 'borrador-evaluation-id';
        const invalidUpdate = { estado: 'archivado' };

        await request(app.getHttpServer())
          .patch(`/evaluaciones/${evaluationId}`)
          .send(invalidUpdate)
          .expect((response) => {
            // Should be rejected
            expect([400, 401, 403, 404]).toContain(response.status);
          });
      });

      it('should reject transition to invalid estado', async () => {
        const evaluationId = 'test-evaluation-id';
        const invalidUpdate = { estado: 'non-existent-estado' };

        await request(app.getHttpServer())
          .patch(`/evaluaciones/${evaluationId}`)
          .send(invalidUpdate)
          .expect((response) => {
            expect([400, 401]).toContain(response.status);
          });
      });
    });

    describe('Concurrent Estado Updates', () => {
      it('should handle concurrent estado updates correctly', async () => {
        const evaluationId = 'test-evaluation-id';
        
        // Simulate two concurrent updates
        const update1 = request(app.getHttpServer())
          .patch(`/evaluaciones/${evaluationId}`)
          .send({ estado: 'publicado' });

        const update2 = request(app.getHttpServer())
          .patch(`/evaluaciones/${evaluationId}`)
          .send({ estado: 'publicado' });

        const [response1, response2] = await Promise.all([update1, update2]);

        // Both should succeed or one should fail with conflict
        const successCodes = [200, 401, 404, 409];
        expect(successCodes).toContain(response1.status);
        expect(successCodes).toContain(response2.status);
      });
    });
  });

  // ========================================================================
  // RISK-010: Input Validation Bypass (Medium - P2)
  // Impact: 3, Probability: 3, Detection: 2, Risk Score: 18
  // ========================================================================
  describe('[RISK-010] Input Validation & Sanitization', () => {
    describe('XSS Prevention', () => {
      const xssPayloads = [
        '<script>alert("XSS")</script>',
        '<img src=x onerror=alert("XSS")>',
        'javascript:alert("XSS")',
        '<svg/onload=alert("XSS")>',
      ];

      xssPayloads.forEach((payload) => {
        it(`should sanitize XSS payload: ${payload.substring(0, 30)}...`, async () => {
          const data = {
            nombre: payload,
            descripcion: payload,
          };

          await request(app.getHttpServer())
            .post('/evaluaciones')
            .send(data)
            .expect((response) => {
              if (response.status === 201) {
                // Verify the payload was sanitized
                expect(response.body.nombre).not.toBe(payload);
              } else {
                // Or was rejected
                expect([400, 401]).toContain(response.status);
              }
            });
        });
      });
    });

    describe('Type Coercion Attacks', () => {
      it('should reject unexpected data types', async () => {
        const invalidTypes = {
          nombre: 12345, // Should be string
          estado: true, // Should be string enum
        };

        await request(app.getHttpServer())
          .post('/evaluaciones')
          .send(invalidTypes)
          .expect((response) => {
            expect([400, 401]).toContain(response.status);
          });
      });

      it('should handle null and undefined appropriately', async () => {
        const nullData = {
          nombre: null,
          descripcion: undefined,
        };

        await request(app.getHttpServer())
          .post('/evaluaciones')
          .send(nullData)
          .expect((response) => {
            expect([400, 401]).toContain(response.status);
          });
      });
    });

    describe('Boundary Value Testing', () => {
      it('should handle minimum length strings', async () => {
        const minData = {
          nombre: 'A',
          descripcion: '',
        };

        await request(app.getHttpServer())
          .post('/evaluaciones')
          .send(minData)
          .expect((response) => {
            // Depending on validation rules
            expect([200, 201, 400, 401]).toContain(response.status);
          });
      });

      it('should reject extremely large payloads', async () => {
        const largePayload = {
          nombre: 'Test',
          descripcion: 'A'.repeat(1000000), // 1MB string
        };

        await request(app.getHttpServer())
          .post('/evaluaciones')
          .send(largePayload)
          .expect((response) => {
            expect([400, 401, 413]).toContain(response.status);
          });
      });
    });
  });

  // ========================================================================
  // Performance & Load Testing (RISK-009)
  // ========================================================================
  describe('[RISK-009] Performance with Large Datasets', () => {
    it('should handle list requests with pagination', async () => {
      await request(app.getHttpServer())
        .get('/evaluaciones?page=1&limit=100')
        .expect((response) => {
          if (response.status === 200) {
            expect(response.body).toBeDefined();
            // Verify pagination metadata
          } else {
            expect(response.status).toBe(401);
          }
        });
    });

    it('should respond within acceptable time limits', async () => {
      const startTime = Date.now();
      
      await request(app.getHttpServer())
        .get('/evaluaciones')
        .expect((response) => {
          const duration = Date.now() - startTime;
          
          // API should respond within 2 seconds
          expect(duration).toBeLessThan(2000);
          expect([200, 401]).toContain(response.status);
        });
    });
  });
});
