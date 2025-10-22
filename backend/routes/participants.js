import express from "express";
import Participant from "../models/Participant.js";
import Event from "../models/Event.js";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

/**
 * POST /api/participants
 * Registra un participante y envía correo de confirmación
 */
router.post("/", async (req, res) => {
  try {
    const { name, email, eventId } = req.body;

    if (!name || !email || !eventId)
      return res.status(400).json({ error: "Faltan datos obligatorios" });

    // Verificar que el evento exista
    const event = await Event.findById(eventId);
    if (!event)
      return res.status(404).json({ error: "El evento no existe" });

    // Guardar participante
    const participant = new Participant({ name, email, eventId });
    await participant.save();

    // Enviar correo
    await sendConfirmationEmail(email, name, event);

    res.status(201).json({ message: "Registro exitoso", participant });
  } catch (err) {
    console.error("❌ Error en registro:", err.message);
    res.status(500).json({ error: "Error interno del servidor", message: "Debe de ingresar todos los campos necesarios en la petición."  });
  }
});

/**
 * GET /api/participants
 * Lista todos los participantes registrados
 */
router.get("/", async (_req, res) => {
  const participants = await Participant.find().populate("eventId", "title date location");
  res.json(participants);
});

export default router;

/* =================== FUNCIÓN DE ENVÍO DE CORREO =================== */
async function sendConfirmationEmail(to, name, event) {
  const transporter = nodemailer.createTransport({
    service: "gmail", // o usa mailtrap.io para pruebas
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

const mailOptions = {
    from: `"Gestor de Eventos UMG" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Confirmación de registro: ${event.title}`,
    text: `Hola ${name},\n\nTe has registrado exitosamente en el evento: ${event.title}\n${event.date || ""} ${event.time || ""}\n${event.location || ""}\n\nGracias por participar. — UMG`,
    html: `
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f4f6;padding:24px;font-family:system-ui,-apple-system,Segoe UI,Roboto,'Helvetica Neue',Arial,sans-serif;">
            <tr>
                <td align="center">
                    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 6px 18px rgba(15,23,42,0.08);">
                        <tr>
                            <td style="background:linear-gradient(90deg,#4f46e5,#6366f1);padding:20px 24px;color:#ffffff;">
                                <h1 style="margin:0;font-size:20px;font-weight:600;">Confirmación de registro</h1>
                                <p style="margin:6px 0 0;font-size:13px;opacity:0.95;">¡Gracias por unirte!</p>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding:24px;">
                                <p style="margin:0 0 12px;font-size:16px;color:#111827;">Hola ${name} 👋,</p>

                                <p style="margin:0 0 16px;color:#374151;">Te has registrado correctamente en el siguiente evento:</p>

                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0 8px;">
                                    <tr>
                                        <td style="padding:12px;border:1px solid #e5e7eb;border-radius:8px;background:#fafafa;">
                                            <strong style="display:block;font-size:15px;color:#111827;margin-bottom:6px;">${event.title}</strong>
                                            <div style="font-size:13px;color:#6b7280;line-height:1.4;">
                                                <div>${event.date || ""} ${event.time || ""}</div>
                                                <div>${event.location || ""}</div>
                                            </div>
                                        </td>
                                    </tr>
                                </table>

                                <p style="margin:0;color:#6b7280;font-size:13px;">Si tienes alguna duda, responde a este correo.</p>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding:16px 24px;background:#f9fafb;text-align:center;color:#9ca3af;font-size:12px;">
                                UMG — Proyecto Desarrollo Web · Módulo 3
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    `
};

  await transporter.sendMail(mailOptions);
  console.log(`📨 Correo enviado a ${to}`);
}
