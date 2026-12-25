import { describe, expect, it, vi } from "vitest";

import { calculatePriority } from "../utils/calculatePriority.js";
import { analyzeTicket, buildGeminiPrompt, normalizeAiAnalysis, parseGeminiJson } from "./ai.service.js";

describe("normalizeAiAnalysis", () => {
  it("normalizes invalid AI values and fills safe defaults", () => {
    const analysis = normalizeAiAnalysis({
      category: "Categoria inexistente",
      priority: "urgent",
      impact: "medium",
      urgency: "high",
      confidence: "certain",
      suggestedSteps: [],
      suggestedReply: ""
    });

    expect(analysis).toMatchObject({
      category: "Otro",
      priority: "high",
      impact: "medium",
      urgency: "high",
      confidence: "medium"
    });
    expect(analysis.suggestedSteps.length).toBeGreaterThan(0);
    expect(analysis.suggestedReply.length).toBeGreaterThan(0);
  });
});

describe("Gemini analysis service", () => {
  const ticket = {
    title: "No tengo internet",
    description: "No tengo conexion a internet en mi computadora desde esta manana.",
    requesterName: "Juan Perez",
    requesterArea: "Administracion",
    sourceChannel: "whatsapp",
    impact: "high",
    urgency: "medium"
  };

  it("does not transmit the requester name to Gemini", () => {
    expect(buildGeminiPrompt(ticket)).not.toContain(ticket.requesterName);
    expect(buildGeminiPrompt(ticket)).toContain("requiere revision humana");
  });

  it("rejects non-object and oversized model responses", () => {
    for (const value of ["null", "[]", "1", "x".repeat(16001)]) {
      expect(() => parseGeminiJson(value)).toThrow();
    }
  });

  it("bounds untrusted model fields and rejects objects as display text", () => {
    const result = normalizeAiAnalysis({ summary: { unsafe: true }, suggestedSteps: [null, {}, "Verify"], missingInfo: [42], responsibleArea: "A".repeat(500) });
    expect(typeof result.summary).toBe("string");
    expect(result.suggestedSteps).toEqual(["Verify"]);
    expect(result.missingInfo).toEqual([]);
    expect(result.responsibleArea).toHaveLength(120);
  });

  it("builds a prompt that requires valid JSON and includes ticket data", () => {
    const prompt = buildGeminiPrompt(ticket);

    expect(prompt).toContain("Debes responder unicamente con JSON valido");
    expect(prompt).toContain("Titulo: No tengo internet");
    expect(prompt).toContain("Area: Administracion");
    expect(prompt).toContain("Prioridades permitidas");
  });

  it("parses raw Gemini JSON text", () => {
    const parsed = parseGeminiJson('{"category":"Red e Internet","priority":"high"}');

    expect(parsed).toMatchObject({
      category: "Red e Internet",
      priority: "high"
    });
  });

  it("uses Gemini provider when a key is configured", async () => {
    const generateContent = vi.fn().mockResolvedValue({
      text: '{"category":"Red e Internet","priority":"high","impact":"high","urgency":"medium","confidence":"high","summary":"Sin conexion","possibleCause":"Falla de red","responsibleArea":"Infraestructura","suggestedSteps":["Revisar WiFi"],"suggestedReply":"Vamos a revisar la conexion.","missingInfo":[]}'
    });

    const analysis = await analyzeTicket(ticket, {
      provider: "gemini",
      apiKey: "test-key",
      model: "gemini-test",
      generateContent
    });

    expect(generateContent).toHaveBeenCalledOnce();
    expect(analysis).toMatchObject({
      provider: "gemini",
      category: "Red e Internet",
      priority: "high",
      confidence: "high"
    });
  });

  it("passes the configured model to the Gemini request", async () => {
    const generateContent = vi.fn().mockResolvedValue({
      text: '{"category":"Red e Internet","priority":"high","impact":"high","urgency":"medium","confidence":"high","summary":"Sin conexion","possibleCause":"Falla de red","responsibleArea":"Infraestructura","suggestedSteps":["Revisar WiFi"],"suggestedReply":"Vamos a revisar la conexion.","missingInfo":[]}'
    });

    await analyzeTicket(ticket, {
      provider: "gemini",
      apiKey: "test-key",
      model: "modelo-desde-env",
      generateContent
    });

    expect(generateContent).toHaveBeenCalledWith(
      expect.objectContaining({
        model: "modelo-desde-env"
      })
    );
  });

  it("falls back to demo when Gemini is configured without API key", async () => {
    const generateContent = vi.fn();

    const analysis = await analyzeTicket(ticket, {
      provider: "gemini",
      apiKey: "",
      model: "gemini-test",
      generateContent
    });

    expect(generateContent).not.toHaveBeenCalled();
    expect(analysis.provider).toBe("demo");
    expect(analysis.category).toBe("Red e Internet");
  });

  it("falls back to demo when Gemini returns invalid JSON", async () => {
    const generateContent = vi.fn().mockResolvedValue({ text: "no es json" });

    const analysis = await analyzeTicket(ticket, {
      provider: "gemini",
      apiKey: "test-key",
      model: "gemini-test",
      generateContent
    });

    expect(analysis.provider).toBe("demo");
    expect(analysis.warning).toContain("formato esperado");
  });

  it("falls back to demo with a controlled warning when Gemini model is unavailable", async () => {
    const generateContent = vi.fn().mockRejectedValue(
      new Error("Modelo Gemini no disponible: modelo-preview-invalido. Revisar GEMINI_MODEL.")
    );

    const analysis = await analyzeTicket(ticket, {
      provider: "gemini",
      apiKey: "test-key",
      model: "modelo-preview-invalido",
      generateContent
    });

    expect(analysis.provider).toBe("demo");
    expect(analysis.warning).toContain("modelo configurado no está disponible");
  });

  it("does not attribute incomplete JSON to Gemini", async () => {
    const analysis = await analyzeTicket(ticket, {
      provider: "gemini",
      apiKey: "test-key",
      model: "gemini-test",
      generateContent: vi.fn().mockResolvedValue({ text: '{"summary":"Respuesta incompleta"}' })
    });

    expect(analysis.provider).toBe("demo");
    expect(analysis.category).toBe("Red e Internet");
  });
});

describe("local rules", () => {
  it.each([
    ["El crédito no aparece en la factura", "Otro"],
    ["Quiero otra opción de menú", "Otro"],
    ["No tengo conexión a la red", "Red e Internet"],
    ["Recibí un correo de phishing", "Seguridad"],
    ["Olvidé mi contraseña", "Accesos y usuarios"],
    ["La PC está lenta", "Hardware"]
  ])("%s → %s", async (title, category) => {
    const result = await analyzeTicket({ title, description: "" }, { provider: "demo" });
    expect(result.category).toBe(category);
  });

  it("returns the words that led to the suggestion as they were written", async () => {
    const result = await analyzeTicket({ title: "Usuario BLOQUEADO", description: "Sin conexión, no puedo trabajar." }, { provider: "demo" });
    expect(result.evidence).toEqual([
      { text: "conexión", supports: "category" },
      { text: "BLOQUEADO", supports: "priority" },
      { text: "no puedo trabajar", supports: "priority" }
    ]);
  });

  it("returns no evidence when no rule matched", async () => {
    const result = await analyzeTicket({ title: "Consulta general", description: "Quiero hacer una pregunta." }, { provider: "demo" });
    expect(result.evidence).toEqual([]);
  });

  it.each([
    ["Servidor caído", "low", "low", "critical"],
    ["Usuario bloqueado", "low", "low", "high"],
    ["Usuario bloqueado", "high", "low", "high"],
    ["Usuario bloqueado", "high", "high", "critical"]
  ])("%s with %s/%s suggests an impact and urgency that add up to %s", async (title, impact, urgency, priority) => {
    const result = await analyzeTicket({ title, description: "", impact, urgency }, { provider: "demo" });
    expect(result.priority).toBe(priority);
    expect(calculatePriority(result.impact, result.urgency)).toBe(priority);
  });

  it("discards model evidence that is not in the ticket", async () => {
    const result = await analyzeTicket({ title: "No tengo internet", description: "Desde esta mañana." }, {
      provider: "gemini", apiKey: "test-key",
      generateContent: async () => ({ text: JSON.stringify({
        category: "Red e Internet", impact: "high", urgency: "medium", summary: "Sin conexión",
        evidence: ["Desde esta mañana", "Se quemó el router"]
      }) })
    });
    expect(result.evidence).toEqual([{ text: "Desde esta mañana", supports: "model" }]);
  });

  it("detects accented urgency words", async () => {
    const result = await analyzeTicket({ title: "Servidor caído", description: "" }, { provider: "demo" });
    expect(result.priority).toBe("critical");
  });
});
