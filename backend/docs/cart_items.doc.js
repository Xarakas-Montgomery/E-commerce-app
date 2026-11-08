/**
 * @swagger
 * /cart_items:
 *   get:
 *     summary: Get all cart items
 *     tags: [Cart Items]
 *     responses:
 *       200:
 *         description: List of all cart items
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * /cart_items/{cart_id}/{product_id}:
 *   get:
 *     summary: Get a specific cart item
 *     tags: [Cart Items]
 *     parameters:
 *       - in: path
 *         name: cart_id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: product_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Cart item found
 *       404:
 *         description: Item not found
 */

/**
 * @swagger
 * /cart_items:
 *   post:
 *     security:
 *       - cookieAuth: []
 *     summary: Add item to cart
 *     description: |
 *       Adds a product to a cart.
 *       The cart must belong to the authenticated user (ownership enforced).
 *     responses:
 *       201:
 *         description: Item added successfully
 *       403:
 *         description: Forbidden - user does not own this cart
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /cart_items/{cart_id}/{product_id}:
 *   put:
 *     summary: Update a cart item
 *     tags: [Cart Items]
 *     parameters:
 *       - in: path
 *         name: cart_id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: product_id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               quantity:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Cart item updated
 *       400:
 *         description: Invalid input
 *       404:
 *         description: Item not found
 */

/**
 * @swagger
 * /cart_items/{cart_id}/{product_id}:
 *   delete:
 *     summary: Delete a cart item
 *     tags: [Cart Items]
 *     parameters:
 *       - in: path
 *         name: cart_id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: product_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Item deleted
 *       404:
 *         description: Item not found
 */