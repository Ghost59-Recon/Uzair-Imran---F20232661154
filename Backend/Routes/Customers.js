const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { check, validationResult } = require('express-validator');
const Customer = require('../models/Customer');
const User = require('../models/User');

// @route    GET /api/customers
// @desc     Get all customers (all users)
// @access   Private
router.get('/', auth, async (req, res) => {
  try {
    const customers = await Customer.find()
      .populate('assignedTo', 'name email role')
      .sort({ date: -1 });
    res.json(customers);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route    GET /api/customers/:id
// @desc     Get specific customer
// @access   Private
router.get('/:id', auth, async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id)
      .populate('assignedTo', 'name email role');

    if (!customer) {
      return res.status(404).json({ msg: 'Customer not found' });
    }

    // Check if user is admin OR assigned to this customer
    if (req.user.role !== 'admin' &&
        !customer.assignedTo.some(u => u._id.toString() === req.user.id)) {
      return res.status(403).json({ msg: 'Not authorized to view this customer' });
    }

    res.json(customer);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route    POST /api/customers
// @desc     Create new customer
// @access   Private (all users can create)
router.post('/', [
  auth,
  [
    check('name', 'Name is required').not().isEmpty(),
    check('email', 'Please include a valid email').isEmail(),
    check('phone', 'Phone is required').not().isEmpty(),
    check('company', 'Company is required').not().isEmpty()
  ]
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, email, phone, company, status, assignedTo, notes } = req.body;

  try {
    const newCustomer = new Customer({
      name,
      email,
      phone,
      company,
      status: status || 'New',
      assignedTo: assignedTo || [],
      notes: notes || ''
    });

    const customer = await newCustomer.save();
    res.status(201).json(customer);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route    PUT /api/customers/:id
// @desc     Update customer
// @access   Private
router.put('/:id', auth, async (req, res) => {
  const { name, email, phone, company, status, assignedTo, notes } = req.body;

  const customerFields = {};
  if (name) customerFields.name = name;
  if (email) customerFields.email = email;
  if (phone) customerFields.phone = phone;
  if (company) customerFields.company = company;
  if (status) customerFields.status = status;
  if (assignedTo) customerFields.assignedTo = assignedTo;
  if (notes) customerFields.notes = notes;

  try {
    let customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ msg: 'Customer not found' });
    }

    // Check if user is admin OR assigned to this customer
    if (req.user.role !== 'admin' &&
        !customer.assignedTo.some(u => u._id.toString() === req.user.id)) {
      return res.status(403).json({ msg: 'Not authorized to update this customer' });
    }

    customer = await Customer.findByIdAndUpdate(
      req.params.id,
      { $set: customerFields },
      { new: true, runValidators: true }
    );

    res.json(customer);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route    DELETE /api/customers/:id
// @desc     Delete customer
// @access   Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ msg: 'Customer not found' });
    }

    // Check if user is admin OR assigned to this customer
    if (req.user.role !== 'admin' &&
        !customer.assignedTo.some(u => u._id.toString() === req.user.id)) {
      return res.status(403).json({ msg: 'Not authorized to delete this customer' });
    }

    await Customer.findByIdAndRemove(req.params.id);
    res.json({ msg: 'Customer removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;