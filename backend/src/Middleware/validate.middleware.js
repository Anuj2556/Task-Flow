const { z } = require('zod');

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters');

const emailSchema = z
  .string()
  .email('Invalid email address')
  .min(1, 'Email is required')
  .max(254, 'Email is too long')
  .toLowerCase()
  .trim();

const nameSchema = z
  .string()
  .min(1, 'Name is required')
  .max(100, 'Name must be at most 100 characters')
  .trim();

const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema
});

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required')
});

const taskIdParamSchema = z.object({
  id: z.string().regex(/^\d+$/, 'Invalid task ID')
});

const taskBodySchema = z.object({
  title: z.string().min(1, 'Title is required').max(255, 'Title must be at most 255 characters').trim(),
  description: z.string().max(2000, 'Description must be at most 2000 characters').trim().optional().nullable(),
  status: z.enum(['pending', 'in-progress', 'completed'], {
    invalid_type_error: 'Status must be pending, in-progress, or completed'
  }).optional(),
  priority: z.enum(['low', 'medium', 'high'], {
    invalid_type_error: 'Priority must be low, medium, or high'
  }).optional(),
  category: z.string().min(1, 'Category is required').max(50, 'Category must be at most 50 characters').trim().optional(),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be in YYYY-MM-DD format')
    .optional()
    .nullable()
});

const taskUpdateBodySchema = taskBodySchema.partial();

const taskQuerySchema = z.object({
  status: z.enum(['pending', 'in-progress', 'completed']).optional(),
  sortBy: z.enum(['newest', 'dueDate']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50)
});

const taskSummaryQuerySchema = z.object({
  today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()
});

function validateBody(schema) {
  return function (req, res, next) {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const firstError = result.error.issues[0];
      return res.status(400).json({
        message: firstError ? firstError.message : 'Validation error',
        field: firstError ? firstError.path.join('.') : null
      });
    }
    req.body = result.data;
    next();
  };
}

function validateParams(schema) {
  return function (req, res, next) {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      const firstError = result.error.issues[0];
      return res.status(400).json({
        message: firstError ? firstError.message : 'Validation error',
        field: firstError ? firstError.path.join('.') : null
      });
    }
    req.params = result.data;
    next();
  };
}

function validateQuery(schema) {
  return function (req, res, next) {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      const firstError = result.error.issues[0];
      return res.status(400).json({
        message: firstError ? firstError.message : 'Validation error',
        field: firstError ? firstError.path.join('.') : null
      });
    }
    req.query = result.data;
    next();
  };
}

module.exports = {
  validateBody,
  validateParams,
  validateQuery,
  registerSchema,
  loginSchema,
  taskBodySchema,
  taskUpdateBodySchema,
  taskIdParamSchema,
  taskQuerySchema,
  taskSummaryQuerySchema
};
