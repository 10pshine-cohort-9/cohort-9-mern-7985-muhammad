import Note from "../models/note.model.js";
import logger from "../utils/logger.js";

export const getNotes = async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user }).sort({ updatedAt: -1 });
    logger.info({ userId: req.user, count: notes.length }, "Fetched notes");
    res.json({ success: true, notes });
  } catch (error) {
    logger.error({ err: error, userId: req.user }, "Error fetching notes");
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getNote = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user });
    if (!note) {
      logger.warn({ noteId: req.params.id, userId: req.user }, "Note not found");
      return res.status(404).json({ success: false, message: "Note not found" });
    }
    res.json({ success: true, note });
  } catch (error) {
    logger.error({ err: error, noteId: req.params.id }, "Error fetching note");
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: "Title is required" });
    }
    const note = await Note.create({ title: title.trim(), content: content || "", user: req.user });
    logger.info({ noteId: note._id, userId: req.user, title: note.title }, "Note created");
    res.status(201).json({ success: true, note });
  } catch (error) {
    logger.error({ err: error, userId: req.user }, "Error creating note");
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const updateNote = async (req, res) => {
  try {
    const { title, content } = req.body;
    if (title !== undefined && (!title || !title.trim())) {
      return res.status(400).json({ success: false, message: "Title cannot be empty" });
    }
    const note = await Note.findOne({ _id: req.params.id, user: req.user });
    if (!note) {
      logger.warn({ noteId: req.params.id, userId: req.user }, "Note not found for update");
      return res.status(404).json({ success: false, message: "Note not found" });
    }
    if (title !== undefined) note.title = title.trim();
    if (content !== undefined) note.content = content;
    await note.save();
    logger.info({ noteId: note._id, userId: req.user }, "Note updated");
    res.json({ success: true, note });
  } catch (error) {
    logger.error({ err: error, noteId: req.params.id }, "Error updating note");
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const deleteNote = async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user });
    if (!note) {
      logger.warn({ noteId: req.params.id, userId: req.user }, "Note not found for deletion");
      return res.status(404).json({ success: false, message: "Note not found" });
    }
    logger.info({ noteId: req.params.id, userId: req.user }, "Note deleted");
    res.json({ success: true, message: "Note deleted" });
  } catch (error) {
    logger.error({ err: error, noteId: req.params.id }, "Error deleting note");
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
