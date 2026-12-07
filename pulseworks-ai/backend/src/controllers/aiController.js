import { GoogleGenerativeAI } from '@google/generative-ai';
import Task from '../models/Task.js';

export async function summarize(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (!process.env.GEMINI_API_KEY) {
    const fallback = `${task.title}. ${task.description || 'No description provided.'}`.slice(0, 280);
    task.aiSummary = fallback;
    await task.save();
    return res.json({ summary: fallback, note: 'Gemini key not configured; basic summary returned' });
  }
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite' });
  const prompt = `Summarize this enterprise task in 3 concise sentences:\nTitle: ${task.title}\nDescription: ${task.description || 'None'}\nStatus: ${task.status}\nPriority: ${task.priority}`;
  try {
    const result = await model.generateContent(prompt);
    const summary = result.response.text();
    task.aiSummary = summary;
    await task.save();
    res.json({ summary });
  } catch (error) {
    res.status(502).json({ message: `Gemini request failed: ${error.message || 'Unknown provider error'}` });
  }
}

export async function askDocuments(req, res) {
  const { question } = req.body;
  if (!question) return res.status(400).json({ message: 'Question is required' });
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (!process.env.GEMINI_API_KEY) return res.json({ answer: 'Add GEMINI_API_KEY to enable document-aware answers. Available task context: ' + (task.description || 'No description.') });
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite' });
  const prompt = `Answer only from this task context.\nTask: ${task.title}\nDescription: ${task.description}\nAttachments: ${task.attachments.map(a => a.name).join(', ') || 'None'}\nQuestion: ${question}`;
  try {
    const result = await model.generateContent(prompt);
    res.json({ answer: result.response.text() });
  } catch (error) {
    res.status(502).json({ message: `Gemini request failed: ${error.message || 'Unknown provider error'}` });
  }
}

export async function chatAssistant(req, res) {
  const { message, history = [] } = req.body;
  if (typeof message !== 'string' || !message.trim() || message.length > 2000) {
    return res.status(400).json({ message: 'Message must be between 1 and 2000 characters' });
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ message: 'Gemini is not configured on the server' });
  }

  const chatHistory = Array.isArray(history)
    ? history.slice(-10).flatMap(item => {
      if (!['user', 'assistant'].includes(item?.role) || typeof item.content !== 'string') return [];
      return [{ role: item.role === 'assistant' ? 'model' : 'user', parts: [{ text: item.content.slice(0, 2000) }] }];
    })
    : [];
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite' });
  try {
    const chat = model.startChat({ history: chatHistory });
    const result = await chat.sendMessage(message.trim());
    res.json({ reply: result.response.text() });
  } catch (error) {
    res.status(502).json({ message: `Gemini request failed: ${error.message || 'Unknown provider error'}` });
  }
}
