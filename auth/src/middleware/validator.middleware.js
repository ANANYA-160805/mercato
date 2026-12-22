const{ body , validationResult } = require('express-validator');

const registerUserValidation =  [
    body('username')
        .isString()
        .withMessage('Username must be a string')
        .isLength({min : 3})
        .withMessage('Username must be at least 3 characters long'),
    body('email')
        .isEmail()
        .withMessage('Please enter a valid email'),
    body('password')
        .isLength({min: 6})
        .withMessage('Password must be at least 6 characters long'),
    body('fullName.firstName')
        .isString()
        .withMessage('First name must be a string')
        .isLength({min: 2})
        .withMessage('First name must be at least 2 characters long'),
    body('fullName.lastName')
        .isString()
        .withMessage('Last name must be a string')
        .isLength({min: 2})
        .withMessage('Last name must be at least 2 characters long')
]


module.exports = {
    registerUserValidation,
}