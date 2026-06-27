const { validationResult } = require('express-validator');

/**
 * Reads express-validator results and sends 422 if any errors exist.
 * Place this after your validation chain and before the controller.
 */
const validate = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(422).json({
            success: false,
            message: 'Validation failed',
            errors:  errors.array().map(e => ({ field: e.path, message: e.msg })),
        });
    }

    next();
};

module.exports = { validate };
