const express = require('express');
const router = express.Router();
const taskController = require('../Controller/task.controller');
const { authenticate } = require('../Middleware/auth.middleware');
const { validateBody, validateParams, validateQuery, taskBodySchema, taskUpdateBodySchema, taskIdParamSchema, taskQuerySchema, taskSummaryQuerySchema } = require('../Middleware/validate.middleware');

router.use(authenticate);

router.post('/', validateBody(taskBodySchema), taskController.createTask);
router.get('/', validateQuery(taskQuerySchema), taskController.getAllTasks);
router.get('/summary', validateQuery(taskSummaryQuerySchema), taskController.getTaskSummary);
router.get('/:id', validateParams(taskIdParamSchema), taskController.getTaskById);
router.put('/:id', validateParams(taskIdParamSchema), validateBody(taskUpdateBodySchema), taskController.updateTask);
router.delete('/:id', validateParams(taskIdParamSchema), taskController.deleteTask);

module.exports = router;
