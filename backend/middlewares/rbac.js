/**
 * Role-Based Access Control middleware factory.
 *
 * Roles hierarchy:
 *   admin > emergency_officer > operator > citizen
 *
 * Usage: router.delete('/alerts/:id', authenticate, authorize('admin','operator'), handler)
 */
const ROLE_WEIGHTS = {
    admin:              4,
    emergency_officer:  3,
    operator:           2,
    citizen:            1,
};

/**
 * Returns an Express middleware that allows only the listed roles.
 * authenticate() must run before this.
 */
const authorize = (...allowedRoles) => (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    const userRole = req.user.role;

    if (!allowedRoles.includes(userRole)) {
        return res.status(403).json({
            success: false,
            message: `Role '${userRole}' is not permitted to perform this action`,
        });
    }

    next();
};

/**
 * Allows access if user role weight >= minWeight.
 * Useful for "at least operator" style guards.
 */
const authorizeMinRole = (minRole) => (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    const userWeight = ROLE_WEIGHTS[req.user.role]   || 0;
    const minWeight  = ROLE_WEIGHTS[minRole]          || 0;

    if (userWeight < minWeight) {
        return res.status(403).json({
            success: false,
            message: `Insufficient permissions. Requires at least '${minRole}'`,
        });
    }

    next();
};

module.exports = { authorize, authorizeMinRole };
