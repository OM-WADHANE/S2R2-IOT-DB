// src/routes/clients.js
"use strict";

const express = require("express");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// GET /api/clients?search=&status=
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const where = {};

    if (search) where.OR = [
      { clientName:  { contains: search, mode: "insensitive" } },
      { companyName: { contains: search, mode: "insensitive" } },
      { email:       { contains: search, mode: "insensitive" } },
      { phone:       { contains: search, mode: "insensitive" } },
      { address:     { contains: search, mode: "insensitive" } },
    ];
    if (status) where.status = status.toUpperCase();

    const clients = await req.prisma.client.findMany({ where, orderBy: { createdAt: "desc" } });
    res.json({ clients });
  } catch (err) { next(err); }
});

// GET /api/clients/:id
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const client = await req.prisma.client.findUniqueOrThrow({ where: { id: Number(req.params.id) } });
    res.json(client);
  } catch (err) { next(err); }
});

// POST /api/clients
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { clientName, companyName, phone, email, address, gstNo, status } = req.body;
    const client = await req.prisma.client.create({
      data: { clientName, companyName, phone, email, address, gstNo, status: (status || "ACTIVE").toUpperCase() }
    });
    await req.prisma.activityLog.create({ data: { module: "client", label: client.clientName, action: "created" } });
    res.status(201).json(client);
  } catch (err) { next(err); }
});

// PUT /api/clients/:id
router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const id   = Number(req.params.id);
    const data = {};
    const fields = ["clientName","companyName","phone","email","address","gstNo","status"];
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        data[f] = f === "status" ? req.body[f].toUpperCase() : req.body[f];
      }
    }
    const client = await req.prisma.client.update({ where: { id }, data });
    await req.prisma.activityLog.create({ data: { module: "client", label: client.clientName, action: "updated" } });
    res.json(client);
  } catch (err) { next(err); }
});

// DELETE /api/clients/:id
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const id     = Number(req.params.id);
    const client = await req.prisma.client.delete({ where: { id } });
    await req.prisma.activityLog.create({ data: { module: "client", label: client.clientName, action: "deleted" } });
    res.json({ message: "Deleted", id });
  } catch (err) { next(err); }
});

// GET /api/clients/export/pdf  — returns JSON payload for PDF generation
router.get("/export/pdf", requireAuth, async (req, res, next) => {
  try {
    const clients = await req.prisma.client.findMany({ orderBy: { clientName: "asc" } });
    res.json({ clients, generated_at: new Date().toISOString() });
  } catch (err) { next(err); }
});

module.exports = router;
