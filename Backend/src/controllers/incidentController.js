import mongoose from "mongoose";
import Incident from "../models/Incident.js";

const priorities = ["Low", "Medium", "High", "Critical"];
const statuses = ["Open", "In Progress", "Resolved"];

function validateIncident(body, partial = false) {
  const errors = [];
  if (!partial || body.title !== undefined) {
    if (!body.title?.trim() || body.title.trim().length > 120)
      errors.push("Title is required and must be at most 120 characters");
  }
  if (!partial || body.description !== undefined) {
    if (!body.description?.trim() || body.description.trim().length > 3000)
      errors.push(
        "Description is required and must be at most 3000 characters",
      );
  }
  if (!partial || body.category !== undefined) {
    if (!body.category?.trim() || body.category.trim().length > 60)
      errors.push("Category is required and must be at most 60 characters");
  }
  if (body.priority !== undefined && !priorities.includes(body.priority))
    errors.push("Invalid priority");
  if (body.status !== undefined && !statuses.includes(body.status))
    errors.push("Invalid status");
  return errors;
}

export async function listIncidents(req, res, next) {
  try {
    const { status, priority, search } = req.query;
    const filter = req.user.role === "admin" ? {} : { createdBy: req.user._id };
    if (status && statuses.includes(status)) filter.status = status;
    if (priority && priorities.includes(priority)) filter.priority = priority;
    if (search?.trim()) {
      const regex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i",
      );
      filter.$or = [
        { title: regex },
        { description: regex },
        { category: regex },
      ];
    }
    const incidents = await Incident.find(filter)
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });
    res.json({ count: incidents.length, incidents });
  } catch (error) {
    next(error);
  }
}

export async function getIncident(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Invalid incident ID" });
    const incident = await Incident.findById(req.params.id).populate(
      "createdBy",
      "name email",
    );
    if (!incident)
      return res.status(404).json({ message: "Incident not found" });
    if (
      req.user.role !== "admin" &&
      incident.createdBy._id.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ message: "You cannot access this incident" });
    }
    res.json({ incident });
  } catch (error) {
    next(error);
  }
}

export async function createIncident(req, res, next) {
  try {
    const errors = validateIncident(req.body);
    if (errors.length)
      return res.status(400).json({ message: errors.join(". ") });
    const incident = await Incident.create({
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      category: req.body.category.trim(),
      priority: req.body.priority || "Medium",
      status: req.body.status || "Open",
      assignedTo: req.body.assignedTo?.trim() || "",
      createdBy: req.user._id,
    });
    res.status(201).json({ message: "Incident created", incident });
  } catch (error) {
    next(error);
  }
}

export async function updateIncident(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Invalid incident ID" });
    const errors = validateIncident(req.body, true);
    if (errors.length)
      return res.status(400).json({ message: errors.join(". ") });
    const incident = await Incident.findById(req.params.id);
    if (!incident)
      return res.status(404).json({ message: "Incident not found" });
    if (
      req.user.role !== "admin" &&
      incident.createdBy.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ message: "You cannot update this incident" });
    }
    for (const field of [
      "title",
      "description",
      "category",
      "priority",
      "status",
      "assignedTo",
    ]) {
      if (req.body[field] !== undefined)
        incident[field] =
          typeof req.body[field] === "string"
            ? req.body[field].trim()
            : req.body[field];
    }
    await incident.save();
    res.json({ message: "Incident updated", incident });
  } catch (error) {
    next(error);
  }
}

export async function deleteIncident(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Invalid incident ID" });
    const incident = await Incident.findById(req.params.id);
    if (!incident)
      return res.status(404).json({ message: "Incident not found" });
    if (
      req.user.role !== "admin" &&
      incident.createdBy.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ message: "You cannot delete this incident" });
    }
    await incident.deleteOne();
    res.json({ message: "Incident deleted" });
  } catch (error) {
    next(error);
  }
}

export async function incidentStats(req, res, next) {
  try {
    const filter = req.user.role === "admin" ? {} : { createdBy: req.user._id };
    const [total, open, inProgress, resolved] = await Promise.all([
      Incident.countDocuments(filter),
      Incident.countDocuments({ ...filter, status: "Open" }),
      Incident.countDocuments({ ...filter, status: "In Progress" }),
      Incident.countDocuments({ ...filter, status: "Resolved" }),
    ]);
    res.json({ total, open, inProgress, resolved });
  } catch (error) {
    next(error);
  }
}
