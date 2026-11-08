/**
 * @swagger
 * /carts:
 *   get:
 *     summary: Get all carts
 */

/**
 * @swagger
 * /carts:
 *   post:
 *     summary: Create cart
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               user_id:
 *                 type: integer
 */

/**
 * @swagger
 * /carts/{id}:
 *   get:
 *     summary: Get cart by ID
 */

/**
 * @swagger
 * /carts/{id}:
 *   put:
 *     summary: Update cart
 */

/**
 * @swagger
 * /carts/{id}:
 *   delete:
 *     summary: Delete cart
 */

/**
 * @swagger
 * /carts/{id}/checkout:
 *   post:
 *     summary: Checkout cart
 *     description: Converts cart into an order
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 */

/**
 * @swagger
 * /carts/{id}/checkout:
 *   post:
 *     summary: Checkout a cart
 *     description: Creates an order from cart items and clears the cart
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Cart ID
 *     responses:
 *       201:
 *         description: Order created successfully
 *       404:
 *         description: Cart not found or empty
 *       500:
 *         description: Server error
 */

