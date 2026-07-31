// src/routes/rawMaterials.js
"use strict";

const express = require("express");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// ── Helper: derive status from qty vs minStock ─────────────────
function deriveStatus(item) {
  if (item.quantity === 0)              return "out";
  if (item.quantity <= item.minStock)   return "low";
  return "active";
}

// GET /api/raw-materials?search=&category=&status=
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const { search, category, status } = req.query;
    const where = {};

    if (search)   where.OR = [
      { name:        { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { supplier:    { contains: search, mode: "insensitive" } },
    ];
    if (category) where.category = category;

    let items = await req.prisma.rawMaterial.findMany({ where, orderBy: { updatedAt: "desc" } });

    // Apply computed status filter in JS (avoids complex SQL expression)
    if (status) {
      items = items.filter(item => deriveStatus(item) === status);
    }

    res.json({ items: items.map(i => ({ ...i, status: deriveStatus(i) })) });
  } catch (err) { next(err); }
});

// GET /api/raw-materials/:id
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const item = await req.prisma.rawMaterial.findUniqueOrThrow({ where: { id: Number(req.params.id) } });
    res.json({ ...item, status: deriveStatus(item) });
  } catch (err) { next(err); }
});

// POST /api/raw-materials
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { name, category, description, quantity, unit, supplier, location, minStock, price } = req.body;
    const item = await req.prisma.rawMaterial.create({
      data: { name, category, description, quantity: Number(quantity), unit, supplier, location, minStock: Number(minStock), price: Number(price) }
    });
    await req.prisma.activityLog.create({ data: { module: "raw_material", label: item.name, action: "created" } });
    res.status(201).json({ ...item, status: deriveStatus(item) });
  } catch (err) { next(err); }
});

// PUT /api/raw-materials/:id
router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const id   = Number(req.params.id);
    const data = {};
    const fields = ["name","category","description","quantity","unit","supplier","location","minStock","price"];
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        data[f] = ["quantity","minStock","price"].includes(f) ? Number(req.body[f]) : req.body[f];
      }
    }
    data.lastUpdated = new Date();
    const item = await req.prisma.rawMaterial.update({ where: { id }, data });
    await req.prisma.activityLog.create({ data: { module: "raw_material", label: item.name, action: "updated" } });
    res.json({ ...item, status: deriveStatus(item) });
  } catch (err) { next(err); }
});

// DELETE /api/raw-materials/:id
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const id   = Number(req.params.id);
    const item = await req.prisma.rawMaterial.delete({ where: { id } });
    await req.prisma.activityLog.create({ data: { module: "raw_material", label: item.name, action: "deleted" } });
    res.json({ message: "Deleted", id });
  } catch (err) { next(err); }
});

module.exports = router;
