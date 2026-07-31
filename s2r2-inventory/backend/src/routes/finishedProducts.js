// src/routes/finishedProducts.js
"use strict";

const express = require("express");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// GET /api/finished-products?search=&status=
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const where = {};
    if (search) where.name = { contains: search, mode: "insensitive" };
    if (status) where.status = status.toUpperCase();

    const products = await req.prisma.finishedProduct.findMany({ where, orderBy: { updatedAt: "desc" } });
    res.json({ products });
  } catch (err) { next(err); }
});

// GET /api/finished-products/:id
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const product = await req.prisma.finishedProduct.findUniqueOrThrow({ where: { id: Number(req.params.id) } });
    res.json(product);
  } catch (err) { next(err); }
});

// POST /api/finished-products
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { name, qty, unit, category, status } = req.body;
    const product = await req.prisma.finishedProduct.create({
      data: { name, qty: Number(qty), unit, category, status: (status || "ACTIVE").toUpperCase() }
    });
    await req.prisma.activityLog.create({ data: { module: "finished_product", label: product.name, action: "created" } });
    res.status(201).json(product);
  } catch (err) { next(err); }
});

// PUT /api/finished-products/:id
router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const id   = Number(req.params.id);
    const data = {};
    if (req.body.name   !== undefined) data.name   = req.body.name;
    if (req.body.qty    !== undefined) data.qty    = Number(req.body.qty);
    if (req.body.unit   !== undefined) data.unit   = req.body.unit;
    if (req.body.status !== undefined) data.status = req.body.status.toUpperCase();

    const product = await req.prisma.finishedProduct.update({ where: { id }, data });
    await req.prisma.activityLog.create({ data: { module: "finished_product", label: product.name, action: "updated" } });
    res.json(product);
  } catch (err) { next(err); }
});

// DELETE /api/finished-products/:id
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const id      = Number(req.params.id);
    const product = await req.prisma.finishedProduct.delete({ where: { id } });
    await req.prisma.activityLog.create({ data: { module: "finished_product", label: product.name, action: "deleted" } });
    res.json({ message: "Deleted", id });
  } catch (err) { next(err); }
});

module.exports = router;
